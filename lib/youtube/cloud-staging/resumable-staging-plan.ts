/**
 * Automatic resumable media staging — plan only (EV-OPS-08C activation).
 *
 * Builds a deterministic resume-capable staging plan. Does NOT upload,
 * create multipart sessions, or call Supabase Storage.
 */

import { cloudMediaObjectKey } from "./object-keys"
import {
  DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
} from "./director-infra-evidence"
import {
  gateStagingCapacityAndPolicy,
  type StagingCapacityGateFailureCode,
} from "./staging-capacity-gate"
import type { StagedMediaKind } from "./types"
import { VIDEO_MASTERS_BUCKET_NAME } from "./video-masters-bucket"

/** Default chunk size for resumable upload planning (6 MiB). */
export const RESUMABLE_STAGING_CHUNK_BYTES = 6 * 1024 * 1024

export type ResumableStagingChunk = {
  index: number
  offset: number
  length: number
  status: "pending"
}

export type ResumableStagingPlan = {
  status: "planned_not_executed"
  liveStageExecuted: false
  articleId: string
  kind: StagedMediaKind
  bucketName: typeof VIDEO_MASTERS_BUCKET_NAME
  objectKey: string
  approvedSha256: string
  totalBytes: number
  contentType: string
  chunkSizeBytes: number
  chunks: ResumableStagingChunk[]
  capacity: {
    globalFileSizeLimitBytes: number
    bucketFileSizeLimitBytes: number
    effectiveLimitBytes: number
    headroomBytes: number
  }
  resumeHint: string
}

export type ResumableStagingPlanResult =
  | { ok: true; plan: ResumableStagingPlan }
  | {
      ok: false
      code: StagingCapacityGateFailureCode
      detail: string
    }

function objectKindFor(
  kind: StagedMediaKind,
): "long" | "shorts" | "thumb" {
  if (kind === "shorts") return "shorts"
  if (kind === "thumbnail") return "thumb"
  return "long"
}

/**
 * Plan automatic resumable staging for one media object.
 * Fail-closed on capacity / MIME / path / approved-hash gates.
 * Never performs a live stage.
 */
export function planResumableMediaStaging(input: {
  articleId: string
  kind: StagedMediaKind
  totalBytes: number
  approvedSha256: string
  contentType?: string
  objectKey?: string
  globalFileSizeLimitBytes?: number
  bucketFileSizeLimitBytes?: number
  chunkSizeBytes?: number
}): ResumableStagingPlanResult {
  const objectKey =
    input.objectKey ??
    cloudMediaObjectKey(input.articleId, objectKindFor(input.kind))
  const globalLimit =
    input.globalFileSizeLimitBytes ??
    DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES
  const bucketLimit =
    input.bucketFileSizeLimitBytes ??
    DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES
  const contentType = input.contentType ?? "video/mp4"
  const chunkSize = Math.max(
    1,
    input.chunkSizeBytes ?? RESUMABLE_STAGING_CHUNK_BYTES,
  )

  const gate = gateStagingCapacityAndPolicy({
    plannedBytes: input.totalBytes,
    objectKey,
    approvedSha256: input.approvedSha256,
    contentType,
    globalFileSizeLimitBytes: globalLimit,
    bucketFileSizeLimitBytes: bucketLimit,
  })
  if (!gate.ok) {
    return { ok: false, code: gate.code, detail: gate.detail }
  }

  const chunks: ResumableStagingChunk[] = []
  let offset = 0
  let index = 0
  while (offset < input.totalBytes) {
    const length = Math.min(chunkSize, input.totalBytes - offset)
    chunks.push({ index, offset, length, status: "pending" })
    offset += length
    index += 1
  }

  return {
    ok: true,
    plan: {
      status: "planned_not_executed",
      liveStageExecuted: false,
      articleId: input.articleId,
      kind: input.kind,
      bucketName: VIDEO_MASTERS_BUCKET_NAME,
      objectKey,
      approvedSha256: input.approvedSha256.trim().toLowerCase(),
      totalBytes: input.totalBytes,
      contentType: gate.contentType,
      chunkSizeBytes: chunkSize,
      chunks,
      capacity: {
        globalFileSizeLimitBytes: globalLimit,
        bucketFileSizeLimitBytes: bucketLimit,
        effectiveLimitBytes: gate.effectiveLimitBytes,
        headroomBytes: gate.headroomBytes,
      },
      resumeHint:
        "On interrupt, resume from the first chunk with status pending; re-verify approved SHA-256 after final assemble before dispatch. No live upload in this plan.",
    },
  }
}
