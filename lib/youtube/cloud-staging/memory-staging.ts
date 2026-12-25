/**
 * In-memory MediaStagingStore for automated tests (EV-OPS-08A).
 * Synthetic tiny fixtures only — not a Supabase client.
 */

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

/** Soft cap for the fake store — keeps tests tiny; real Pro bucket is separate ops. */
export const MEMORY_STAGING_MAX_BYTES = 2 * 1024 * 1024

type Stored = {
  object: StagedMediaObject
  bytes: Uint8Array
}

export class InMemoryMediaStagingStore implements MediaStagingStore {
  private readonly objects = new Map<string, Stored>()
  readonly maxBytes: number

  constructor(options?: { maxBytes?: number }) {
    this.maxBytes = options?.maxBytes ?? MEMORY_STAGING_MAX_BYTES
  }

  async stage(input: StageMediaInput): Promise<StageMediaResult> {
    const bytes =
      input.bytes instanceof Buffer
        ? new Uint8Array(input.bytes)
        : new Uint8Array(input.bytes)

    if (bytes.byteLength === 0) {
      return { ok: false, code: "empty_bytes", detail: "Cannot stage empty media." }
    }
    if (bytes.byteLength > this.maxBytes) {
      return {
        ok: false,
        code: "oversized",
        detail: `Object ${bytes.byteLength} bytes exceeds fake staging cap ${this.maxBytes}.`,
      }
    }

    if (input.expectedSha256) {
      const verified = verifyAcceptedMediaSha256({
        bytes,
        expectedSha256: input.expectedSha256,
      })
      if (!verified.ok) {
        return {
          ok: false,
          code: "sha256_mismatch",
          detail: verified.detail,
        }
      }
    }

    const sha256 = sha256Bytes(bytes)
    const object: StagedMediaObject = {
      articleId: input.articleId,
      kind: input.kind,
      objectKey: input.objectKey,
      sha256,
      byteLength: bytes.byteLength,
      contentType: input.contentType || "application/octet-stream",
      stagedAt: input.stagedAt || new Date().toISOString(),
    }
    this.objects.set(input.objectKey, { object, bytes })
    return { ok: true, object }
  }

  async get(objectKey: string): Promise<StagedMediaObject | null> {
    return this.objects.get(objectKey)?.object ?? null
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
    if (!sha256HexEquals(stored.object.sha256, expectedSha256)) {
      return {
        ok: false,
        code: "sha256_mismatch",
        detail: `Staged SHA-256 ${stored.object.sha256} != expected ${expectedSha256}`,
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
    if (stored.bytes.byteLength !== stored.object.byteLength) {
      return {
        ok: false,
        code: "byte_length_mismatch",
        detail: "Stored byte length diverged from manifest.",
      }
    }
    return { ok: true, object: stored.object }
  }

  async list(articleId: string): Promise<StagedMediaObject[]> {
    return [...this.objects.values()]
      .map((s) => s.object)
      .filter((o) => o.articleId === articleId)
  }

  /** Test helper: corrupt bytes after staging without updating the manifest. */
  corruptForTest(objectKey: string): boolean {
    const stored = this.objects.get(objectKey)
    if (!stored || stored.bytes.byteLength === 0) return false
    const copy = new Uint8Array(stored.bytes)
    copy[0] = copy[0] ^ 0xff
    this.objects.set(objectKey, { object: stored.object, bytes: copy })
    return true
  }
}
