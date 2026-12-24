/**
 * Mocked private Cloudflare R2 staging (EV-OPS-08G).
 *
 * Local/in-memory only. Does not create buckets, tokens, or spend.
 * Supabase approval and scheduling records remain authoritative.
 * Live R2 provisioning stays refused while PREVIEW_R2_STAGING is unset.
 */

import { requireApprovedMediaSha256 } from "./approved-media-fingerprint"
import { isCloudRelativeObjectKey } from "./object-keys"
import {
  sha256Bytes,
  sha256HexEquals,
  verifyAcceptedMediaSha256,
} from "./sha256"
import type {
  MediaStagingStore,
  StageMediaInput,
  StageMediaResult,
  StagedMediaObject,
  VerifyStagedResult,
} from "./types"

export const PREVIEW_R2_STAGING_FLAG = "PREVIEW_R2_STAGING"
export const MOCK_R2_DEFAULT_MAX_BYTES = 256 * 1024 * 1024
export const MOCK_R2_DEFAULT_CHUNK_BYTES = 6 * 1024 * 1024

export function isPreviewR2StagingArmed(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[PREVIEW_R2_STAGING_FLAG] === "1"
}

export type MockR2RetentionState = "retained" | "eligible_for_cleanup" | "deleted"

export type MockR2ObjectRecord = StagedMediaObject & {
  visibility: "private"
  publicAcl: false
  retention: MockR2RetentionState
  retainUntilReportB: true
}

export type MockR2MultipartSession = {
  uploadId: string
  objectKey: string
  articleId: string
  kind: StageMediaInput["kind"]
  approvedSha256: string
  contentType: string
  totalBytes: number
  chunkSizeBytes: number
  confirmedOffset: number
  chunks: Uint8Array[]
  interrupted: boolean
}

export type MockR2AccessGrant =
  | {
      ok: true
      grantId: string
      objectKey: string
      visibility: "private"
      publicUrl: null
      expiresAt: string
    }
  | { ok: false; reason: string }

export type MockR2CleanupResult = {
  deleted: string[]
  refused: Array<{ objectKey: string; reason: string }>
}

export type MockR2ReconcileResult = {
  matched: string[]
  missing: string[]
  unexpected: string[]
  hashMismatches: string[]
}

type Stored = {
  record: MockR2ObjectRecord
  bytes: Uint8Array
}

function toBytes(bytes: Uint8Array | Buffer): Uint8Array {
  return bytes instanceof Buffer ? new Uint8Array(bytes) : new Uint8Array(bytes)
}

export class MockR2MediaStagingStore implements MediaStagingStore {
  private readonly objects = new Map<string, Stored>()
  private readonly sessions = new Map<string, MockR2MultipartSession>()
  readonly maxBytes: number
  readonly visibility = "private" as const
  readonly publicAcl = false as const
  readonly resourcesCreated = false as const
  readonly spendIncurredAud = 0 as const

  constructor(options?: { maxBytes?: number }) {
    this.maxBytes = options?.maxBytes ?? MOCK_R2_DEFAULT_MAX_BYTES
  }

  async stage(input: StageMediaInput): Promise<StageMediaResult> {
    if (!isCloudRelativeObjectKey(input.objectKey)) {
      return {
        ok: false,
        code: "invalid_object_key",
        detail: "R2 staging accepts cloud-relative keys only.",
      }
    }
    const approved = requireApprovedMediaSha256(input.expectedSha256)
    if (!approved.ok) {
      return { ok: false, code: "sha256_mismatch", detail: approved.detail }
    }
    const bytes = toBytes(input.bytes)
    if (bytes.byteLength === 0) {
      return { ok: false, code: "empty_bytes", detail: "Cannot stage empty media." }
    }
    if (bytes.byteLength > this.maxBytes) {
      return {
        ok: false,
        code: "oversized",
        detail: `Object ${bytes.byteLength} bytes exceeds mock R2 cap ${this.maxBytes}.`,
      }
    }
    const verified = verifyAcceptedMediaSha256({
      bytes,
      expectedSha256: approved.approvedSha256,
    })
    if (!verified.ok) {
      return { ok: false, code: "sha256_mismatch", detail: verified.detail }
    }

    const existing = this.objects.get(input.objectKey)
    if (existing) {
      if (sha256HexEquals(existing.record.sha256, approved.approvedSha256)) {
        return { ok: true, object: existing.record, reused: true }
      }
      return {
        ok: false,
        code: "object_conflict",
        detail: "Existing R2 object hash differs. Conflicting objects are not overwritten.",
      }
    }

    const record: MockR2ObjectRecord = {
      articleId: input.articleId,
      kind: input.kind,
      objectKey: input.objectKey,
      sha256: sha256Bytes(bytes),
      byteLength: bytes.byteLength,
      contentType: input.contentType || "application/octet-stream",
      stagedAt: input.stagedAt || new Date().toISOString(),
      visibility: "private",
      publicAcl: false,
      retention: "retained",
      retainUntilReportB: true,
    }
    this.objects.set(input.objectKey, { record, bytes })
    return { ok: true, object: record }
  }

  async get(objectKey: string): Promise<StagedMediaObject | null> {
    return this.objects.get(objectKey)?.record ?? null
  }

  async readBytes(objectKey: string): Promise<Uint8Array | null> {
    const stored = this.objects.get(objectKey)
    return stored ? new Uint8Array(stored.bytes) : null
  }

  async verify(
    objectKey: string,
    expectedSha256: string,
  ): Promise<VerifyStagedResult> {
    const stored = this.objects.get(objectKey)
    if (!stored) {
      return { ok: false, code: "not_found", detail: `Missing object ${objectKey}` }
    }
    if (!sha256HexEquals(stored.record.sha256, expectedSha256)) {
      return {
        ok: false,
        code: "sha256_mismatch",
        detail: `Staged SHA-256 ${stored.record.sha256} != expected ${expectedSha256}`,
      }
    }
    const recomputed = sha256Bytes(stored.bytes)
    if (!sha256HexEquals(recomputed, expectedSha256)) {
      return {
        ok: false,
        code: "sha256_mismatch",
        detail: "Stored bytes failed re-hash verification (corruption).",
      }
    }
    if (stored.bytes.byteLength !== stored.record.byteLength) {
      return {
        ok: false,
        code: "byte_length_mismatch",
        detail: "Stored byte length diverged from manifest.",
      }
    }
    return { ok: true, object: stored.record }
  }

  async list(articleId: string): Promise<StagedMediaObject[]> {
    return [...this.objects.values()]
      .map((stored) => stored.record)
      .filter((object) => object.articleId === articleId)
  }

  beginMultipart(input: {
    articleId: string
    kind: StageMediaInput["kind"]
    objectKey: string
    approvedSha256: string
    totalBytes: number
    contentType?: string
    chunkSizeBytes?: number
  }): { ok: true; session: MockR2MultipartSession } | { ok: false; reason: string } {
    if (!isCloudRelativeObjectKey(input.objectKey)) {
      return { ok: false, reason: "invalid_object_key" }
    }
    const approved = requireApprovedMediaSha256(input.approvedSha256)
    if (!approved.ok) return { ok: false, reason: approved.code }
    if (input.totalBytes <= 0) return { ok: false, reason: "empty_bytes" }
    if (input.totalBytes > this.maxBytes) return { ok: false, reason: "oversized" }
    const uploadId = `r2-mock-${input.objectKey}-${input.totalBytes}`
    const session: MockR2MultipartSession = {
      uploadId,
      objectKey: input.objectKey,
      articleId: input.articleId,
      kind: input.kind,
      approvedSha256: approved.approvedSha256,
      contentType: input.contentType || "application/octet-stream",
      totalBytes: input.totalBytes,
      chunkSizeBytes: input.chunkSizeBytes ?? MOCK_R2_DEFAULT_CHUNK_BYTES,
      confirmedOffset: 0,
      chunks: [],
      interrupted: false,
    }
    this.sessions.set(uploadId, session)
    return { ok: true, session }
  }

  appendMultipartChunk(input: {
    uploadId: string
    offset: number
    bytes: Uint8Array | Buffer
  }): { ok: true; confirmedOffset: number } | { ok: false; reason: string } {
    const session = this.sessions.get(input.uploadId)
    if (!session) return { ok: false, reason: "missing_upload_session" }
    if (input.offset !== session.confirmedOffset) {
      return { ok: false, reason: "offset_mismatch" }
    }
    const bytes = toBytes(input.bytes)
    if (bytes.byteLength === 0) return { ok: false, reason: "empty_bytes" }
    if (session.confirmedOffset + bytes.byteLength > session.totalBytes) {
      return { ok: false, reason: "oversized" }
    }
    session.chunks.push(bytes)
    session.confirmedOffset += bytes.byteLength
    session.interrupted = false
    return { ok: true, confirmedOffset: session.confirmedOffset }
  }

  interruptMultipart(uploadId: string): boolean {
    const session = this.sessions.get(uploadId)
    if (!session) return false
    session.interrupted = true
    return true
  }

  resumeMultipart(uploadId: string):
    | { ok: true; confirmedOffset: number; interrupted: boolean }
    | { ok: false; reason: string } {
    const session = this.sessions.get(uploadId)
    if (!session) return { ok: false, reason: "missing_upload_session" }
    return {
      ok: true,
      confirmedOffset: session.confirmedOffset,
      interrupted: session.interrupted,
    }
  }

  async completeMultipart(
    uploadId: string,
  ): Promise<StageMediaResult | { ok: false; code: "upload_failed"; detail: string }> {
    const session = this.sessions.get(uploadId)
    if (!session) {
      return { ok: false, code: "upload_failed", detail: "Missing multipart session." }
    }
    if (session.confirmedOffset !== session.totalBytes) {
      return {
        ok: false,
        code: "upload_failed",
        detail: `Multipart incomplete at offset ${session.confirmedOffset} of ${session.totalBytes}.`,
      }
    }
    const bytes = concatChunks(session.chunks, session.totalBytes)
    const staged = await this.stage({
      articleId: session.articleId,
      kind: session.kind,
      objectKey: session.objectKey,
      bytes,
      contentType: session.contentType,
      expectedSha256: session.approvedSha256,
    })
    if (staged.ok) this.sessions.delete(uploadId)
    return staged
  }

  createPrivateAccessGrant(input: {
    objectKey: string
    ttlMs?: number
    now?: Date
  }): MockR2AccessGrant {
    if (!this.objects.has(input.objectKey)) {
      return { ok: false, reason: "not_found" }
    }
    const now = input.now ?? new Date()
    const ttlMs = input.ttlMs ?? 15 * 60 * 1000
    return {
      ok: true,
      grantId: `private-grant-${input.objectKey}`,
      objectKey: input.objectKey,
      visibility: "private",
      publicUrl: null,
      expiresAt: new Date(now.getTime() + ttlMs).toISOString(),
    }
  }

  publicUrlFor(): null {
    return null
  }

  markReportBComplete(objectKey: string): boolean {
    const stored = this.objects.get(objectKey)
    if (!stored) return false
    stored.record.retention = "eligible_for_cleanup"
    return true
  }

  cleanup(input: {
    objectKeys: string[]
    ambiguousObjectKeys?: string[]
    authorisedAfterReportB?: boolean
  }): MockR2CleanupResult {
    const deleted: string[] = []
    const refused: Array<{ objectKey: string; reason: string }> = []
    const ambiguous = new Set(input.ambiguousObjectKeys ?? [])
    for (const objectKey of input.objectKeys) {
      const stored = this.objects.get(objectKey)
      if (!stored) {
        refused.push({ objectKey, reason: "not_found" })
        continue
      }
      if (ambiguous.has(objectKey)) {
        refused.push({ objectKey, reason: "ambiguous_outcome_retain" })
        continue
      }
      if (!input.authorisedAfterReportB || stored.record.retention !== "eligible_for_cleanup") {
        refused.push({ objectKey, reason: "retain_until_report_b" })
        continue
      }
      this.objects.delete(objectKey)
      deleted.push(objectKey)
    }
    return { deleted, refused }
  }

  async reconcile(expected: Array<{ objectKey: string; sha256: string }>): Promise<MockR2ReconcileResult> {
    const expectedKeys = new Set(expected.map((row) => row.objectKey))
    const matched: string[] = []
    const missing: string[] = []
    const hashMismatches: string[] = []
    for (const row of expected) {
      const verified = await this.verify(row.objectKey, row.sha256)
      if (verified.ok) matched.push(row.objectKey)
      else if (verified.code === "not_found") missing.push(row.objectKey)
      else hashMismatches.push(row.objectKey)
    }
    const unexpected = [...this.objects.keys()].filter((key) => !expectedKeys.has(key))
    return { matched, missing, unexpected, hashMismatches }
  }

  corruptForTest(objectKey: string): boolean {
    const stored = this.objects.get(objectKey)
    if (!stored || stored.bytes.byteLength === 0) return false
    const copy = new Uint8Array(stored.bytes)
    copy[0] = copy[0] ^ 0xff
    this.objects.set(objectKey, { record: stored.record, bytes: copy })
    return true
  }
}

function concatChunks(chunks: Uint8Array[], totalBytes: number): Uint8Array {
  const out = new Uint8Array(totalBytes)
  let offset = 0
  for (const chunk of chunks) {
    out.set(chunk, offset)
    offset += chunk.byteLength
  }
  return out
}

export function refuseLiveR2Provision(env: NodeJS.ProcessEnv = process.env): {
  ok: false
  provisioned: false
  reason: string
} {
  if (isPreviewR2StagingArmed(env)) {
    return {
      ok: false,
      provisioned: false,
      reason: "PREVIEW_R2_STAGING is set, but this engineering session still refuses live R2 provisioning.",
    }
  }
  return {
    ok: false,
    provisioned: false,
    reason: "Live R2 remains unprovisioned. Use mocked storage only.",
  }
}
