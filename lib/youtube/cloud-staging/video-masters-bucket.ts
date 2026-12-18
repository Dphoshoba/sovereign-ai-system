/**
 * Private Supabase video-masters bucket design (EV-OPS-08C activation).
 * Instructions / config only — does NOT create the bucket.
 */

import {
  DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES,
  DIRECTOR_PREVIEW_PROJECT_REF,
} from "./director-infra-evidence"
import { YOUTUBE_LONG_TARGET_BYTES } from "./storage-limits"

export const VIDEO_MASTERS_BUCKET_NAME = "video-masters"

/** Allowed MIME types for Long / Shorts / thumb staging. */
export const VIDEO_MASTERS_ALLOWED_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/octet-stream",
] as const

export type VideoMastersBucketConfig = {
  projectRef: string
  bucketName: typeof VIDEO_MASTERS_BUCKET_NAME
  public: false
  fileSizeLimitBytes: number
  allowedMimeTypes: readonly string[]
  keyPrefix: "youtube-masters/{articleId}/"
  objectKinds: Array<"long" | "shorts" | "thumb">
  acl: "private"
  retention: string
  doNotReuse: "article-images"
  bucketCreated: false
  creationInstructions: string[]
}

/**
 * Recommended private bucket config for Preview. Creation is a human action.
 */
export function buildVideoMastersBucketConfig(input?: {
  fileSizeLimitBytes?: number
}): VideoMastersBucketConfig {
  const fileSizeLimitBytes =
    input?.fileSizeLimitBytes ?? DIRECTOR_PREVIEW_GLOBAL_FILE_SIZE_LIMIT_BYTES

  return {
    projectRef: DIRECTOR_PREVIEW_PROJECT_REF,
    bucketName: VIDEO_MASTERS_BUCKET_NAME,
    public: false,
    fileSizeLimitBytes,
    allowedMimeTypes: VIDEO_MASTERS_ALLOWED_MIME_TYPES,
    keyPrefix: "youtube-masters/{articleId}/",
    objectKinds: ["long", "shorts", "thumb"],
    acl: "private",
    retention:
      "Retain staged masters until Director GO after Report B; archive/delete only as a separate ops action. Never auto-delete on ambiguous YouTube outcomes.",
    doNotReuse: "article-images",
    bucketCreated: false,
    creationInstructions: [
      `Confirm project is Preview only (${DIRECTOR_PREVIEW_PROJECT_REF}) — never Production.`,
      `In Supabase Storage, create private bucket "${VIDEO_MASTERS_BUCKET_NAME}" (public = false).`,
      `Set bucket file size limit to ${fileSizeLimitBytes} bytes (256 MiB) — must be ≤ project globalFileSizeLimit.`,
      `Allow MIME types: ${VIDEO_MASTERS_ALLOWED_MIME_TYPES.join(", ")}.`,
      "Do not enable public ACL or CDN public URLs for masters.",
      "Object keys: youtube-masters/{articleId}/{long|shorts|thumb}.bin (or .mp4 with matching content-type).",
      `Capacity: Long target ${YOUTUBE_LONG_TARGET_BYTES} bytes must pass assertStagingCapacity against bucket + global limits before stage.`,
      "Bind Preview service-role only via App Secrets — never paste into chat; never reuse Production credentials.",
      "Do NOT create this bucket until Director GO on the activation checklist.",
    ],
  }
}
