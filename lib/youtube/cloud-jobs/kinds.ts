/**
 * Independent Long and Shorts job management types (EV-OPS-08A).
 * Aligns with existing AiJob / YoutubeWorkerJobType contract.
 */

import {
  YOUTUBE_WORKER_JOB_TYPES,
  type YoutubeWorkerJobType,
} from "../worker/media-worker"

export const YOUTUBE_UPLOAD_LONG_JOB = "youtube-upload-long" as const
export const YOUTUBE_UPLOAD_SHORTS_JOB = "youtube-upload-shorts" as const

export type YoutubeUploadJobKind =
  | typeof YOUTUBE_UPLOAD_LONG_JOB
  | typeof YOUTUBE_UPLOAD_SHORTS_JOB

export const YOUTUBE_UPLOAD_JOB_KINDS: readonly YoutubeUploadJobKind[] = [
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
]

/** Channel claim ids stay independent so one kind cannot block the other. */
export function channelIdForUploadJob(
  kind: YoutubeUploadJobKind,
): "youtube" | "youtube-shorts" {
  return kind === YOUTUBE_UPLOAD_LONG_JOB ? "youtube" : "youtube-shorts"
}

export function isYoutubeUploadJobType(
  type: string,
): type is YoutubeUploadJobKind {
  return (YOUTUBE_UPLOAD_JOB_KINDS as readonly string[]).includes(type)
}

/** Sanity: worker job types still include both independent upload kinds. */
export function assertUploadKindsRegistered(
  registered: readonly YoutubeWorkerJobType[] = YOUTUBE_WORKER_JOB_TYPES,
): boolean {
  return (
    registered.includes(YOUTUBE_UPLOAD_LONG_JOB) &&
    registered.includes(YOUTUBE_UPLOAD_SHORTS_JOB)
  )
}
