/**
 * Interrupted upload reconciliation (EV-OPS-08A).
 *
 * GitHub Actions / cloud executors prepare, dispatch, and reconcile — they are
 * not the sole time-critical trigger. After a delayed or missed run, re-entry
 * must honour claims, duplicate guards, and ambiguous outcomes without a second
 * live insert.
 */

import {
  shouldBlockRetry,
  type ChannelExecutionClaim,
  type ChannelExecutionOutcome,
} from "../../publishing/channel-execution-guard"
import {
  guardLongFormReupload,
  guardShortsReupload,
  type YouTubeUploadIdentity,
} from "../recovery/duplicate-guards"
import {
  channelIdForUploadJob,
  type YoutubeUploadJobKind,
} from "./kinds"
import {
  isYoutubeUploadRetired,
  YOUTUBE_RETIRED_ERROR,
} from "../retirement"

export type UploadAttemptReceipt = {
  jobId: string
  kind: YoutubeUploadJobKind
  articleId: string
  /** Provider video id when accepted; null when missing. */
  providerVideoId?: string | null
  /** True when bytes were submitted to the provider before interrupt. */
  submittedToProvider: boolean
  interrupted: boolean
  timedOut?: boolean
  recordedAt: string
}

export type ReconcileDecision =
  | {
      action: "complete_from_receipt"
      reason: string
      videoId: string
    }
  | {
      action: "mark_ambiguous"
      reason: string
    }
  | {
      action: "skip_already_published"
      reason: string
      existingId: string
    }
  | {
      action: "retry_safe"
      reason: string
    }
  | {
      action: "blocked"
      reason: string
      code: string
    }

/**
 * Decide how to resume after a delayed/missed/interrupted cloud execution.
 * Never invents a live upload; never refreshes credentials.
 */
export function reconcileInterruptedYoutubeUpload(input: {
  kind: YoutubeUploadJobKind
  post: YouTubeUploadIdentity
  attempt: UploadAttemptReceipt | null
  priorOutcome?: ChannelExecutionOutcome | null
  openClaim?: ChannelExecutionClaim | null
}): ReconcileDecision {
  const channel = channelIdForUploadJob(input.kind)
  if (isYoutubeUploadRetired(input.post.uploadStatus)) {
    return {
      action: "blocked",
      reason: YOUTUBE_RETIRED_ERROR,
      code: "retired",
    }
  }
  const dup =
    input.kind === "youtube-upload-long"
      ? guardLongFormReupload(input.post)
      : guardShortsReupload(input.post)

  if (dup.duplicate) {
    return {
      action: "skip_already_published",
      reason: dup.reason,
      existingId: dup.existingId,
    }
  }

  const block = shouldBlockRetry({
    existingExternalId:
      input.kind === "youtube-upload-long"
        ? input.post.youtubeVideoId
        : input.post.shortsVideoId,
    priorOutcome: input.priorOutcome,
    openClaim: input.openClaim,
  })
  if (block.block) {
    return {
      action: "blocked",
      reason: block.reason || "Retry blocked.",
      code: block.code || "blocked",
    }
  }

  if (!input.attempt) {
    return {
      action: "retry_safe",
      reason: `No prior attempt receipt for ${channel}; safe to start when due and staged.`,
    }
  }

  if (input.attempt.providerVideoId?.trim()) {
    return {
      action: "complete_from_receipt",
      reason: "Provider video id present after interrupt; record without re-insert.",
      videoId: input.attempt.providerVideoId.trim(),
    }
  }

  if (input.attempt.submittedToProvider || input.attempt.interrupted || input.attempt.timedOut) {
    return {
      action: "mark_ambiguous",
      reason:
        "Upload was interrupted or timed out after provider submit without a video id; reconcile before any retry.",
    }
  }

  return {
    action: "retry_safe",
    reason: "Prior attempt did not reach the provider; safe to retry once due.",
  }
}

/**
 * Missing provider receipt after a claimed run → ambiguous / blocked, not SUCCESS.
 */
export function classifyMissingProviderReceipt(input: {
  claimed: boolean
  providerVideoId?: string | null
}): "missing_provider_receipt" | "provider_accepted" | "not_started" {
  if (input.providerVideoId?.trim()) return "provider_accepted"
  if (input.claimed) return "missing_provider_receipt"
  return "not_started"
}
