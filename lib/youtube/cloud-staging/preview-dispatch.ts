/**
 * Preview-only YouTube staging dispatch (EV-OPS-08C-YT).
 *
 * Cloud-relative object keys only. Mocked YouTube provider. Long and Shorts
 * independent. Retry ≠ duplicate uploads. Late job → stay private + Director
 * alert. Mark scheduled ONLY after the provider returns an approved publishAt.
 * Schedule record is separate from confirmed publication.
 *
 * Flags default off. No live upload.
 */

import {
  guardLongFormReupload,
  guardShortsReupload,
  type YouTubeUploadIdentity,
} from "../recovery/duplicate-guards"
import { isYoutubeUploadRetired } from "../retirement"
import { toVideosInsertStatusWithPublishAt } from "../publish-at-strategy"
import {
  gateApprovedMediaFingerprint,
  type ApprovedMediaFingerprintFailureCode,
} from "./approved-media-fingerprint"
import { cloudMediaObjectKey, isCloudRelativeObjectKey } from "./object-keys"
import { confirmPublishAtMatchesAuthorisedSchedule } from "./publish-at-confirm"
import type { MediaStagingStore } from "./types"
import { reconcileInterruptedYoutubeUpload } from "../cloud-jobs/reconcile"
import type { YoutubeUploadJobKind } from "../cloud-jobs/kinds"
import {
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
} from "../cloud-jobs/kinds"

export type YoutubeKind = "long-form" | "shorts"

export type MockYoutubeProviderInsertInput = {
  kind: YoutubeKind
  objectKey: string
  sha256: string
  byteLength: number
  privacyStatus: "private" | "unlisted" | "public"
  /** Requested publishAt; provider may reject if in the past (late job). */
  requestedPublishAt?: string | null
  now: Date
}

export type MockYoutubeProviderInsertResult = {
  videoId: string
  privacyStatus: "private" | "unlisted" | "public"
  /** Provider-approved schedule instant; null when scheduling not accepted. */
  approvedPublishAt: string | null
  schedulingAccepted: boolean
}

export type MockYoutubeProvider = {
  insert: (
    input: MockYoutubeProviderInsertInput,
  ) => Promise<MockYoutubeProviderInsertResult>
}

export type ScheduleRecord = {
  /** scheduled only after YouTube returns approvedPublishAt. */
  status: "scheduled" | "not_scheduled" | "pending_provider"
  approvedPublishAt: string | null
  requestedPublishAt: string | null
}

export type PublicationRecord = {
  status:
    | "private_only"
    | "scheduled_pending_public"
    | "confirmed_public"
    | "blocked_duplicate"
    | "blocked_retired"
    | "not_started"
  videoId: string | null
}

export type DirectorAlert = {
  code:
    | "late_job_kept_private"
    | "publish_at_rejected"
    | "media_hash_rejected"
    | "missing_approved_sha256"
    | "malformed_approved_sha256"
    | "approved_sha256_mismatch"
  kind: YoutubeKind
  message: string
  boundScheduledFor: string
  observedAt: string
}

export type PreviewDispatchKindResult = {
  kind: YoutubeKind
  objectKey: string
  cloudRelative: boolean
  laptopPathRejected: boolean
  staged: boolean
  /** True when staged SHA-256 re-verified immediately before provider call. */
  hashVerified: boolean
  sha256: string | null
  byteLength: number | null
  schedule: ScheduleRecord
  publication: PublicationRecord
  duplicateSkipped: boolean
  directorAlert: DirectorAlert | null
  providerCalled: boolean
  /** Set when provider publishAt failed exact authorised match. */
  publishAtRejectCode?:
    | "missing_approved_publish_at"
    | "inconsistent_publish_at"
    | "unexpected_publish_at"
    | null
  /** Set when independently approved media fingerprint gate fails. */
  approvedHashRejectCode?: ApprovedMediaFingerprintFailureCode | null
}

export type PreviewYoutubeStagingDispatchResult = {
  long: PreviewDispatchKindResult | null
  shorts: PreviewDispatchKindResult | null
  laptopIndependent: boolean
  providerLive: false
}

function jobKindFor(kind: YoutubeKind): YoutubeUploadJobKind {
  return kind === "long-form" ? YOUTUBE_UPLOAD_LONG_JOB : YOUTUBE_UPLOAD_SHORTS_JOB
}

function objectKind(kind: YoutubeKind): "long" | "shorts" {
  return kind === "long-form" ? "long" : "shorts"
}

/**
 * Default mocked provider: accepts private+publishAt when publishAt is in the
 * future; late (publishAt ≤ now) keeps private and rejects scheduling.
 */
export function createMockYoutubeProvider(options?: {
  videoIdPrefix?: string
}): MockYoutubeProvider {
  const prefix = options?.videoIdPrefix ?? "mock"
  let seq = 0
  return {
    async insert(input) {
      seq += 1
      const videoId = `${prefix}-${input.kind}-${seq}`
      const requested = input.requestedPublishAt
        ? new Date(input.requestedPublishAt)
        : null
      const late =
        requested != null && requested.getTime() <= input.now.getTime()

      if (requested && !late) {
        return {
          videoId,
          privacyStatus: "private",
          approvedPublishAt: requested.toISOString(),
          schedulingAccepted: true,
        }
      }

      // Late or no publishAt → private only; no approved schedule.
      return {
        videoId,
        privacyStatus: "private",
        approvedPublishAt: null,
        schedulingAccepted: false,
      }
    },
  }
}

function emptyKindResult(
  kind: YoutubeKind,
  objectKey: string,
  extras?: Partial<PreviewDispatchKindResult>,
): PreviewDispatchKindResult {
  return {
    kind,
    objectKey,
    cloudRelative: isCloudRelativeObjectKey(objectKey),
    laptopPathRejected: false,
    staged: false,
    hashVerified: false,
    sha256: null,
    byteLength: null,
    schedule: {
      status: "not_scheduled",
      approvedPublishAt: null,
      requestedPublishAt: null,
    },
    publication: { status: "not_started", videoId: null },
    duplicateSkipped: false,
    directorAlert: null,
    providerCalled: false,
    publishAtRejectCode: null,
    approvedHashRejectCode: null,
    ...extras,
  }
}

/**
 * Dispatch one kind (Long or Shorts) from staged cloud media via a mocked provider.
 */
export async function dispatchPreviewYoutubeKind(input: {
  kind: YoutubeKind
  articleId: string
  /** Optional override; must be cloud-relative or dispatch refuses. */
  objectKey?: string
  staging: MediaStagingStore
  provider: MockYoutubeProvider
  post: YouTubeUploadIdentity
  scheduledFor: Date | string
  now: Date
  preferPrivatePublishAt?: boolean
  /**
   * Independently approved media SHA-256 (required). Staged self-hash is never
   * treated as approval — missing/malformed/mismatched blocks with zero provider calls.
   */
  expectedSha256?: string | null
  /** Prior attempt receipt for retry / reconcile path. */
  priorAttempt?: {
    submittedToProvider: boolean
    interrupted?: boolean
    timedOut?: boolean
    providerVideoId?: string | null
    jobId?: string
  } | null
}): Promise<PreviewDispatchKindResult> {
  const objectKey =
    input.objectKey ??
    cloudMediaObjectKey(input.articleId, objectKind(input.kind))

  if (!isCloudRelativeObjectKey(objectKey)) {
    return emptyKindResult(input.kind, objectKey, {
      laptopPathRejected: true,
      cloudRelative: false,
    })
  }

  if (isYoutubeUploadRetired(input.post.uploadStatus)) {
    return emptyKindResult(input.kind, objectKey, {
      cloudRelative: true,
      publication: {
        status: "blocked_retired",
        videoId: null,
      },
      schedule: {
        status: "not_scheduled",
        approvedPublishAt: null,
        requestedPublishAt: null,
      },
    })
  }

  const dup =
    input.kind === "long-form"
      ? guardLongFormReupload(input.post)
      : guardShortsReupload(input.post)

  if (dup.duplicate) {
    return emptyKindResult(input.kind, objectKey, {
      cloudRelative: true,
      duplicateSkipped: true,
      publication: {
        status: "blocked_duplicate",
        videoId: dup.existingId,
      },
      schedule: {
        status: "not_scheduled",
        approvedPublishAt: null,
        requestedPublishAt: null,
      },
    })
  }

  if (input.priorAttempt) {
    const decision = reconcileInterruptedYoutubeUpload({
      kind: jobKindFor(input.kind),
      post: input.post,
      attempt: {
        jobId: input.priorAttempt.jobId ?? `preview-${input.kind}`,
        kind: jobKindFor(input.kind),
        articleId: input.articleId,
        providerVideoId: input.priorAttempt.providerVideoId ?? null,
        submittedToProvider: input.priorAttempt.submittedToProvider,
        interrupted: Boolean(input.priorAttempt.interrupted),
        timedOut: Boolean(input.priorAttempt.timedOut),
        recordedAt: input.now.toISOString(),
      },
    })
    if (decision.action === "skip_already_published") {
      return emptyKindResult(input.kind, objectKey, {
        cloudRelative: true,
        duplicateSkipped: true,
        publication: {
          status: "blocked_duplicate",
          videoId: decision.existingId,
        },
      })
    }
    if (decision.action === "complete_from_receipt") {
      return emptyKindResult(input.kind, objectKey, {
        cloudRelative: true,
        duplicateSkipped: true,
        publication: {
          status: "scheduled_pending_public",
          videoId: decision.videoId,
        },
        schedule: {
          status: "pending_provider",
          approvedPublishAt: null,
          requestedPublishAt: null,
        },
      })
    }
    if (decision.action === "mark_ambiguous" || decision.action === "blocked") {
      return emptyKindResult(input.kind, objectKey, {
        cloudRelative: true,
        publication: { status: "not_started", videoId: null },
        schedule: {
          status: "not_scheduled",
          approvedPublishAt: null,
          requestedPublishAt: null,
        },
      })
    }
    // retry_safe falls through to staged upload
  }

  const staged = await input.staging.get(objectKey)
  if (!staged) {
    return emptyKindResult(input.kind, objectKey, {
      cloudRelative: true,
      staged: false,
    })
  }

  // M2: independently approved fingerprint required — never fall back to staged.sha256.
  const approvedGate = gateApprovedMediaFingerprint({
    approvedSha256: input.expectedSha256,
    stagedSha256: staged.sha256,
  })
  if (!approvedGate.ok) {
    const alertCode =
      approvedGate.code === "missing_approved_sha256"
        ? "missing_approved_sha256"
        : approvedGate.code === "malformed_approved_sha256"
          ? "malformed_approved_sha256"
          : "approved_sha256_mismatch"
    return emptyKindResult(input.kind, objectKey, {
      cloudRelative: true,
      staged: true,
      hashVerified: false,
      sha256: staged.sha256,
      byteLength: staged.byteLength,
      approvedHashRejectCode: approvedGate.code,
      directorAlert: {
        code: alertCode,
        kind: input.kind,
        message: `Approved media fingerprint gate failed before dispatch (${approvedGate.code}): ${approvedGate.detail}`,
        boundScheduledFor: new Date(input.scheduledFor).toISOString(),
        observedAt: input.now.toISOString(),
      },
    })
  }

  const hashCheck = await input.staging.verify(
    objectKey,
    approvedGate.approvedSha256,
  )
  if (!hashCheck.ok) {
    return emptyKindResult(input.kind, objectKey, {
      cloudRelative: true,
      staged: true,
      hashVerified: false,
      sha256: staged.sha256,
      byteLength: staged.byteLength,
      approvedHashRejectCode: "approved_sha256_mismatch",
      directorAlert: {
        code: "media_hash_rejected",
        kind: input.kind,
        message: `Accepted media hash verification failed before dispatch (${hashCheck.code}): ${hashCheck.detail}`,
        boundScheduledFor: new Date(input.scheduledFor).toISOString(),
        observedAt: input.now.toISOString(),
      },
    })
  }

  const prefer = input.preferPrivatePublishAt !== false
  const bound = new Date(input.scheduledFor)
  const late = bound.getTime() <= input.now.getTime()

  const status = prefer
    ? toVideosInsertStatusWithPublishAt({
        privacyStatus: "private",
        publishAt: late ? undefined : bound.toISOString(),
      })
    : { privacyStatus: "private" as const, selfDeclaredMadeForKids: false as const }

  const requestedPublishAt = status.publishAt ?? null

  const inserted = await input.provider.insert({
    kind: input.kind,
    objectKey,
    sha256: staged.sha256,
    byteLength: staged.byteLength,
    privacyStatus: status.privacyStatus,
    requestedPublishAt,
    now: input.now,
  })

  // Mark scheduled ONLY when provider-confirmed publishAt exactly matches
  // the authorised scheduled instant. Missing / inconsistent / unexpected → refuse.
  const confirm = confirmPublishAtMatchesAuthorisedSchedule({
    authorisedScheduledFor: bound,
    providerApprovedPublishAt: inserted.approvedPublishAt,
  })

  const schedule: ScheduleRecord = confirm.ok
    ? {
        status: "scheduled",
        approvedPublishAt: confirm.approvedPublishAt,
        requestedPublishAt,
      }
    : {
        status: "not_scheduled",
        approvedPublishAt: null,
        requestedPublishAt,
      }

  // Publication confirmation is separate from schedule acceptance.
  const publication: PublicationRecord = {
    status: confirm.ok ? "scheduled_pending_public" : "private_only",
    videoId: inserted.videoId,
  }

  let directorAlert: DirectorAlert | null = null
  if (late) {
    directorAlert = {
      code: "late_job_kept_private",
      kind: input.kind,
      message: `Late cloud job for ${input.kind} after bound ${bound.toISOString()}: video remains private; schedule not marked; Director alert.`,
      boundScheduledFor: bound.toISOString(),
      observedAt: input.now.toISOString(),
    }
  } else if (!confirm.ok) {
    directorAlert = {
      code: "publish_at_rejected",
      kind: input.kind,
      message: `Provider publishAt rejected (${confirm.code}): ${confirm.detail}`,
      boundScheduledFor: bound.toISOString(),
      observedAt: input.now.toISOString(),
    }
  }

  return {
    kind: input.kind,
    objectKey,
    cloudRelative: true,
    laptopPathRejected: false,
    staged: true,
    hashVerified: true,
    sha256: staged.sha256,
    byteLength: staged.byteLength,
    schedule,
    publication,
    duplicateSkipped: false,
    directorAlert,
    providerCalled: true,
    publishAtRejectCode: confirm.ok ? null : confirm.code,
  }
}

/**
 * Run Long and Shorts independently from cloud staging (mocked provider).
 */
export async function runPreviewYoutubeStagingDispatch(input: {
  articleId: string
  staging: MediaStagingStore
  provider?: MockYoutubeProvider
  post?: YouTubeUploadIdentity
  scheduledFor: Date | string
  now: Date
  preferPrivatePublishAt?: boolean
  dispatchLong?: boolean
  dispatchShorts?: boolean
  /** Independently approved Long SHA-256 — required when dispatchLong. */
  expectedLongSha256?: string | null
  /** Independently approved Shorts SHA-256 — required when dispatchShorts. */
  expectedShortsSha256?: string | null
  priorLongAttempt?: {
    submittedToProvider: boolean
    interrupted?: boolean
    timedOut?: boolean
    providerVideoId?: string | null
    jobId?: string
  } | null
  priorShortsAttempt?: {
    submittedToProvider: boolean
    interrupted?: boolean
    timedOut?: boolean
    providerVideoId?: string | null
    jobId?: string
  } | null
}): Promise<PreviewYoutubeStagingDispatchResult> {
  const provider = input.provider ?? createMockYoutubeProvider()
  const post = input.post ?? {}
  const dispatchLong = input.dispatchLong !== false
  const dispatchShorts = input.dispatchShorts !== false

  const long = dispatchLong
    ? await dispatchPreviewYoutubeKind({
        kind: "long-form",
        articleId: input.articleId,
        staging: input.staging,
        provider,
        post,
        scheduledFor: input.scheduledFor,
        now: input.now,
        preferPrivatePublishAt: input.preferPrivatePublishAt,
        expectedSha256: input.expectedLongSha256,
        priorAttempt: input.priorLongAttempt,
      })
    : null

  const shorts = dispatchShorts
    ? await dispatchPreviewYoutubeKind({
        kind: "shorts",
        articleId: input.articleId,
        staging: input.staging,
        provider,
        post,
        scheduledFor: input.scheduledFor,
        now: input.now,
        preferPrivatePublishAt: input.preferPrivatePublishAt,
        expectedSha256: input.expectedShortsSha256,
        priorAttempt: input.priorShortsAttempt,
      })
    : null

  const keys = [long?.objectKey, shorts?.objectKey].filter(
    (k): k is string => Boolean(k),
  )

  return {
    long,
    shorts,
    laptopIndependent:
      keys.length === 0 || keys.every(isCloudRelativeObjectKey),
    providerLive: false,
  }
}
