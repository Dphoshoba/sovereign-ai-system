/**
 * Private Cloudflare R2 adapter for YouTube masters (EV-R11).
 *
 * Media moves directly between R2 and a worker. The adapter refuses to run
 * inside Vercel, has no delete operation, and never overwrites an object.
 */

import { createHash } from "node:crypto"
import { mkdtemp, open, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import type {
  MediaStagingStore,
  StageMediaInput,
  StageMediaResult,
  StagedMediaObject,
  VerifyStagedResult,
} from "../cloud-staging/types"
import { checkR2Credential, resolveBinding, type R11Environment, type R2Credential, type R2Role } from "./credentials"
import {
  hasMp4Signature,
  isPublicationProhibitedMedia,
  isR11ObjectKey,
  R11_CONTENT_TYPE,
  R11_MAX_MEDIA_BYTES,
  R11_PREVIEW_FIXTURE_BYTES,
  R11_PREVIEW_FIXTURE_OBJECT_KEY,
  R11_PREVIEW_FIXTURE_SHA256,
  r11ObjectKey,
  sha256Of,
  validateApprovedBaseline,
  verifyApprovedMedia,
  type ApprovedMediaBaseline,
  type IntegrityFailureCode,
} from "./integrity"
import { R11_PREVIEW_BUCKET } from "./evidence"
import { EMPTY_SHA256, presignUrl, signRequest } from "./sigv4"

export type R2FailureCode =
  | IntegrityFailureCode
  | "media_missing"
  | "credential_rejected"
  | "credential_expired"
  | "credential_invalid"
  | "invalid_object_key"
  | "invalid_response"
  | "metadata_mismatch"
  | "storage_class_mismatch"
  | "not_mp4"
  | "retry_exhausted"
  | "object_conflict"
  | "operation_forbidden"

export class R2Error extends Error {
  constructor(readonly code: R2FailureCode, readonly attempts = 1) {
    super(code)
    this.name = "R2Error"
  }
}

export type R2RetryPolicy = { maxAttempts: number; baseDelayMs: number; timeoutMs: number }
export const R2_DEFAULT_RETRY: R2RetryPolicy = Object.freeze({ maxAttempts: 3, baseDelayMs: 500, timeoutMs: 180_000 })

export type R2ClientOptions = {
  environment: R11Environment
  credential: R2Credential
  request: typeof fetch
  now?: () => number
  sleep?: (ms: number) => Promise<void>
  retry?: R2RetryPolicy
  tempRoot?: string
  onRetry?: (event: { attempt: number; reason: string }) => void
  runtimeEnv?: Record<string, string | undefined>
}

export type R2ObjectHead = {
  objectKey: string
  byteLength: number
  contentType: string
  sha256: string
  storageClass: string
  lastModified: string
}

class Transient extends Error {}

const TRANSIENT_STATUS = new Set([408, 429, 500, 502, 503, 504])

async function discard(response: Response) {
  await response.body?.cancel().catch(() => undefined)
}

async function classifyFailure(response: Response): Promise<never> {
  if (TRANSIENT_STATUS.has(response.status)) {
    await discard(response)
    throw new Transient(`http_${response.status}`)
  }
  let code = ""
  try {
    const text = (await response.text()).slice(0, 4096)
    code = /<Code>([A-Za-z]+)<\/Code>/.exec(text)?.[1] ?? ""
  } catch {
    code = ""
  }
  if (code === "ExpiredToken" || code === "TokenRefreshRequired" || code === "ExpiredRequest") {
    throw new R2Error("credential_expired")
  }
  if (response.status === 404) throw new R2Error("media_missing")
  if (response.status === 412 || response.status === 409) throw new R2Error("object_conflict")
  if (response.status === 401 || response.status === 403 || code === "InvalidAccessKeyId" || code === "SignatureDoesNotMatch") {
    throw new R2Error("credential_rejected")
  }
  throw new R2Error("invalid_response")
}

export class R2Client {
  readonly bucket: string
  readonly role: R2Role
  private readonly endpoint: string
  private readonly credential: R2Credential
  private readonly request: typeof fetch
  private readonly now: () => number
  private readonly sleep: (ms: number) => Promise<void>
  private readonly retry: R2RetryPolicy
  private readonly tempRoot: string
  private readonly onRetry?: R2ClientOptions["onRetry"]

  constructor(options: R2ClientOptions, role: R2Role) {
    const runtime = options.runtimeEnv ?? process.env
    if (runtime.VERCEL || runtime.VERCEL_ENV) throw new Error("vercel_media_transfer_forbidden")
    const binding = resolveBinding(options.environment)
    const retry = options.retry ?? R2_DEFAULT_RETRY
    if (!Number.isInteger(retry.maxAttempts) || retry.maxAttempts < 1 || retry.maxAttempts > 5) {
      throw new Error("retry_policy_invalid")
    }
    this.bucket = binding.bucket
    this.endpoint = binding.endpoint
    this.role = role
    this.credential = Object.freeze({ ...options.credential })
    this.request = options.request
    this.now = options.now ?? Date.now
    this.sleep = options.sleep ?? ((ms) => new Promise((resolve) => setTimeout(resolve, ms)))
    this.retry = retry
    this.tempRoot = options.tempRoot ?? tmpdir()
    this.onRetry = options.onRetry
    this.assertCredential()
  }

  private assertCredential() {
    const failure = checkR2Credential(this.credential, { role: this.role, bucket: this.bucket }, this.now())
    if (failure === "credential_expired") throw new R2Error("credential_expired", 0)
    if (failure) throw new R2Error("credential_invalid", 0)
  }

  private objectUrl(key: string): URL {
    if (!isR11ObjectKey(key)) throw new R2Error("invalid_object_key", 0)
    return new URL(`${this.endpoint}/${this.bucket}/${key}`)
  }

  private async send(method: "GET" | "HEAD" | "PUT", url: URL, headers: Record<string, string> = {}, body?: Uint8Array, payloadHash = EMPTY_SHA256) {
    if (method === "PUT" && this.role !== "staging-write") throw new R2Error("operation_forbidden", 0)
    this.assertCredential()
    const signed = signRequest({
      method,
      url,
      headers,
      payloadHash,
      credentials: this.credential,
      region: "auto",
      now: this.now(),
    })
    let response: Response
    try {
      response = await this.request(url.href, {
        method,
        headers: { ...signed, "accept-encoding": "identity" },
        body: body as BodyInit | undefined,
        redirect: "error",
        credentials: "omit",
        signal: AbortSignal.timeout(this.retry.timeoutMs),
      })
    } catch {
      throw new Transient("network")
    }
    if (response.status !== 200) await classifyFailure(response)
    return response
  }

  private async bounded<T>(operation: () => Promise<T>): Promise<T> {
    for (let attempt = 1; ; attempt++) {
      try {
        return await operation()
      } catch (error) {
        if (error instanceof R2Error) throw new R2Error(error.code, attempt)
        if (!(error instanceof Transient)) throw new R2Error("invalid_response", attempt)
        if (attempt >= this.retry.maxAttempts) throw new R2Error("retry_exhausted", attempt)
        this.onRetry?.({ attempt, reason: error.message })
        await this.sleep(this.retry.baseDelayMs * 2 ** (attempt - 1))
      }
    }
  }

  private async inspect(key: string, response: Response, expected?: ApprovedMediaBaseline): Promise<R2ObjectHead> {
    const h = response.headers
    const fail = async (code: R2FailureCode): Promise<never> => {
      await discard(response)
      throw new R2Error(code)
    }
    if (h.has("content-encoding") && h.get("content-encoding") !== "identity") return fail("invalid_response")
    const length = h.get("content-length") ?? ""
    const byteLength = /^\d+$/.test(length) ? Number(length) : NaN
    if (!Number.isSafeInteger(byteLength) || byteLength < 1 || byteLength > R11_MAX_MEDIA_BYTES) return fail("byte_length_mismatch")
    const contentType = h.get("content-type") ?? ""
    if (contentType !== R11_CONTENT_TYPE) return fail("content_type_mismatch")
    const storageClass = h.get("x-amz-storage-class") ?? "STANDARD"
    if (storageClass !== "STANDARD") return fail("storage_class_mismatch")
    const sha256 = h.get("x-amz-meta-sha256") ?? ""
    if (!/^[a-f0-9]{64}$/.test(sha256) || h.get("x-amz-meta-object-key") !== key) return fail("metadata_mismatch")
    if (expected) {
      if (byteLength !== expected.byteLength) return fail("byte_length_mismatch")
      if (sha256 !== expected.approvedSha256) return fail("metadata_mismatch")
    }
    return { objectKey: key, byteLength, contentType, sha256, storageClass, lastModified: h.get("last-modified") ?? "" }
  }

  async head(key: string): Promise<R2ObjectHead> {
    const url = this.objectUrl(key)
    return this.bounded(async () => {
      const response = await this.send("HEAD", url)
      const head = await this.inspect(key, response)
      await discard(response)
      return head
    })
  }

  /**
   * Stream the object into a private temporary file, verify it against the
   * approved baseline, and always remove the file.
   */
  async retrieveVerified(baseline: ApprovedMediaBaseline): Promise<{ bytes: Buffer; head: R2ObjectHead }> {
    const valid = validateApprovedBaseline(baseline)
    if (!valid.ok) throw new R2Error(valid.code, 0)
    const b = valid.baseline
    const url = this.objectUrl(b.objectKey)
    return this.bounded(async () => {
      const dir = await mkdtemp(path.join(this.tempRoot, "ev-r11-"))
      try {
        const file = path.join(dir, "media.mp4")
        const response = await this.send("GET", url)
        const head = await this.inspect(b.objectKey, response, b)
        if (!response.body) throw new R2Error("invalid_response")
        const handle = await open(file, "wx", 0o600).catch(async (error) => {
          await discard(response)
          throw error
        })
        const hash = createHash("sha256")
        let received = 0
        const reader = response.body.getReader()
        try {
          for (;;) {
            let part: ReadableStreamReadResult<Uint8Array>
            try {
              part = await reader.read()
            } catch {
              throw new Transient("stream_interrupted")
            }
            if (part.done) break
            received += part.value.byteLength
            if (received > b.byteLength) throw new R2Error("byte_length_mismatch")
            hash.update(part.value)
            await handle.writeFile(part.value)
          }
        } finally {
          await reader.cancel().catch(() => undefined)
          await handle.close()
        }
        if (received !== b.byteLength) throw new Transient("truncated")
        const streamed = hash.digest("hex")
        const verdict = verifyApprovedMedia(b, {
          objectKey: head.objectKey,
          sha256: streamed,
          byteLength: received,
          contentType: head.contentType,
        })
        if (!verdict.ok) throw new R2Error(verdict.code)
        const bytes = await readFile(file)
        if (bytes.byteLength !== b.byteLength || sha256Of(bytes) !== b.approvedSha256) throw new R2Error("sha256_mismatch")
        if (!hasMp4Signature(bytes)) throw new R2Error("not_mp4")
        return { bytes, head }
      } finally {
        await rm(dir, { recursive: true, force: true })
      }
    })
  }

  private stagingHeaders(b: ApprovedMediaBaseline): Record<string, string> {
    return {
      "content-type": R11_CONTENT_TYPE,
      "if-none-match": "*",
      "x-amz-meta-sha256": b.approvedSha256,
      "x-amz-meta-object-key": b.objectKey,
    }
  }

  private previewFixtureBaseline(): ApprovedMediaBaseline {
    if (this.bucket !== R11_PREVIEW_BUCKET) throw new R2Error("operation_forbidden", 0)
    return {
      kind: "youtube-upload-long",
      articleId: "r11-preview-fixture",
      objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
      approvedSha256: R11_PREVIEW_FIXTURE_SHA256,
      byteLength: R11_PREVIEW_FIXTURE_BYTES,
      contentType: R11_CONTENT_TYPE,
      baselineSource: "preview-fixture-integrity-record",
    }
  }

  /**
   * Integrity retrieval for the dedicated Preview fixture only.
   * The fixture remains publication-prohibited and is never an approved baseline.
   */
  async retrievePreviewFixture(): Promise<{ bytes: Buffer; head: R2ObjectHead }> {
    const fixture = this.previewFixtureBaseline()
    if (!isPublicationProhibitedMedia(fixture.objectKey, fixture.approvedSha256)) {
      throw new R2Error("operation_forbidden", 0)
    }
    const url = this.objectUrl(fixture.objectKey)
    return this.bounded(async () => {
      const dir = await mkdtemp(path.join(this.tempRoot, "ev-r11-"))
      try {
        const file = path.join(dir, "media.mp4")
        const response = await this.send("GET", url)
        const head = await this.inspect(fixture.objectKey, response, fixture)
        if (!response.body) throw new R2Error("invalid_response")
        const handle = await open(file, "wx", 0o600).catch(async (error) => {
          await discard(response)
          throw error
        })
        const hash = createHash("sha256")
        let received = 0
        const reader = response.body.getReader()
        try {
          for (;;) {
            let part: ReadableStreamReadResult<Uint8Array>
            try {
              part = await reader.read()
            } catch {
              throw new Transient("stream_interrupted")
            }
            if (part.done) break
            received += part.value.byteLength
            if (received > fixture.byteLength) throw new R2Error("byte_length_mismatch")
            hash.update(part.value)
            await handle.writeFile(part.value)
          }
        } finally {
          await reader.cancel().catch(() => undefined)
          await handle.close()
        }
        if (received !== fixture.byteLength) throw new Transient("truncated")
        const streamed = hash.digest("hex")
        if (streamed !== fixture.approvedSha256 || head.sha256 !== fixture.approvedSha256) {
          throw new R2Error("sha256_mismatch")
        }
        const bytes = await readFile(file)
        if (bytes.byteLength !== fixture.byteLength || sha256Of(bytes) !== fixture.approvedSha256) {
          throw new R2Error("sha256_mismatch")
        }
        if (!hasMp4Signature(bytes)) throw new R2Error("not_mp4")
        return { bytes, head }
      } finally {
        await rm(dir, { recursive: true, force: true })
      }
    })
  }

  /**
   * Create-only staging of the dedicated Preview fixture.
   * Publication staging continues to refuse this object through validateApprovedBaseline.
   */
  async stagePreviewFixture(bytes: Uint8Array): Promise<{ head: R2ObjectHead; reused: boolean }> {
    if (this.role !== "staging-write") throw new R2Error("operation_forbidden", 0)
    const fixture = this.previewFixtureBaseline()
    if (bytes.byteLength !== fixture.byteLength || sha256Of(bytes) !== fixture.approvedSha256) {
      throw new R2Error("sha256_mismatch", 0)
    }
    if (!hasMp4Signature(bytes)) throw new R2Error("not_mp4", 0)
    const url = this.objectUrl(fixture.objectKey)
    let reused = false
    await this.bounded(async () => {
      try {
        const response = await this.send("PUT", url, this.stagingHeaders(fixture), bytes, fixture.approvedSha256)
        await discard(response)
      } catch (error) {
        if (error instanceof R2Error && error.code === "object_conflict") {
          reused = true
          return
        }
        throw error
      }
    })
    try {
      const { head } = await this.retrievePreviewFixture()
      return { head, reused }
    } catch (error) {
      if (reused && error instanceof R2Error && ["metadata_mismatch", "byte_length_mismatch", "sha256_mismatch", "content_type_mismatch"].includes(error.code)) {
        throw new R2Error("object_conflict")
      }
      throw error
    }
  }

  /** Create-only write. An existing identical object is reused after verification. */
  async stageVerified(baseline: ApprovedMediaBaseline, bytes: Uint8Array): Promise<{ head: R2ObjectHead; reused: boolean }> {
    if (this.role !== "staging-write") throw new R2Error("operation_forbidden", 0)
    const valid = validateApprovedBaseline(baseline)
    if (!valid.ok) throw new R2Error(valid.code, 0)
    const b = valid.baseline
    const verdict = verifyApprovedMedia(b, {
      objectKey: b.objectKey,
      sha256: sha256Of(bytes),
      byteLength: bytes.byteLength,
      contentType: b.contentType,
    })
    if (!verdict.ok) throw new R2Error(verdict.code, 0)
    if (!hasMp4Signature(bytes)) throw new R2Error("not_mp4", 0)
    const url = this.objectUrl(b.objectKey)
    let reused = false
    await this.bounded(async () => {
      try {
        const response = await this.send("PUT", url, this.stagingHeaders(b), bytes, b.approvedSha256)
        await discard(response)
      } catch (error) {
        if (error instanceof R2Error && error.code === "object_conflict") {
          reused = true
          return
        }
        throw error
      }
    })
    try {
      const { head } = await this.retrieveVerified(b)
      return { head, reused }
    } catch (error) {
      if (reused && error instanceof R2Error && ["metadata_mismatch", "byte_length_mismatch", "sha256_mismatch", "content_type_mismatch"].includes(error.code)) {
        throw new R2Error("object_conflict")
      }
      throw error
    }
  }

  /**
   * Short-lived create-only upload grant. The producer sends bytes straight to
   * R2, so the issuing control plane never carries media.
   */
  createUploadGrant(baseline: ApprovedMediaBaseline, expiresSeconds = 600) {
    if (this.role !== "staging-write") throw new R2Error("operation_forbidden", 0)
    const valid = validateApprovedBaseline(baseline)
    if (!valid.ok) throw new R2Error(valid.code, 0)
    if (!Number.isInteger(expiresSeconds) || expiresSeconds < 1 || expiresSeconds > 900) throw new Error("grant_expiry_invalid")
    this.assertCredential()
    const b = valid.baseline
    const headers = { ...this.stagingHeaders(b), "content-length": String(b.byteLength) }
    const url = presignUrl({
      method: "PUT",
      url: this.objectUrl(b.objectKey),
      headers,
      credentials: this.credential,
      region: "auto",
      now: this.now(),
      expiresSeconds,
    })
    return { method: "PUT" as const, url, headers, expiresAt: new Date(this.now() + expiresSeconds * 1000).toISOString() }
  }
}

export function createR2ExecutorReader(options: R2ClientOptions) {
  return new R2Client(options, "executor-read")
}

export function createR2StagingWriter(options: R2ClientOptions) {
  return new R2Client(options, "staging-write")
}

function toStaged(head: R2ObjectHead): StagedMediaObject {
  const [, articleId, name] = head.objectKey.split("/")
  const modified = Date.parse(head.lastModified)
  return {
    articleId,
    kind: name === "long.mp4" ? "long-form" : "shorts",
    objectKey: head.objectKey,
    sha256: head.sha256,
    byteLength: head.byteLength,
    contentType: head.contentType,
    stagedAt: new Date(Number.isFinite(modified) ? modified : 0).toISOString(),
  }
}

/** MediaStagingStore view of R2. Baselines are resolved from the approval source. */
export function createR2MediaStagingStore(
  client: R2Client,
  baselineFor: (objectKey: string) => Promise<ApprovedMediaBaseline | null>,
): MediaStagingStore {
  const get = async (objectKey: string) => {
    try {
      return toStaged(await client.head(objectKey))
    } catch (error) {
      if (error instanceof R2Error && error.code === "media_missing") return null
      throw error
    }
  }
  return {
    async stage(input: StageMediaInput): Promise<StageMediaResult> {
      const baseline = await baselineFor(input.objectKey)
      const kind = input.kind === "long-form" ? "youtube-upload-long" : input.kind === "shorts" ? "youtube-upload-shorts" : null
      if (!kind || input.objectKey !== r11ObjectKey(input.articleId, kind)) {
        return { ok: false, code: "invalid_object_key", detail: "invalid_object_key" }
      }
      if (!baseline || baseline.approvedSha256 !== input.expectedSha256 || (input.contentType ?? R11_CONTENT_TYPE) !== R11_CONTENT_TYPE) {
        return { ok: false, code: "sha256_mismatch", detail: "approved_baseline_required" }
      }
      try {
        const { head, reused } = await client.stageVerified(baseline, input.bytes)
        return { ok: true, object: toStaged(head), reused }
      } catch (error) {
        const code = error instanceof R2Error ? error.code : "upload_failed"
        const mapped = code === "object_conflict" ? "object_conflict" : code === "sha256_mismatch" ? "sha256_mismatch" : "upload_failed"
        return { ok: false, code: mapped, detail: code }
      }
    },
    get,
    async readBytes(objectKey) {
      const baseline = await baselineFor(objectKey)
      if (!baseline || baseline.objectKey !== objectKey) throw new R2Error("approved_baseline_missing", 0)
      try {
        return (await client.retrieveVerified(baseline)).bytes
      } catch (error) {
        if (error instanceof R2Error && error.code === "media_missing") return null
        throw error
      }
    },
    async verify(objectKey, expectedSha256): Promise<VerifyStagedResult> {
      const baseline = await baselineFor(objectKey)
      if (!baseline || baseline.approvedSha256 !== expectedSha256) {
        return { ok: false, code: "sha256_mismatch", detail: "approved_baseline_required" }
      }
      try {
        return { ok: true, object: toStaged((await client.retrieveVerified(baseline)).head) }
      } catch (error) {
        const code = error instanceof R2Error ? error.code : "invalid_response"
        if (code === "media_missing") return { ok: false, code: "not_found", detail: code }
        if (code === "byte_length_mismatch") return { ok: false, code: "byte_length_mismatch", detail: code }
        if (code === "sha256_mismatch" || code === "metadata_mismatch") return { ok: false, code: "sha256_mismatch", detail: code }
        throw error
      }
    },
    async list(articleId) {
      const found = await Promise.all([
        get(r11ObjectKey(articleId, "youtube-upload-long")),
        get(r11ObjectKey(articleId, "youtube-upload-shorts")),
      ])
      return found.filter((x): x is StagedMediaObject => x !== null)
    },
  }
}
