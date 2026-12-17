/**
 * Synthetic cloud publication lifecycle (EV-OPS-08B).
 *
 * Mocked Prepare → Audit → Approval → Staging → Schedule → Dispatch →
 * Publication → Reconciliation → Report A/B. Never calls live providers.
 * Flags remain caller-controlled; this module does not arm Production.
 */

import { sha256Bytes } from "../youtube/cloud-staging/sha256"
import type { MediaStagingStore } from "../youtube/cloud-staging/types"
import {
  claimNextYoutubeUploadJob,
  reconcileInterruptedYoutubeUpload,
  YOUTUBE_UPLOAD_LONG_JOB,
  YOUTUBE_UPLOAD_SHORTS_JOB,
  type YoutubeUploadJobKind,
} from "../youtube/cloud-jobs"
import type { YoutubeWorkerStore } from "../youtube/worker/media-worker"
import { toVideosInsertStatusWithPublishAt } from "../youtube/publish-at-strategy"
import { generateReportA, generateReportB } from "./reports"
import {
  buildScheduledPublishSummary,
  eightDestinationReportRows,
  type YoutubeKindOutcome,
} from "./scheduled-publish-summary"
import type { PublishDueArticlesResult } from "./publish-due-articles"
import { shouldBlockRetry } from "./channel-execution-guard"
import { assessYoutubeCredentialReadiness } from "../youtube/credential-readiness"

export const EIGHT_DESTINATION_IDS = [
  "website",
  "x",
  "newsletter",
  "linkedin",
  "threads",
  "facebook",
  "youtube-long",
  "youtube-shorts",
] as const

export type EightDestinationId = (typeof EIGHT_DESTINATION_IDS)[number]

export type SyntheticLifecyclePhase =
  | "prepare"
  | "audit"
  | "approval"
  | "staging"
  | "schedule"
  | "dispatch"
  | "publication"
  | "reconciliation"
  | "report_a"
  | "report_b"

export type SyntheticDestinationResult = {
  id: EightDestinationId
  outcome:
    | "SUCCESS"
    | "UNKNOWN"
    | "ambiguous"
    | "blocked"
    | "failed"
    | "missing_provider_receipt"
    | "skipped_already_published"
  detail: string
  receiptId?: string | null
}

export type SyntheticLifecycleInput = {
  articleId: string
  title: string
  slug: string
  contentFingerprint: string
  packageFingerprint: string
  scheduledForUtc: string
  adelaideWallClock: string
  applicationPinCommit: string
  applicationDeploymentId: string
  monitorCheckoutSha: string
  destinations: EightDestinationId[]
  closingInvitationPresent: boolean
  media: {
    longForm: Uint8Array
    shorts: Uint8Array
    thumbnail: Uint8Array
  }
  providerReceipts?: Partial<Record<EightDestinationId, string | null>>
  youtube?: {
    longOutcome?: SyntheticDestinationResult["outcome"]
    shortsOutcome?: SyntheticDestinationResult["outcome"]
    longVideoId?: string | null
    shortsVideoId?: string | null
  }
  now?: Date
}

export type SyntheticLifecycleResult = {
  phases: SyntheticLifecyclePhase[]
  destinations: SyntheticDestinationResult[]
  staging: {
    longForm: boolean
    shorts: boolean
    thumbnail: boolean
    objectKeys: string[]
  }
  youtubeClaims: {
    longJobId: string | null
    shortsJobId: string | null
    longOwnedBy: string | null
    shortsOwnedBy: string | null
  }
  publishAtDrafts: {
    longPrivacy: string | null
    longPublishAt: string | null
    shortsPrivacy: string | null
    shortsPublishAt: string | null
  }
  reportADecision: "PASS" | "HOLD"
  reportBDecision: "PASS" | "PARTIAL" | "HOLD"
  summaryDestinationCount: number
  blockedRetries: string[]
  /** True when every staging objectKey is cloud-relative (no drive letters / abs paths). */
  laptopIndependentPaths: boolean
}

/** Cloud-relative object keys only — never Windows or laptop absolute paths. */
export function cloudMediaObjectKey(
  articleId: string,
  kind: "long" | "shorts" | "thumb",
): string {
  return `youtube-masters/${articleId}/${kind}.bin`
}

export function isCloudRelativeObjectKey(objectKey: string): boolean {
  if (!objectKey) return false
  if (objectKey.includes("\\")) return false
  if (/^[A-Za-z]:/.test(objectKey)) return false
  if (objectKey.startsWith("/Users/") || objectKey.startsWith("/home/")) {
    return false
  }
  if (objectKey.startsWith("C:") || objectKey.startsWith("c:")) return false
  return !objectKey.startsWith("/")
}

/**
 * Mocked private+publishAt status payload (no filesystem, no live API).
 */
export function buildMockedPrivatePublishAtStatus(input: {
  scheduledFor: Date | string
  preferPrivatePublishAt: boolean
}): {
  privacyStatus: "private" | "unlisted" | "public"
  publishAt?: string
  selfDeclaredMadeForKids: false
} {
  if (!input.preferPrivatePublishAt) {
    return {
      privacyStatus: "private",
      selfDeclaredMadeForKids: false,
    }
  }
  return toVideosInsertStatusWithPublishAt({
    privacyStatus: "private",
    publishAt: new Date(input.scheduledFor).toISOString(),
  })
}

/**
 * Run a full mocked lifecycle for the authorised destination set.
 */
export async function runSyntheticCloudLifecycle(input: {
  fixture: SyntheticLifecycleInput
  staging: MediaStagingStore
  youtubeStore?: YoutubeWorkerStore
  workerId?: string
  preferPrivatePublishAt?: boolean
}): Promise<SyntheticLifecycleResult> {
  const f = input.fixture
  const now = f.now ?? new Date(f.scheduledForUtc)
  const phases: SyntheticLifecyclePhase[] = []
  const blockedRetries: string[] = []

  phases.push("prepare", "audit", "approval")

  const longSha = sha256Bytes(f.media.longForm)
  const shortsSha = sha256Bytes(f.media.shorts)
  const thumbSha = sha256Bytes(f.media.thumbnail)

  const stagedLong = await input.staging.stage({
    articleId: f.articleId,
    kind: "long-form",
    objectKey: cloudMediaObjectKey(f.articleId, "long"),
    bytes: f.media.longForm,
    expectedSha256: longSha,
  })
  const stagedShorts = await input.staging.stage({
    articleId: f.articleId,
    kind: "shorts",
    objectKey: cloudMediaObjectKey(f.articleId, "shorts"),
    bytes: f.media.shorts,
    expectedSha256: shortsSha,
  })
  const stagedThumb = await input.staging.stage({
    articleId: f.articleId,
    kind: "thumbnail",
    objectKey: cloudMediaObjectKey(f.articleId, "thumb"),
    bytes: f.media.thumbnail,
    expectedSha256: thumbSha,
  })
  phases.push("staging")

  const objectKeys = [
    stagedLong.ok ? stagedLong.object.objectKey : "",
    stagedShorts.ok ? stagedShorts.object.objectKey : "",
    stagedThumb.ok ? stagedThumb.object.objectKey : "",
  ].filter(Boolean)

  const stagingOk = {
    longForm: stagedLong.ok,
    shorts: stagedShorts.ok,
    thumbnail: stagedThumb.ok,
    objectKeys,
  }
  phases.push("schedule", "dispatch")

  // Explicit empty secrets — mocked lifecycle never reads live credentials.
  const credentials = assessYoutubeCredentialReadiness({
    cloudSecrets: {
      clientIdPresent: false,
      clientSecretPresent: false,
      refreshTokenPresent: false,
    },
  })

  let longJobId: string | null = null
  let shortsJobId: string | null = null
  let longOwnedBy: string | null = null
  let shortsOwnedBy: string | null = null
  let longPrivacy: string | null = null
  let longPublishAt: string | null = null
  let shortsPrivacy: string | null = null
  let shortsPublishAt: string | null = null

  const wantsLong = f.destinations.includes("youtube-long")
  const wantsShorts = f.destinations.includes("youtube-shorts")
  const workerId = input.workerId ?? "synthetic-worker-1"

  if (input.preferPrivatePublishAt) {
    const longStatus = buildMockedPrivatePublishAtStatus({
      scheduledFor: f.scheduledForUtc,
      preferPrivatePublishAt: true,
    })
    longPrivacy = longStatus.privacyStatus
    longPublishAt = longStatus.publishAt ?? null
    const shortsStatus = buildMockedPrivatePublishAtStatus({
      scheduledFor: f.scheduledForUtc,
      preferPrivatePublishAt: true,
    })
    shortsPrivacy = shortsStatus.privacyStatus
    shortsPublishAt = shortsStatus.publishAt ?? null
  }

  if (input.youtubeStore && (wantsLong || wantsShorts)) {
    if (wantsLong) {
      const claimed = await claimNextYoutubeUploadJob({
        store: input.youtubeStore,
        workerId,
        kind: YOUTUBE_UPLOAD_LONG_JOB,
        expectedArticleId: f.articleId,
        expectedPackageFingerprint: f.packageFingerprint,
        now,
      })
      longJobId = claimed?.id ?? null
      longOwnedBy = claimed?.claimedBy ?? null
    }
    if (wantsShorts) {
      const claimed = await claimNextYoutubeUploadJob({
        store: input.youtubeStore,
        workerId: `${workerId}-shorts`,
        kind: YOUTUBE_UPLOAD_SHORTS_JOB,
        expectedArticleId: f.articleId,
        expectedPackageFingerprint: f.packageFingerprint,
        now,
      })
      shortsJobId = claimed?.id ?? null
      shortsOwnedBy = claimed?.claimedBy ?? null
    }
  }

  phases.push("publication")

  const destinations: SyntheticDestinationResult[] = f.destinations.map(
    (id) => {
      if (id === "youtube-long") {
        const outcome =
          f.youtube?.longOutcome ?? (credentials.pass ? "SUCCESS" : "UNKNOWN")
        return {
          id,
          outcome,
          detail:
            outcome === "UNKNOWN"
              ? "YouTube Long remains UNKNOWN without live provider evidence."
              : "Synthetic Long outcome.",
          receiptId: f.youtube?.longVideoId ?? f.providerReceipts?.[id] ?? null,
        }
      }
      if (id === "youtube-shorts") {
        const outcome =
          f.youtube?.shortsOutcome ??
          (credentials.pass ? "SUCCESS" : "UNKNOWN")
        return {
          id,
          outcome,
          detail:
            outcome === "UNKNOWN"
              ? "YouTube Shorts remains UNKNOWN without live provider evidence."
              : "Synthetic Shorts outcome.",
          receiptId:
            f.youtube?.shortsVideoId ?? f.providerReceipts?.[id] ?? null,
        }
      }
      const receipt = f.providerReceipts?.[id]
      if (receipt === null) {
        return {
          id,
          outcome: "missing_provider_receipt",
          detail: "Provider accepted shape without receipt id.",
          receiptId: null,
        }
      }
      if (typeof receipt === "string" && receipt.length > 0) {
        return {
          id,
          outcome: "SUCCESS",
          detail: "Synthetic provider receipt recorded.",
          receiptId: receipt,
        }
      }
      return {
        id,
        outcome: "SUCCESS",
        detail: "Synthetic independent destination success.",
        receiptId: `synthetic-${id}-${f.articleId}`,
      }
    },
  )

  phases.push("reconciliation")
  for (const dest of destinations) {
    if (dest.outcome === "ambiguous") {
      const block = shouldBlockRetry({
        priorOutcome: {
          v: 1,
          channel: dest.id,
          articleId: f.articleId,
          payloadId: f.packageFingerprint,
          claimId: `${dest.id}:${f.articleId}`,
          status: "ambiguous",
          recordedAt: now.toISOString(),
        },
      })
      if (block.block) blockedRetries.push(dest.id)
    }
  }

  if (input.youtubeStore && longJobId) {
    const decision = reconcileInterruptedYoutubeUpload({
      kind: YOUTUBE_UPLOAD_LONG_JOB as YoutubeUploadJobKind,
      post: {
        youtubeVideoId: f.youtube?.longVideoId ?? null,
        shortsVideoId: null,
      },
      attempt: f.youtube?.longVideoId
        ? {
            jobId: longJobId,
            kind: YOUTUBE_UPLOAD_LONG_JOB,
            articleId: f.articleId,
            providerVideoId: f.youtube.longVideoId,
            submittedToProvider: true,
            interrupted: true,
            recordedAt: now.toISOString(),
          }
        : {
            jobId: longJobId,
            kind: YOUTUBE_UPLOAD_LONG_JOB,
            articleId: f.articleId,
            providerVideoId: null,
            submittedToProvider: true,
            interrupted: true,
            timedOut: true,
            recordedAt: now.toISOString(),
          },
    })
    if (decision.action === "blocked" || decision.action === "mark_ambiguous") {
      blockedRetries.push("youtube-long")
    }
  }

  const mapYt = (
    d: SyntheticDestinationResult,
    kind: "long-form" | "shorts",
  ): YoutubeKindOutcome => ({
    articleId: f.articleId,
    kind,
    outcome:
      d.outcome === "SUCCESS" ||
      d.outcome === "UNKNOWN" ||
      d.outcome === "ambiguous" ||
      d.outcome === "blocked" ||
      d.outcome === "failed" ||
      d.outcome === "missing_provider_receipt" ||
      d.outcome === "skipped_already_published"
        ? d.outcome
        : "UNKNOWN",
    videoId: d.receiptId,
    detail: d.detail,
  })

  const youtubeLongOutcomes = destinations
    .filter((d) => d.id === "youtube-long")
    .map((d) => mapYt(d, "long-form"))
  const youtubeShortsOutcomes = destinations
    .filter((d) => d.id === "youtube-shorts")
    .map((d) => mapYt(d, "shorts"))

  const websiteSuccess = destinations.some(
    (d) => d.id === "website" && d.outcome === "SUCCESS",
  )
  const publishDueLike: PublishDueArticlesResult = {
    ok: true,
    invocationId: `synthetic-${f.articleId}`,
    source: "synthetic-cloud-lifecycle",
    startedAt: now.toISOString(),
    finishedAt: now.toISOString(),
    eligible: 1,
    published: websiteSuccess ? 1 : 0,
    skipped: 0,
    failed: 0,
    publishedIds: websiteSuccess ? [f.articleId] : [],
    skippedItems: [],
    failedItems: [],
    xOutcomes: destinations
      .filter((d) => d.id === "x")
      .map((d) => ({ id: f.articleId, outcome: d.outcome, detail: d.detail })),
    linkedinOutcomes: destinations
      .filter((d) => d.id === "linkedin")
      .map((d) => ({ id: f.articleId, outcome: d.outcome, detail: d.detail })),
    newsletterOutcomes: destinations
      .filter((d) => d.id === "newsletter")
      .map((d) => ({ id: f.articleId, outcome: d.outcome, detail: d.detail })),
    threadsOutcomes: destinations
      .filter((d) => d.id === "threads")
      .map((d) => ({ id: f.articleId, outcome: d.outcome, detail: d.detail })),
    facebookOutcomes: destinations
      .filter((d) => d.id === "facebook")
      .map((d) => ({ id: f.articleId, outcome: d.outcome, detail: d.detail })),
  }

  const summary = buildScheduledPublishSummary({
    result: publishDueLike,
    youtubeLongOutcomes,
    youtubeShortsOutcomes,
  })
  const rows = eightDestinationReportRows(summary, f.articleId)
  phases.push("report_a", "report_b")

  const reportA = generateReportA({
    fixture: {
      articleId: f.articleId,
      title: f.title,
      slug: f.slug,
      scheduledForUtc: f.scheduledForUtc,
      adelaideWallClock: f.adelaideWallClock,
      contentFingerprint: f.contentFingerprint,
      packageFingerprint: f.packageFingerprint,
      destinations: [...f.destinations],
      applicationPinCommit: f.applicationPinCommit,
      applicationDeploymentId: f.applicationDeploymentId,
      stagingVerify: {
        longForm: stagingOk.longForm,
        shorts: stagingOk.shorts,
        thumbnail: stagingOk.thumbnail,
      },
      l2Documented: true,
    },
    generatedAt: now.toISOString(),
  })

  const reportB = generateReportB({
    fixture: {
      articleId: f.articleId,
      title: f.title,
      slug: f.slug,
      canonicalUrl: `https://www.echoesandvisions.com/blog/${f.slug}`,
      publishedAt: f.scheduledForUtc,
      contentFingerprint: f.contentFingerprint,
      packageFingerprint: f.packageFingerprint,
      expectedContentFingerprint: f.contentFingerprint,
      expectedPackageFingerprint: f.packageFingerprint,
      closingInvitationPresent: f.closingInvitationPresent,
      websiteHttpStatus: websiteSuccess ? 200 : 404,
      applicationPinCommit: f.applicationPinCommit,
      applicationDeploymentId: f.applicationDeploymentId,
      monitorCheckoutSha: f.monitorCheckoutSha,
      summary,
    },
    generatedAt: now.toISOString(),
  })

  return {
    phases,
    destinations,
    staging: stagingOk,
    youtubeClaims: {
      longJobId,
      shortsJobId,
      longOwnedBy,
      shortsOwnedBy,
    },
    publishAtDrafts: {
      longPrivacy,
      longPublishAt,
      shortsPrivacy,
      shortsPublishAt,
    },
    reportADecision: reportA.decision,
    reportBDecision: reportB.decision,
    summaryDestinationCount: rows.length,
    blockedRetries,
    laptopIndependentPaths: objectKeys.every(isCloudRelativeObjectKey),
  }
}
