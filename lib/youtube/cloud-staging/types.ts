/**
 * Private cloud media staging abstraction (EV-OPS-08A).
 * Interface only — no real Supabase bucket provision in this slice.
 */

export type StagedMediaKind = "long-form" | "shorts" | "thumbnail" | "voiceover"

export type StagedMediaObject = {
  articleId: string
  kind: StagedMediaKind
  /** Object key within the private masters namespace (e.g. youtube-masters/{id}/long.mp4). */
  objectKey: string
  sha256: string
  byteLength: number
  contentType: string
  stagedAt: string
}

export type StageMediaInput = {
  articleId: string
  kind: StagedMediaKind
  objectKey: string
  bytes: Uint8Array | Buffer
  contentType?: string
  /** Expected SHA-256 hex; when set, staging rejects on mismatch. */
  expectedSha256?: string
  stagedAt?: string
}

export type StageMediaResult =
  | {
      ok: true
      object: StagedMediaObject
      /** Existing matching object reused after independent SHA-256 verify. */
      reused?: boolean
      /** True only when TUS continued from confirmed offset > 0. */
      resumed?: boolean
      resumedFromOffset?: number
    }
  | {
      ok: false
      code:
        | "sha256_mismatch"
        | "empty_bytes"
        | "oversized"
        | "object_conflict"
        | "upload_failed"
        | "invalid_object_key"
      detail: string
    }

export type VerifyStagedResult =
  | { ok: true; object: StagedMediaObject }
  | {
      ok: false
      code: "not_found" | "sha256_mismatch" | "byte_length_mismatch"
      detail: string
    }

/**
 * Staging plane contract. Production will use a private Supabase (or equivalent)
 * video-masters bucket; tests use an in-memory fake. No live provision here.
 */
export interface MediaStagingStore {
  stage(input: StageMediaInput): Promise<StageMediaResult>
  get(objectKey: string): Promise<StagedMediaObject | null>
  /** Returns raw bytes for local/cloud executor download simulation. */
  readBytes(objectKey: string): Promise<Uint8Array | null>
  verify(objectKey: string, expectedSha256: string): Promise<VerifyStagedResult>
  list(articleId: string): Promise<StagedMediaObject[]>
}
