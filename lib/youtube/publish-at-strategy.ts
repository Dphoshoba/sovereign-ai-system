/**
 * Architectural refinement (EV-OPS-08A): prefer private upload first, then
 * YouTube native scheduled publication via status.publishAt.
 *
 * Feasibility notes (validated against pin upload-request helpers):
 * - Long-form: `buildLongFormUploadDraft` already accepts privacyStatus + publishAt.
 *   YouTube Data API allows status.privacyStatus=private|unlisted with
 *   status.publishAt (RFC 3339) so the video goes public at the bound instant
 *   without the executor being wall-clock-critical at that second.
 * - Shorts: same videos.insert surface; Shorts are ordinary videos with
 *   vertical aspect / #Shorts conventions. Native publishAt applies equally.
 *   `buildShortsUploadDraft` historically omitted publishAt — see
 *   `buildShortsUploadDraftWithPublishAt` behind the flag below.
 *
 * Executor model: GitHub Actions (or cloud worker) should prepare, dispatch
 * (private+publishAt before due), and reconcile — not be the sole trigger at
 * Adelaide wall time. Delayed/missed Actions runs are recovered via
 * reconcileInterruptedYoutubeUpload.
 *
 * Flag: YOUTUBE_PREFER_PRIVATE_PUBLISH_AT=1 enables the preference in builders.
 * Default remains off so production behaviour of existing paths is unchanged.
 */

import {
  buildLongFormUploadDraft,
  buildShortsUploadDraft,
  type YouTubeLongFormUploadDraft,
  type YouTubeShortsUploadDraft,
  type YouTubeUploadPrivacy,
} from "./recovery/upload-request"

export const YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV =
  "YOUTUBE_PREFER_PRIVATE_PUBLISH_AT"

export type ShortsUploadDraftWithPublishAt = YouTubeShortsUploadDraft & {
  publishAt?: string
}

export function isPrivatePublishAtPreferred(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[YOUTUBE_PREFER_PRIVATE_PUBLISH_AT_ENV] === "1"
}

/**
 * Long-form: when the flag is on, force private + publishAt from scheduledFor.
 * When off, preserve existing buildLongFormUploadDraft behaviour.
 */
export function buildLongFormUploadDraftPreferPublishAt(
  input: Parameters<typeof buildLongFormUploadDraft>[0] & {
    preferPrivatePublishAt?: boolean
  },
): YouTubeLongFormUploadDraft {
  const prefer =
    input.preferPrivatePublishAt ?? isPrivatePublishAtPreferred()
  if (!prefer) {
    return buildLongFormUploadDraft(input)
  }
  return buildLongFormUploadDraft({
    ...input,
    privacyStatus: "private" satisfies YouTubeUploadPrivacy,
  })
}

/**
 * Shorts: additive publishAt when flag/preference is on. Does not change the
 * legacy buildShortsUploadDraft export used by existing callers.
 */
export function buildShortsUploadDraftWithPublishAt(
  input: Parameters<typeof buildShortsUploadDraft>[0] & {
    scheduledFor?: Date | string | null
    preferPrivatePublishAt?: boolean
  },
): ShortsUploadDraftWithPublishAt {
  const base = buildShortsUploadDraft(input)
  const prefer =
    input.preferPrivatePublishAt ?? isPrivatePublishAtPreferred()
  if (!prefer) {
    return base
  }
  const publishAt = input.scheduledFor
    ? new Date(input.scheduledFor).toISOString()
    : undefined
  return {
    ...base,
    privacyStatus: "private",
    publishAt,
  }
}

export function toVideosInsertStatusWithPublishAt(input: {
  privacyStatus: YouTubeUploadPrivacy
  publishAt?: string
}): {
  privacyStatus: YouTubeUploadPrivacy
  publishAt?: string
  selfDeclaredMadeForKids: false
} {
  // When publishAt is set, YouTube requires private or unlisted at insert time.
  const privacy =
    input.publishAt && input.privacyStatus === "public"
      ? "private"
      : input.privacyStatus
  return {
    privacyStatus: privacy,
    ...(input.publishAt ? { publishAt: input.publishAt } : {}),
    selfDeclaredMadeForKids: false,
  }
}
