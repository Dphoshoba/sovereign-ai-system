/**
 * EV-R11 approved media integrity contract for YouTube Long and Shorts.
 * The baseline always comes from an independent approval record. A digest
 * computed from retrieved bytes is only ever the observed value.
 */

import { createHash } from "node:crypto"
import type { YoutubeUploadJobKind } from "../cloud-jobs/kinds"
import { requireApprovedMediaSha256 } from "../cloud-staging/approved-media-fingerprint"
import { sha256HexEquals } from "../cloud-staging/sha256"
import { VIDEO_MASTERS_DESIGN_LIMIT_BYTES } from "../cloud-staging/storage-limits"

export const R11_CONTENT_TYPE = "video/mp4"
export const R11_MAX_MEDIA_BYTES = VIDEO_MASTERS_DESIGN_LIMIT_BYTES

/** Infrastructure fixture. It may be retrieved for verification and must never be published. */
export const R11_TEST_ONLY_OBJECT_KEY = "youtube-masters/r11-test/long.mp4"
export const R11_TEST_ONLY_SHA256 = "f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a"

/**
 * Dedicated Preview fixture. SHA-256 was recorded from local bytes before any
 * staging attempt. The digest is an integrity observation, not publication approval.
 */
export const R11_PREVIEW_FIXTURE_OBJECT_KEY = "youtube-masters/r11-preview-fixture/long.mp4"
export const R11_PREVIEW_FIXTURE_SHA256 = "6101e9ae4b2e95c2c95f83c9a5e6577ec05a822df298a60ea2a78eaa74caea71"
export const R11_PREVIEW_FIXTURE_BYTES = 225_894_587

export function isPublicationProhibitedMedia(objectKey: string, sha256?: string): boolean {
  return (
    objectKey === R11_TEST_ONLY_OBJECT_KEY ||
    sha256 === R11_TEST_ONLY_SHA256 ||
    objectKey === R11_PREVIEW_FIXTURE_OBJECT_KEY ||
    sha256 === R11_PREVIEW_FIXTURE_SHA256
  )
}

export type ApprovedMediaBaseline = {
  kind: YoutubeUploadJobKind
  articleId: string
  objectKey: string
  approvedSha256: string
  byteLength: number
  contentType: string
  /** Reference to the approval record that established the fingerprint. */
  baselineSource: string
}

export type ObservedMedia = {
  objectKey: string
  sha256: string
  byteLength: number
  contentType: string | null
}

export type IntegrityFailureCode =
  | "approved_baseline_missing"
  | "approved_baseline_invalid"
  | "object_identity_mismatch"
  | "content_type_mismatch"
  | "byte_length_mismatch"
  | "sha256_mismatch"

export type IntegrityResult =
  | { ok: true; approvedSha256: string; byteLength: number }
  | { ok: false; code: IntegrityFailureCode }

export function r11ObjectKey(articleId: string, kind: YoutubeUploadJobKind): string {
  const segment = kind === "youtube-upload-long" ? "long" : "shorts"
  return `youtube-masters/${articleId}/${segment}.mp4`
}

export function isR11ObjectKey(key: unknown): key is string {
  return typeof key === "string" && /^youtube-masters\/[\w-]{1,128}\/(long|shorts)\.mp4$/.test(key)
}

export function validateApprovedBaseline(
  baseline: Partial<ApprovedMediaBaseline> | null | undefined,
): { ok: true; baseline: Readonly<ApprovedMediaBaseline> } | { ok: false; code: IntegrityFailureCode } {
  if (!baseline || !requireApprovedMediaSha256(baseline.approvedSha256).ok) {
    return { ok: false, code: "approved_baseline_missing" }
  }
  const b = baseline
  if (
    (b.kind !== "youtube-upload-long" && b.kind !== "youtube-upload-shorts") ||
    typeof b.articleId !== "string" ||
    !/^[\w-]{1,128}$/.test(b.articleId) ||
    b.objectKey !== r11ObjectKey(b.articleId, b.kind) ||
    !/^[a-f0-9]{64}$/.test(String(b.approvedSha256)) ||
    !Number.isSafeInteger(b.byteLength) ||
    (b.byteLength as number) < 1 ||
    (b.byteLength as number) > R11_MAX_MEDIA_BYTES ||
    b.contentType !== R11_CONTENT_TYPE ||
    typeof b.baselineSource !== "string" ||
    !/^[\w.:/-]{3,160}$/.test(b.baselineSource) ||
    b.baselineSource.toLowerCase().startsWith("retrieved") ||
    isPublicationProhibitedMedia(b.objectKey, String(b.approvedSha256))
  ) {
    return { ok: false, code: "approved_baseline_invalid" }
  }
  return { ok: true, baseline: Object.freeze({ ...(b as ApprovedMediaBaseline) }) }
}

export function verifyApprovedMedia(
  baseline: Partial<ApprovedMediaBaseline> | null | undefined,
  observed: ObservedMedia,
): IntegrityResult {
  const valid = validateApprovedBaseline(baseline)
  if (!valid.ok) return valid
  const b = valid.baseline
  if (observed.objectKey !== b.objectKey) return { ok: false, code: "object_identity_mismatch" }
  if (observed.contentType !== b.contentType) return { ok: false, code: "content_type_mismatch" }
  if (observed.byteLength !== b.byteLength) return { ok: false, code: "byte_length_mismatch" }
  if (!sha256HexEquals(observed.sha256, b.approvedSha256)) return { ok: false, code: "sha256_mismatch" }
  return { ok: true, approvedSha256: b.approvedSha256, byteLength: b.byteLength }
}

export function sha256Of(bytes: Uint8Array): string {
  return createHash("sha256").update(bytes).digest("hex")
}

/** ISO base media file format signature. */
export function hasMp4Signature(head: Uint8Array): boolean {
  return head.byteLength >= 12 && Buffer.from(head.subarray(4, 8)).toString("latin1") === "ftyp"
}
