/**
 * Pre-stage capacity / bucket restriction gates (EV-OPS-08C activation).
 * Pure validation — never uploads, never mutates Storage Settings.
 */

import { requireApprovedMediaSha256 } from "./approved-media-fingerprint"
import { isCloudRelativeObjectKey } from "./object-keys"
import { assertStagingCapacity } from "./storage-limits"
import {
  VIDEO_MASTERS_ALLOWED_MIME_TYPES,
  VIDEO_MASTERS_BUCKET_NAME,
} from "./video-masters-bucket"

export type StagingCapacityGateFailureCode =
  | "exceeds_global_limit"
  | "exceeds_bucket_limit"
  | "mime_not_allowed"
  | "laptop_path_rejected"
  | "missing_approved_sha256"
  | "malformed_approved_sha256"
  | "wrong_bucket"

export type StagingCapacityGateResult =
  | {
      ok: true
      plannedBytes: number
      effectiveLimitBytes: number
      headroomBytes: number
      bucketName: string
      contentType: string
    }
  | {
      ok: false
      code: StagingCapacityGateFailureCode
      detail: string
    }

/**
 * Validate planned object against global + bucket limits, MIME allowlist,
 * cloud-relative key, and independently approved SHA-256 — before any stage.
 */
export function gateStagingCapacityAndPolicy(input: {
  plannedBytes: number
  objectKey: string
  approvedSha256: string | null | undefined
  contentType?: string
  globalFileSizeLimitBytes: number
  bucketFileSizeLimitBytes: number
  bucketName?: string
  allowedMimeTypes?: readonly string[]
}): StagingCapacityGateResult {
  const bucketName = input.bucketName ?? VIDEO_MASTERS_BUCKET_NAME
  if (bucketName !== VIDEO_MASTERS_BUCKET_NAME) {
    return {
      ok: false,
      code: "wrong_bucket",
      detail: `Staging must target private "${VIDEO_MASTERS_BUCKET_NAME}"; refusing "${bucketName}".`,
    }
  }

  if (!isCloudRelativeObjectKey(input.objectKey)) {
    return {
      ok: false,
      code: "laptop_path_rejected",
      detail: `Object key must be cloud-relative under youtube-masters/; got ${input.objectKey}`,
    }
  }

  const sha = requireApprovedMediaSha256(input.approvedSha256)
  if (!sha.ok) {
    return {
      ok: false,
      code:
        sha.code === "malformed_approved_sha256"
          ? "malformed_approved_sha256"
          : "missing_approved_sha256",
      detail: sha.detail,
    }
  }

  const contentType = (input.contentType || "application/octet-stream").trim()
  const allowed = input.allowedMimeTypes ?? VIDEO_MASTERS_ALLOWED_MIME_TYPES
  if (!allowed.includes(contentType)) {
    return {
      ok: false,
      code: "mime_not_allowed",
      detail: `Content-Type ${contentType} is not in the video-masters allowlist.`,
    }
  }

  const againstGlobal = assertStagingCapacity({
    plannedBytes: input.plannedBytes,
    limitBytes: input.globalFileSizeLimitBytes,
  })
  if (!againstGlobal.ok) {
    return {
      ok: false,
      code: "exceeds_global_limit",
      detail: `Planned ${input.plannedBytes} exceeds globalFileSizeLimit ${input.globalFileSizeLimitBytes} (shortfall ${againstGlobal.shortfallBytes}).`,
    }
  }

  const againstBucket = assertStagingCapacity({
    plannedBytes: input.plannedBytes,
    limitBytes: input.bucketFileSizeLimitBytes,
  })
  if (!againstBucket.ok) {
    return {
      ok: false,
      code: "exceeds_bucket_limit",
      detail: `Planned ${input.plannedBytes} exceeds bucket fileSizeLimit ${input.bucketFileSizeLimitBytes} (shortfall ${againstBucket.shortfallBytes}).`,
    }
  }

  const effectiveLimitBytes = Math.min(
    input.globalFileSizeLimitBytes,
    input.bucketFileSizeLimitBytes,
  )

  return {
    ok: true,
    plannedBytes: input.plannedBytes,
    effectiveLimitBytes,
    headroomBytes: effectiveLimitBytes - input.plannedBytes,
    bucketName,
    contentType,
  }
}
