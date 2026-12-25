/**
 * Genuine Supabase TUS resumable uploads (EV-OPS-08C-R1 M1).
 *
 * - Persistent progress via URL storage (survives worker restart)
 * - Continues from confirmed byte offset
 * - Bounded retries
 * - Downloaded SHA-256 verification after assemble
 * - Restarting from offset 0 is NOT classified as successful resumption
 *
 * Transport is injectable for unit tests. Live path uses tus-js-client.
 */

import { Upload } from "tus-js-client"
import { sha256Bytes, sha256HexEquals } from "./sha256"
import { APPROVED_PREVIEW_PROJECT_REF } from "./preview-isolation"
import { parseProjectRefFromApiUrl } from "./preview-project-identity"

/** Supabase requires 6 MiB TUS chunks. */
export const SUPABASE_TUS_CHUNK_BYTES = 6 * 1024 * 1024

export const DEFAULT_TUS_RETRY_DELAYS_MS = [0, 3000, 5000, 10_000, 20_000] as const

export type PersistentUploadUrlStore = {
  getItem(key: string): Promise<string | null> | string | null
  setItem(key: string, value: string): Promise<void> | void
  removeItem(key: string): Promise<void> | void
}

export class MemoryUploadUrlStore implements PersistentUploadUrlStore {
  private readonly map = new Map<string, string>()
  async getItem(key: string): Promise<string | null> {
    return this.map.get(key) ?? null
  }
  async setItem(key: string, value: string): Promise<void> {
    this.map.set(key, value)
  }
  async removeItem(key: string): Promise<void> {
    this.map.delete(key)
  }
  /** Test helper — simulate worker restart keeping URL map. */
  snapshot(): Map<string, string> {
    return new Map(this.map)
  }
  restore(snapshot: Map<string, string>): void {
    this.map.clear()
    for (const [k, v] of snapshot) this.map.set(k, v)
  }
}

export type TusUploadProgressEvent = {
  bytesUploaded: number
  bytesTotal: number
}

export type TusTransportResult = {
  /** Confirmed offset at the moment transfer continued (0 = fresh start). */
  resumedFromOffset: number
  bytesUploaded: number
  bytesTotal: number
  uploadUrl: string | null
}

export type TusResumableTransport = {
  upload(input: {
    bytes: Uint8Array
    bucketName: string
    objectKey: string
    contentType: string
    endpoint: string
    authorizationBearer: string
    fingerprint: string
    urlStore: PersistentUploadUrlStore
    chunkSizeBytes: number
    retryDelaysMs: readonly number[]
    upsert: false
    onProgress?: (event: TusUploadProgressEvent) => void
  }): Promise<TusTransportResult>
}

export type ResumableStageResult =
  | {
      ok: true
      /** True only when confirmed resume offset was > 0. */
      resumed: boolean
      resumedFromOffset: number
      bytesUploaded: number
      bytesTotal: number
      objectKey: string
      downloadVerifiedSha256: string
      uploadUrl: string | null
    }
  | {
      ok: false
      code:
        | "tus_failed"
        | "sha256_mismatch"
        | "restart_not_resume"
        | "missing_download"
        | "identity_refused"
      detail: string
      resumed: false
      resumedFromOffset: number
    }

export function buildSupabaseTusEndpoint(supabaseApiUrl: string): string {
  const parsed = parseProjectRefFromApiUrl(supabaseApiUrl)
  if (!parsed.ok) {
    throw new Error(`Cannot build TUS endpoint: ${parsed.detail}`)
  }
  return `https://${parsed.projectRef}.storage.supabase.co/storage/v1/upload/resumable`
}

/**
 * Live tus-js-client transport against Supabase Storage TUS endpoint.
 */
export function createLiveTusTransport(): TusResumableTransport {
  return {
    async upload(input) {
      const fileBuffer = Buffer.from(
        input.bytes.buffer,
        input.bytes.byteOffset,
        input.bytes.byteLength,
      )

      let resumedFromOffset = 0
      let lastUploaded = 0

      const findStoredUploads = async () => {
        const raw = await input.urlStore.getItem(input.fingerprint)
        if (!raw) return []
        try {
          const parsed = JSON.parse(raw) as {
            uploadUrl?: string
            url?: string
            size?: number
            metadata?: Record<string, string>
            creationTime?: string
          }
          const uploadUrl = parsed.uploadUrl || parsed.url
          if (!uploadUrl) return []
          return [
            {
              size: parsed.size ?? input.bytes.byteLength,
              metadata: parsed.metadata ?? {
                bucketName: input.bucketName,
                objectName: input.objectKey,
                contentType: input.contentType,
              },
              creationTime: parsed.creationTime ?? new Date().toISOString(),
              urlStorageKey: input.fingerprint,
              uploadUrl,
            },
          ]
        } catch {
          return []
        }
      }

      const urlStorage = {
        findAllUploads: findStoredUploads,
        // tus-js-client 4.x resume path calls findUploadsByFingerprint.
        findUploadsByFingerprint: async (_fingerprint: string) => findStoredUploads(),
        addUpload: async (
          _fingerprint: string,
          upload: {
            size: number | null
            metadata: Record<string, string>
            creationTime: string
            urlStorageKey?: string
            uploadUrl?: string
          },
        ) => {
          const key = upload.urlStorageKey || input.fingerprint
          await input.urlStore.setItem(
            key,
            JSON.stringify({
              uploadUrl: upload.uploadUrl,
              size: upload.size,
              metadata: upload.metadata,
              creationTime: upload.creationTime,
            }),
          )
          return key
        },
        removeUpload: async (urlStorageKey: string) => {
          await input.urlStore.removeItem(urlStorageKey)
        },
      }

      return new Promise<TusTransportResult>((resolve, reject) => {
        let intendedResume = false
        let firstProgress: number | null = null

        const upload = new Upload(fileBuffer, {
          endpoint: input.endpoint,
          retryDelays: [...input.retryDelaysMs],
          chunkSize: input.chunkSizeBytes,
          uploadDataDuringCreation: true,
          removeFingerprintOnSuccess: true,
          headers: {
            authorization: `Bearer ${input.authorizationBearer}`,
            "x-upsert": "false",
          },
          metadata: {
            bucketName: input.bucketName,
            objectName: input.objectKey,
            contentType: input.contentType,
            cacheControl: "3600",
          },
          fingerprint: async () => input.fingerprint,
          urlStorage: urlStorage as never,
          onProgress: (bytesUploaded, bytesTotal) => {
            if (firstProgress === null) firstProgress = bytesUploaded
            lastUploaded = bytesUploaded
            input.onProgress?.({ bytesUploaded, bytesTotal })
          },
          onError: (error) => {
            reject(error instanceof Error ? error : new Error(String(error)))
          },
          onSuccess: () => {
            // Genuine resume only when a prior upload was found AND the first
            // confirmed progress offset was > 0. Restart-from-zero is not resume.
            if (intendedResume && firstProgress !== null && firstProgress > 0) {
              resumedFromOffset = firstProgress
            } else {
              resumedFromOffset = 0
            }
            resolve({
              resumedFromOffset,
              bytesUploaded: lastUploaded || input.bytes.byteLength,
              bytesTotal: input.bytes.byteLength,
              uploadUrl: upload.url,
            })
          },
        })

        upload
          .findPreviousUploads()
          .then((previous) => {
            if (previous.length > 0) {
              intendedResume = true
              upload.resumeFromPreviousUpload(previous[0])
            }
            upload.start()
          })
          .catch(reject)
      })
    },
  }
}

/**
 * Classify whether a completed transfer was a true resume.
 * Restarting from zero must NOT be classified as successful resumption.
 */
export function classifyResumption(resumedFromOffset: number): {
  resumed: boolean
  resumedFromOffset: number
} {
  const offset = Math.max(0, resumedFromOffset)
  return {
    resumed: offset > 0,
    resumedFromOffset: offset,
  }
}

export type RunResumableTusStageInput = {
  supabaseUrl: string
  serviceRoleKey: string
  bucketName: string
  objectKey: string
  bytes: Uint8Array
  contentType: string
  approvedSha256: string
  /** Download bytes after upload for independent SHA-256 verify. */
  downloadBytes: (objectKey: string) => Promise<Uint8Array | null>
  urlStore?: PersistentUploadUrlStore
  transport?: TusResumableTransport
  chunkSizeBytes?: number
  retryDelaysMs?: readonly number[]
  onProgress?: (event: TusUploadProgressEvent) => void
  /**
   * When true, require resumedFromOffset > 0 or fail with restart_not_resume.
   * Used by tests asserting genuine resume after interrupt.
   */
  requireGenuineResume?: boolean
}

/**
 * Execute TUS upload + download SHA-256 verification.
 */
export async function runResumableTusStage(
  input: RunResumableTusStageInput,
): Promise<ResumableStageResult> {
  const apiIdentity = parseProjectRefFromApiUrl(input.supabaseUrl)
  if (!apiIdentity.ok || apiIdentity.projectRef !== APPROVED_PREVIEW_PROJECT_REF) {
    return {
      ok: false,
      code: "identity_refused",
      detail: "TUS stage refuses non-Preview API identity.",
      resumed: false,
      resumedFromOffset: 0,
    }
  }

  const urlStore = input.urlStore ?? new MemoryUploadUrlStore()
  const transport = input.transport ?? createLiveTusTransport()
  const fingerprint = `ev-ops-tus:${input.bucketName}:${input.objectKey}:${input.approvedSha256}`

  let transportResult: TusTransportResult
  try {
    transportResult = await transport.upload({
      bytes: input.bytes,
      bucketName: input.bucketName,
      objectKey: input.objectKey,
      contentType: input.contentType,
      endpoint: buildSupabaseTusEndpoint(input.supabaseUrl),
      authorizationBearer: input.serviceRoleKey,
      fingerprint,
      urlStore,
      chunkSizeBytes: input.chunkSizeBytes ?? SUPABASE_TUS_CHUNK_BYTES,
      retryDelaysMs: input.retryDelaysMs ?? DEFAULT_TUS_RETRY_DELAYS_MS,
      upsert: false,
      onProgress: input.onProgress,
    })
  } catch (e) {
    return {
      ok: false,
      code: "tus_failed",
      detail: e instanceof Error ? e.message : "TUS upload failed",
      resumed: false,
      resumedFromOffset: 0,
    }
  }

  const classification = classifyResumption(transportResult.resumedFromOffset)
  if (input.requireGenuineResume && !classification.resumed) {
    return {
      ok: false,
      code: "restart_not_resume",
      detail:
        "Transfer restarted from offset 0 — not classified as successful resumption.",
      resumed: false,
      resumedFromOffset: 0,
    }
  }

  const downloaded = await input.downloadBytes(input.objectKey)
  if (!downloaded) {
    return {
      ok: false,
      code: "missing_download",
      detail: "Post-TUS download missing — cannot verify SHA-256.",
      resumed: false,
      resumedFromOffset: classification.resumedFromOffset,
    }
  }

  const downloadedSha = sha256Bytes(downloaded)
  if (!sha256HexEquals(downloadedSha, input.approvedSha256)) {
    return {
      ok: false,
      code: "sha256_mismatch",
      detail: "Downloaded bytes failed approved SHA-256 verification.",
      resumed: false,
      resumedFromOffset: classification.resumedFromOffset,
    }
  }

  return {
    ok: true,
    resumed: classification.resumed,
    resumedFromOffset: classification.resumedFromOffset,
    bytesUploaded: transportResult.bytesUploaded,
    bytesTotal: transportResult.bytesTotal,
    objectKey: input.objectKey,
    downloadVerifiedSha256: downloadedSha,
    uploadUrl: transportResult.uploadUrl,
  }
}

/**
 * Test/mock transport that simulates interruptible chunked upload with persistent offset.
 */
export function createMockTusTransport(options?: {
  /** Fail once at this uploaded offset, then succeed on retry/resume. */
  interruptAfterBytes?: number
  /** Backing store of confirmed offsets keyed by fingerprint. */
  offsetByFingerprint?: Map<string, number>
}): TusResumableTransport & {
  offsetByFingerprint: Map<string, number>
  interruptCount: number
} {
  const offsetByFingerprint =
    options?.offsetByFingerprint ?? new Map<string, number>()
  let interruptCount = 0

  const transport: TusResumableTransport & {
    offsetByFingerprint: Map<string, number>
    interruptCount: number
  } = {
    offsetByFingerprint,
    get interruptCount() {
      return interruptCount
    },
    async upload(input) {
      const prior = offsetByFingerprint.get(input.fingerprint) ?? 0
      const resumedFromOffset = prior > 0 ? prior : 0
      let offset = prior

      const stored = await input.urlStore.getItem(input.fingerprint)
      if (!stored && prior > 0) {
        await input.urlStore.setItem(
          input.fingerprint,
          JSON.stringify({ uploadUrl: `mock-tus://${input.fingerprint}`, size: input.bytes.byteLength }),
        )
      } else if (!stored) {
        await input.urlStore.setItem(
          input.fingerprint,
          JSON.stringify({
            uploadUrl: `mock-tus://${input.fingerprint}`,
            size: input.bytes.byteLength,
          }),
        )
      }

      while (offset < input.bytes.byteLength) {
        const next = Math.min(
          offset + input.chunkSizeBytes,
          input.bytes.byteLength,
        )
        if (
          options?.interruptAfterBytes !== undefined &&
          interruptCount === 0 &&
          next >= options.interruptAfterBytes &&
          options.interruptAfterBytes < input.bytes.byteLength
        ) {
          offset = options.interruptAfterBytes
          offsetByFingerprint.set(input.fingerprint, offset)
          interruptCount += 1
          input.onProgress?.({
            bytesUploaded: offset,
            bytesTotal: input.bytes.byteLength,
          })
          throw new Error(
            `Simulated interrupt at offset ${offset} (worker restart boundary)`,
          )
        }
        offset = next
        offsetByFingerprint.set(input.fingerprint, offset)
        input.onProgress?.({
          bytesUploaded: offset,
          bytesTotal: input.bytes.byteLength,
        })
      }

      await input.urlStore.removeItem(input.fingerprint)
      offsetByFingerprint.delete(input.fingerprint)

      return {
        resumedFromOffset,
        bytesUploaded: input.bytes.byteLength,
        bytesTotal: input.bytes.byteLength,
        uploadUrl: `mock-tus://${input.fingerprint}`,
      }
    },
  }

  return transport
}
