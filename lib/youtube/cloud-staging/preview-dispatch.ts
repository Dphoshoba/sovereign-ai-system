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
import { toVideosInsertStatusWithPublishAt } from "../publish-at-strategy"
import { cloudMediaObjectKey, isCloudRelativeObjectKey } from "./object-keys"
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
    | "not_started"
  videoId: string | null
}

export type DirectorAlert = {
  code: "late_job_kept_private"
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
  sha256: string | null
  byteLength: number | null
  schedule: ScheduleRecord
  publication: PublicationRecord
  duplicateSkipped: boolean
  directorAlert: DirectorAlert | null
  providerCalled: boolean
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

  // Mark scheduled ONLY after provider returns approved time.
  const schedule: ScheduleRecord =
    inserted.schedulingAccepted && inserted.approvedPublishAt
      ? {
          status: "scheduled",
          approvedPublishAt: inserted.approvedPublishAt,
          requestedPublishAt,
        }
      : {
          status: "not_scheduled",
          approvedPublishAt: null,
          requestedPublishAt,
        }

  // Publication confirmation is separate from schedule acceptance.
  const publication: PublicationRecord = {
    status: inserted.schedulingAccepted
      ? "scheduled_pending_public"
      : "private_only",
    videoId: inserted.videoId,
  }

  const directorAlert: DirectorAlert | null = late
    ? {
        code: "late_job_kept_private",
        kind: input.kind,
        message: `Late cloud job for ${input.kind} after bound ${bound.toISOString()}: video remains private; schedule not marked; Director alert.`,
        boundScheduledFor: bound.toISOString(),
        observedAt: input.now.toISOString(),
      }
    : null

  return {
    kind: input.kind,
    objectKey,
    cloudRelative: true,
    laptopPathRejected: false,
    staged: true,
    sha256: staged.sha256,
    byteLength: staged.byteLength,
    schedule,
    publication,
    duplicateSkipped: false,
    directorAlert,
    providerCalled: true,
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
