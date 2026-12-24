/**
 * Unarmed GitHub Actions / local YouTube executor (EV-OPS-08G).
 *
 * Discovers due work, claims jobs, verifies media, and reconciles receipts
 * with mocked providers only. Live workflows stay disabled and unarmed.
 * The Director laptop is not the execution host.
 */

import { fromAdelaideWallClock } from "../../publishing/adelaide-time"
import { classifyUnattendedSchedule } from "../../publishing/unattended-schedule"
import { verifyBoundMediaIntegrity } from "../../publishing/bound-media-integrity"
import {
  classifyMissingProviderReceipt,
  reconcileInterruptedYoutubeUpload,
  tryClaimSpecificYoutubeJob,
  type YoutubeUploadJobKind,
} from "../cloud-jobs"
import { isCloudRelativeObjectKey } from "../cloud-staging/object-keys"
import type { MediaStagingStore } from "../cloud-staging/types"
import type { YoutubeWorkerStore } from "../worker/media-worker"

export const YOUTUBE_EXECUTOR_ARMED_ENV = "EV_OPS_YOUTUBE_EXECUTOR_ARMED"

export function isYoutubeExecutorArmed(
  env: NodeJS.ProcessEnv = process.env,
): boolean {
  return env[YOUTUBE_EXECUTOR_ARMED_ENV] === "1"
}

export type ExecutorDueWorkItem = {
  jobId: string
  kind: YoutubeUploadJobKind
  articleId: string
  packageFingerprint: string
  scheduledFor: string
  publishedAt?: string | null
  objectKey: string
  approvedSha256: string
  existingVideoId?: string | null
}

export type ExecutorIncident = {
  code: string
  articleId: string
  jobId: string
  detail: string
  laptopIndependent: true
}

export type ExecutorDestinationResult = {
  jobId: string
  kind: YoutubeUploadJobKind
  outcome: "SUCCESS" | "PENDING" | "FAILED" | "BLOCKED" | "UNAVAILABLE" | "UNKNOWN"
  simulated: true
  liveSuccess: false
  receiptId: string | null
  detail: string
}

export type UnarmedExecutorResult = {
  armed: false
  liveUpload: false
  laptopIndependent: true
  refusedLive: boolean
  due: ExecutorDueWorkItem[]
  results: ExecutorDestinationResult[]
  incidents: ExecutorIncident[]
}

export function reconcileAdelaideApprovedInstant(input: {
  adelaideWallClock: string
  approvedUtc: string
}): { ok: true; utc: string } | { ok: false; reason: string } {
  const converted = fromAdelaideWallClock(input.adelaideWallClock)
  if (!converted.ok) return { ok: false, reason: converted.error }
  if (converted.date.toISOString() !== input.approvedUtc) {
    return { ok: false, reason: "adelaide_utc_mismatch" }
  }
  return { ok: true, utc: converted.date.toISOString() }
}

export function discoverDueExecutorWork(input: {
  items: ExecutorDueWorkItem[]
  now: Date
}): ExecutorDueWorkItem[] {
  return input.items.filter((item) => {
    const classified = classifyUnattendedSchedule({
      now: input.now,
      scheduledFor: item.scheduledFor,
      publishedAt: item.publishedAt,
    })
    return classified.ok && classified.mayExecute
  })
}

export async function runUnarmedYoutubeExecutor(input: {
  items: ExecutorDueWorkItem[]
  now: Date
  workerId: string
  jobStore: YoutubeWorkerStore
  staging: MediaStagingStore
  adelaideWallClockByJobId?: Record<string, string>
  interruptedJobIds?: string[]
  mockProviderVideoIdByJobId?: Record<string, string | null>
  requestLiveUpload?: boolean
  env?: NodeJS.ProcessEnv
}): Promise<UnarmedExecutorResult> {
  const env = input.env ?? process.env
  const incidents: ExecutorIncident[] = []
  const results: ExecutorDestinationResult[] = []
  const refusedLive = input.requestLiveUpload === true || isYoutubeExecutorArmed(env)

  if (refusedLive) {
    incidents.push({
      code: "live_executor_unarmed",
      articleId: "n/a",
      jobId: "n/a",
      detail: "Live YouTube executor remains disabled and unarmed.",
      laptopIndependent: true,
    })
  }

  const due = discoverDueExecutorWork({ items: input.items, now: input.now })

  for (const item of due) {
    if (item.existingVideoId) {
      results.push({
        jobId: item.jobId,
        kind: item.kind,
        outcome: "BLOCKED",
        simulated: true,
        liveSuccess: false,
        receiptId: item.existingVideoId,
        detail: "Existing provider id blocks duplicate publication.",
      })
      continue
    }

    if (!isCloudRelativeObjectKey(item.objectKey)) {
      incidents.push({
        code: "laptop_path_rejected",
        articleId: item.articleId,
        jobId: item.jobId,
        detail: "Executor accepts cloud-relative object keys only.",
        laptopIndependent: true,
      })
      results.push({
        jobId: item.jobId,
        kind: item.kind,
        outcome: "BLOCKED",
        simulated: true,
        liveSuccess: false,
        receiptId: null,
        detail: "Laptop path rejected.",
      })
      continue
    }

    const wall = input.adelaideWallClockByJobId?.[item.jobId]
    if (wall) {
      const reconciled = reconcileAdelaideApprovedInstant({
        adelaideWallClock: wall,
        approvedUtc: item.scheduledFor,
      })
      if (!reconciled.ok) {
        incidents.push({
          code: "adelaide_schedule_mismatch",
          articleId: item.articleId,
          jobId: item.jobId,
          detail: reconciled.reason,
          laptopIndependent: true,
        })
        results.push({
          jobId: item.jobId,
          kind: item.kind,
          outcome: "BLOCKED",
          simulated: true,
          liveSuccess: false,
          receiptId: null,
          detail: reconciled.reason,
        })
        continue
      }
    }

    const claim = await tryClaimSpecificYoutubeJob({
      store: input.jobStore,
      jobId: item.jobId,
      kind: item.kind,
      workerId: input.workerId,
      expectedArticleId: item.articleId,
      expectedPackageFingerprint: item.packageFingerprint,
      now: input.now,
    })
    if (!claim.claimed) {
      incidents.push({
        code: "claim_refused",
        articleId: item.articleId,
        jobId: item.jobId,
        detail: claim.reason,
        laptopIndependent: true,
      })
      results.push({
        jobId: item.jobId,
        kind: item.kind,
        outcome: "BLOCKED",
        simulated: true,
        liveSuccess: false,
        receiptId: null,
        detail: claim.reason,
      })
      continue
    }

    const bytes = await input.staging.readBytes(item.objectKey)
    const integrity = verifyBoundMediaIntegrity({
      independentlyApprovedSha256: item.approvedSha256,
      bytes,
    })
    if (!integrity.ok) {
      incidents.push({
        code: "media_integrity_failed",
        articleId: item.articleId,
        jobId: item.jobId,
        detail: integrity.reason,
        laptopIndependent: true,
      })
      results.push({
        jobId: item.jobId,
        kind: item.kind,
        outcome: integrity.reason === "missing_media" ? "UNAVAILABLE" : "FAILED",
        simulated: true,
        liveSuccess: false,
        receiptId: null,
        detail: integrity.reason,
      })
      continue
    }

    if (input.interruptedJobIds?.includes(item.jobId)) {
      const receipt = input.mockProviderVideoIdByJobId?.[item.jobId] ?? null
      const decision = reconcileInterruptedYoutubeUpload({
        kind: item.kind,
        post: {},
        attempt: {
          jobId: item.jobId,
          kind: item.kind,
          articleId: item.articleId,
          providerVideoId: receipt,
          submittedToProvider: true,
          interrupted: true,
          recordedAt: input.now.toISOString(),
        },
      })
      if (decision.action === "complete_from_receipt") {
        results.push({
          jobId: item.jobId,
          kind: item.kind,
          outcome: "SUCCESS",
          simulated: true,
          liveSuccess: false,
          receiptId: decision.videoId,
          detail: "Simulated recovery from existing receipt. Not live success.",
        })
        continue
      }
      incidents.push({
        code: "interrupted_ambiguous",
        articleId: item.articleId,
        jobId: item.jobId,
        detail: decision.reason,
        laptopIndependent: true,
      })
      results.push({
        jobId: item.jobId,
        kind: item.kind,
        outcome: "BLOCKED",
        simulated: true,
        liveSuccess: false,
        receiptId: null,
        detail: decision.reason,
      })
      continue
    }

    const mockReceipt = input.mockProviderVideoIdByJobId?.[item.jobId]
    if (!mockReceipt) {
      const missing = classifyMissingProviderReceipt({
        claimed: true,
        providerVideoId: mockReceipt,
      })
      incidents.push({
        code: "missing_provider_receipt",
        articleId: item.articleId,
        jobId: item.jobId,
        detail: missing,
        laptopIndependent: true,
      })
      results.push({
        jobId: item.jobId,
        kind: item.kind,
        outcome: "UNKNOWN",
        simulated: true,
        liveSuccess: false,
        receiptId: null,
        detail: missing,
      })
      continue
    }

    results.push({
      jobId: item.jobId,
      kind: item.kind,
      outcome: "SUCCESS",
      simulated: true,
      liveSuccess: false,
      receiptId: mockReceipt,
      detail: "Mocked provider receipt only. Not live success.",
    })
  }

  return {
    armed: false,
    liveUpload: false,
    laptopIndependent: true,
    refusedLive,
    due,
    results,
    incidents,
  }
}
