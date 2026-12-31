/**
 * Atomic AiJob claiming for independent Long / Shorts (EV-OPS-08A / R2).
 * Reuses the media-worker updateMany race pattern.
 *
 * BOTH claimNextYoutubeUploadJob and tryClaimSpecificYoutubeJob enforce the
 * same authorisation + package identity validation before and after the
 * atomic status transition. Unauthorised, premature, wrong-type, and
 * stale-package claims fail closed. Concurrent duplicates lose the race.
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
  /** Post-claim re-read: not running, claimedBy mismatch, or cancelled before return. */
  | "post_claim_ownership_lost"

export type SpecificClaimResult =
  | {
      claimed: true
      jobId: string
      kind: YoutubeUploadJobKind
      articleId: string
      packageFingerprint: string
      /** Post-claim running status — always "running" on success. */
      status: "running"
      /** Worker that owns the running claim. */
      claimedBy: string
      claimedAt: Date
    }
  | {
      claimed: false
      reason: string
      code: SpecificClaimFailureCode
    }

export type ClaimIdentityExpectation = {
  expectedArticleId: string
  expectedPackageFingerprint: string
  /** When set, candidate type must match exactly. */
  kind?: YoutubeUploadJobKind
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

/**
 * Shared pre-claim validation used by both entry points.
 */
export function validateYoutubeUploadClaimCandidate(input: {
  job: YoutubeWorkerJob
  now: Date
  expectedArticleId: string
  expectedPackageFingerprint: string
  kind?: YoutubeUploadJobKind
}): SpecificClaimResult {
  const { job } = input

  if (input.kind !== undefined) {
    if (!isYoutubeUploadJobType(input.kind)) {
      return {
        claimed: false,
        code: "wrong_job_type",
        reason: "Claim kind is not a YouTube upload job type.",
      }
    }
    if (job.type !== input.kind) {
      return {
        claimed: false,
        code: "wrong_job_type",
        reason: `Job type ${String(job.type)} does not match required ${input.kind}.`,
      }
    }
  } else if (!isYoutubeUploadJobType(String(job.type))) {
    return {
      claimed: false,
      code: "wrong_job_type",
      reason: `Job type ${String(job.type)} is not a YouTube upload job type.`,
    }
  }

  if (job.status !== "queued") {
    return {
      claimed: false,
      code: "not_queued",
      reason: `Job status is ${job.status}, not queued.`,
    }
  }

  if (!isDue(job.scheduledAt, input.now)) {
    return {
      claimed: false,
      code: "not_due",
      reason: "Job scheduledAt is missing or in the future; premature claim refused.",
    }
  }

  if (!payloadAuthorised(job.payload)) {
    return {
      claimed: false,
      code: "authorisation_missing",
      reason: "Job payload is not authorised for upload execution.",
    }
  }

  const articleId = payloadString(job.payload, "articleId")
  const packageFingerprint = payloadString(job.payload, "packageFingerprint")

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

  // Pre-claim validation success does not yet own the job; ownership is
  // attached only after the atomic queued→running transition.
  return {
    claimed: true,
    jobId: job.id,
    kind: String(job.type) as YoutubeUploadJobKind,
    articleId: input.expectedArticleId,
    packageFingerprint: input.expectedPackageFingerprint,
    status: "running",
    claimedBy: "",
    claimedAt: input.now,
  }
}

/**
 * True when the job is running under the named worker's ownership.
 */
export function workerOwnsRunningJob(
  job: Pick<YoutubeWorkerJob, "status" | "claimedBy"> | null | undefined,
  workerId: string,
): boolean {
  if (!job) return false
  if (job.status !== "running") return false
  return job.claimedBy === workerId
}

/**
 * Refuse an ownership change when another worker already holds the running claim.
 * Concurrent-safe companion to claim: never silently reassigns claimedBy.
 */
export async function refuseForeignOwnershipTakeover(input: {
  store: YoutubeWorkerStore
  jobId: string
  workerId: string
}): Promise<
  | { ok: true; owned: true; claimedBy: string }
  | {
      ok: false
      code: "not_found" | "not_running" | "ownership_held_by_other"
      reason: string
      claimedBy?: string | null
    }
> {
  const job = await input.store.aiJob.findFirst({
    where: { id: input.jobId },
  })
  if (!job) {
    return { ok: false, code: "not_found", reason: "Job not found." }
  }
  if (job.status !== "running") {
    return {
      ok: false,
      code: "not_running",
      reason: `Job status is ${job.status}, not running.`,
      claimedBy: job.claimedBy ?? null,
    }
  }
  if (job.claimedBy !== input.workerId) {
    return {
      ok: false,
      code: "ownership_held_by_other",
      reason: "Running job is owned by another worker; ownership change refused.",
      claimedBy: job.claimedBy ?? null,
    }
  }
  return { ok: true, owned: true, claimedBy: input.workerId }
}

async function releaseClaim(input: {
  store: YoutubeWorkerStore
  jobId: string
  workerId: string
  now: Date
}): Promise<void> {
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
      updatedAt: input.now,
    },
  })
}

async function confirmPostClaimIdentity(input: {
  store: YoutubeWorkerStore
  jobId: string
  workerId: string
  now: Date
  expectedArticleId: string
  expectedPackageFingerprint: string
  kind: YoutubeUploadJobKind
}): Promise<SpecificClaimResult> {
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
    await releaseClaim({
      store: input.store,
      jobId: input.jobId,
      workerId: input.workerId,
      now: input.now,
    })
    return {
      claimed: false,
      code: "post_claim_identity_mismatch",
      reason:
        "Post-claim package identity or authorisation check failed; claim released.",
    }
  }

  // EV-OPS-08C-PRE M1: claim success requires running + matching worker ownership
  // on the re-read. Ownership loss, cancellation, or concurrent reassignment
  // must fail closed before the caller treats the claim as held.
  if (!workerOwnsRunningJob(after, input.workerId)) {
    const status = after.status
    const cancelled =
      status === "cancelled" ||
      status === "canceled" ||
      status === "completed" ||
      status === "failed"
    // Do not releaseClaim here — another worker may own the row, or the job
    // left running. releaseClaim would no-op without matching claimedBy anyway.
    return {
      claimed: false,
      code: "post_claim_ownership_lost",
      reason: cancelled
        ? `Post-claim ownership check failed; job status is ${status}.`
        : "Post-claim ownership check failed; job is not running under this worker.",
    }
  }

  const claimedAt =
    after.claimedAt != null ? new Date(after.claimedAt) : input.now

  return {
    claimed: true,
    jobId: input.jobId,
    kind: input.kind,
    articleId: input.expectedArticleId,
    packageFingerprint: input.expectedPackageFingerprint,
    status: "running",
    claimedBy: input.workerId,
    claimedAt,
  }
}

/**
 * Claim the next due upload job that matches authorisation + package identity.
 * Skips candidates that fail shared validation without claiming them.
 */
export async function claimNextYoutubeUploadJob(input: {
  store: YoutubeWorkerStore
  workerId: string
  expectedArticleId: string
  expectedPackageFingerprint: string
  /** When set, claim only that kind (Long and Shorts stay independent). */
  kind?: YoutubeUploadJobKind
  now?: Date
}): Promise<YoutubeWorkerJob | null> {
  const now = input.now ?? new Date()
  const types = input.kind ? [input.kind] : [...YOUTUBE_UPLOAD_JOB_KINDS]
  const skipped = new Set<string>()

  // Bound the skip loop so a poisoned queue cannot spin forever.
  for (let attempt = 0; attempt < 32; attempt += 1) {
    const where: Record<string, unknown> = {
      status: "queued",
      type: { in: types },
      scheduledAt: { lte: now },
    }
    if (skipped.size > 0) {
      where.id = { notIn: [...skipped] }
    }

    const candidate = await input.store.aiJob.findFirst({
      where,
      orderBy: { createdAt: "asc" },
    })
    if (!candidate) return null

    const validation = validateYoutubeUploadClaimCandidate({
      job: candidate,
      now,
      expectedArticleId: input.expectedArticleId,
      expectedPackageFingerprint: input.expectedPackageFingerprint,
      kind: input.kind,
    })
    if (!validation.claimed) {
      skipped.add(candidate.id)
      continue
    }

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
      // Lost race — try another candidate.
      skipped.add(candidate.id)
      continue
    }

    const confirmed = await confirmPostClaimIdentity({
      store: input.store,
      jobId: candidate.id,
      workerId: input.workerId,
      now,
      expectedArticleId: input.expectedArticleId,
      expectedPackageFingerprint: input.expectedPackageFingerprint,
      kind: String(candidate.type) as YoutubeUploadJobKind,
    })
    if (!confirmed.claimed) {
      skipped.add(candidate.id)
      continue
    }

    return {
      ...candidate,
      status: "running",
      claimedAt: now,
      claimedBy: input.workerId,
    }
  }

  return null
}

/**
 * Atomic claim of a specific YouTube upload job.
 * Same authorisation + package identity gates as claimNextYoutubeUploadJob.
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

  const validation = validateYoutubeUploadClaimCandidate({
    job: candidate,
    now,
    expectedArticleId: input.expectedArticleId,
    expectedPackageFingerprint: input.expectedPackageFingerprint,
    kind: input.kind,
  })
  if (!validation.claimed) {
    return validation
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

  return confirmPostClaimIdentity({
    store: input.store,
    jobId: input.jobId,
    workerId: input.workerId,
    now,
    expectedArticleId: input.expectedArticleId,
    expectedPackageFingerprint: input.expectedPackageFingerprint,
    kind: input.kind,
  })
}
