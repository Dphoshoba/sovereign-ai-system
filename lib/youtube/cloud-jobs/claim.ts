/**
 * Atomic AiJob claiming for independent Long / Shorts (EV-OPS-08A / R1).
 * Reuses the media-worker updateMany race pattern; filters by a single kind
 * so Long and Shorts never compete for the same claim slot.
 *
 * tryClaimSpecificYoutubeJob enforces atomically in the claim where-clause:
 * correct YouTube upload job type, queued status, and scheduledAt <= now.
 * Authorisation + package identity are required inputs and are verified
 * against the job payload before and after the atomic status transition.
 */

import type {
  YoutubeWorkerJob,
  YoutubeWorkerStore,
} from "../worker/media-worker"
import {
  isYoutubeUploadJobType,
  type YoutubeUploadJobKind,
  YOUTUBE_UPLOAD_JOB_KINDS,
} from "./kinds"

export type SpecificClaimFailureCode =
  | "not_found"
  | "wrong_job_type"
  | "not_queued"
  | "not_due"
  | "authorisation_missing"
  | "package_identity_mismatch"
  | "article_identity_mismatch"
  | "lost_race"
  | "post_claim_identity_mismatch"

export type SpecificClaimResult =
  | {
      claimed: true
      jobId: string
      kind: YoutubeUploadJobKind
      articleId: string
      packageFingerprint: string
    }
  | {
      claimed: false
      reason: string
      code: SpecificClaimFailureCode
    }

function payloadString(
  payload: Record<string, unknown> | null | undefined,
  key: string,
): string | null {
  const value = payload?.[key]
  return typeof value === "string" && value.trim() ? value.trim() : null
}

function payloadAuthorised(
  payload: Record<string, unknown> | null | undefined,
): boolean {
  if (!payload) return false
  if (payload.authorised === true) return true
  if (payload.authorized === true) return true
  if (payload.authorisation === true) return true
  return false
}

function isDue(
  scheduledAt: Date | string | null | undefined,
  now: Date,
): boolean {
  if (scheduledAt == null) return false
  return new Date(scheduledAt).getTime() <= now.getTime()
}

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
      type: candidate.type,
      scheduledAt: { lte: now },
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
 * Atomic claim of a specific YouTube upload job.
 *
 * Required gates (fail closed):
 * - `kind` must be a YouTube upload job type and match the row
 * - status must be `queued`
 * - `scheduledAt` must be present and <= now
 * - payload must be authorised
 * - payload articleId + packageFingerprint must match expectations
 *
 * Concurrent duplicate claims lose the updateMany race.
 */
export async function tryClaimSpecificYoutubeJob(input: {
  store: YoutubeWorkerStore
  jobId: string
  workerId: string
  kind: YoutubeUploadJobKind
  expectedArticleId: string
  expectedPackageFingerprint: string
  now?: Date
}): Promise<SpecificClaimResult> {
  const now = input.now ?? new Date()

  if (!isYoutubeUploadJobType(input.kind)) {
    return {
      claimed: false,
      code: "wrong_job_type",
      reason: "Claim kind is not a YouTube upload job type.",
    }
  }

  const candidate = await input.store.aiJob.findFirst({
    where: { id: input.jobId },
  })

  if (!candidate) {
    return {
      claimed: false,
      code: "not_found",
      reason: "Job not found.",
    }
  }

  if (candidate.type !== input.kind) {
    return {
      claimed: false,
      code: "wrong_job_type",
      reason: `Job type ${String(candidate.type)} does not match required ${input.kind}.`,
    }
  }

  if (candidate.status !== "queued") {
    return {
      claimed: false,
      code: "not_queued",
      reason: `Job status is ${candidate.status}, not queued.`,
    }
  }

  if (!isDue(candidate.scheduledAt, now)) {
    return {
      claimed: false,
      code: "not_due",
      reason: "Job scheduledAt is missing or in the future; premature claim refused.",
    }
  }

  const articleId = payloadString(candidate.payload, "articleId")
  const packageFingerprint = payloadString(
    candidate.payload,
    "packageFingerprint",
  )

  if (!payloadAuthorised(candidate.payload)) {
    return {
      claimed: false,
      code: "authorisation_missing",
      reason: "Job payload is not authorised for upload execution.",
    }
  }

  if (articleId !== input.expectedArticleId) {
    return {
      claimed: false,
      code: "article_identity_mismatch",
      reason: "Job articleId does not match expected package identity.",
    }
  }

  if (packageFingerprint !== input.expectedPackageFingerprint) {
    return {
      claimed: false,
      code: "package_identity_mismatch",
      reason: "Job packageFingerprint does not match expected package identity.",
    }
  }

  const claimed = await input.store.aiJob.updateMany({
    where: {
      id: input.jobId,
      status: "queued",
      type: input.kind,
      scheduledAt: { lte: now },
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
      code: "lost_race",
      reason: "Job not claimable (already running, completed, or race lost).",
    }
  }

  // Re-read for post-claim identity confirmation (defence in depth).
  const after = await input.store.aiJob.findFirst({
    where: { id: input.jobId },
  })
  const afterArticle = payloadString(after?.payload, "articleId")
  const afterPackage = payloadString(after?.payload, "packageFingerprint")
  if (
    !after ||
    after.type !== input.kind ||
    afterArticle !== input.expectedArticleId ||
    afterPackage !== input.expectedPackageFingerprint ||
    !payloadAuthorised(after.payload)
  ) {
    // Release the claim — identity no longer matches.
    await input.store.aiJob.updateMany({
      where: {
        id: input.jobId,
        status: "running",
        claimedBy: input.workerId,
      },
      data: {
        status: "queued",
        claimedAt: null,
        claimedBy: null,
        updatedAt: now,
      },
    })
    return {
      claimed: false,
      code: "post_claim_identity_mismatch",
      reason: "Post-claim package identity or authorisation check failed; claim released.",
    }
  }

  return {
    claimed: true,
    jobId: input.jobId,
    kind: input.kind,
    articleId: input.expectedArticleId,
    packageFingerprint: input.expectedPackageFingerprint,
  }
}
