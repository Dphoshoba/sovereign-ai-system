/**
 * Atomic AiJob claiming for independent Long / Shorts (EV-OPS-08A).
 * Reuses the media-worker updateMany race pattern; filters by a single kind
 * so Long and Shorts never compete for the same claim slot.
 */

import type {
  YoutubeWorkerJob,
  YoutubeWorkerStore,
} from "../worker/media-worker"
import {
  type YoutubeUploadJobKind,
  YOUTUBE_UPLOAD_JOB_KINDS,
} from "./kinds"

export async function claimNextYoutubeUploadJob(input: {
  store: YoutubeWorkerStore
  workerId: string
  /** When set, claim only that kind (Long and Shorts stay independent). */
  kind?: YoutubeUploadJobKind
  now?: Date
}): Promise<YoutubeWorkerJob | null> {
  const now = input.now ?? new Date()
  const types = input.kind ? [input.kind] : [...YOUTUBE_UPLOAD_JOB_KINDS]

  const candidate = await input.store.aiJob.findFirst({
    where: {
      status: "queued",
      type: { in: types },
      scheduledAt: { lte: now },
    },
    orderBy: { createdAt: "asc" },
  })
  if (!candidate) return null

  const claimed = await input.store.aiJob.updateMany({
    where: {
      id: candidate.id,
      status: "queued",
    },
    data: {
      status: "running",
      claimedAt: now,
      claimedBy: input.workerId,
      updatedAt: now,
    },
  })

  if (claimed.count !== 1) {
    return null
  }

  return {
    ...candidate,
    status: "running",
    claimedAt: now,
    claimedBy: input.workerId,
  }
}

/**
 * Duplicate invocation protection for a specific job id:
 * a second claim attempt on an already-running/completed row must fail closed.
 */
export async function tryClaimSpecificYoutubeJob(input: {
  store: YoutubeWorkerStore
  jobId: string
  workerId: string
  now?: Date
}): Promise<
  { claimed: true; jobId: string } | { claimed: false; reason: string }
> {
  const now = input.now ?? new Date()
  const claimed = await input.store.aiJob.updateMany({
    where: {
      id: input.jobId,
      status: "queued",
    },
    data: {
      status: "running",
      claimedAt: now,
      claimedBy: input.workerId,
      updatedAt: now,
    },
  })

  if (claimed.count !== 1) {
    return {
      claimed: false,
      reason: "Job not claimable (already running, completed, or missing).",
    }
  }

  return { claimed: true, jobId: input.jobId }
}
