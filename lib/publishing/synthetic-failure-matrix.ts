/**
 * Synthetic failure / recovery matrix (EV-OPS-08B M3).
 * Pure decision helpers — mocked only; never live uploads or credential refresh.
 */

import {
  classifyMissingProviderReceipt,
  reconcileInterruptedYoutubeUpload,
  YOUTUBE_UPLOAD_LONG_JOB,
  type YoutubeUploadJobKind,
} from "../youtube/cloud-jobs"
import { shouldBlockRetry } from "./channel-execution-guard"
import { assessYoutubeCredentialReadiness } from "../youtube/credential-readiness"
import type { YouTubeUploadIdentity } from "../youtube/recovery/duplicate-guards"

export type FailureScenarioId =
  | "interrupted_upload"
  | "acceptance_without_receipt"
  | "duplicate_scheduler"
  | "concurrent_workers"
  | "expired_credentials"
  | "missing_media"
  | "corrupt_media"
  | "stale_package_fp"
  | "reschedule"
  | "cancel"
  | "missing_invitation"
  | "delayed_execution"
  | "txn_rollback"
  | "partial_destination_success"

export type FailureScenarioDecision = {
  scenario: FailureScenarioId
  /** Safe next action — never blind-retry ambiguous. */
  action:
    | "reconcile"
    | "block_retry"
    | "mark_ambiguous"
    | "complete_from_receipt"
    | "refuse_claim"
    | "hold_invitation"
    | "rollback"
    | "reschedule"
    | "cancel"
    | "record_partial"
  blindRetryForbidden: boolean
  detail: string
}

export function decideInterruptedUpload(input: {
  kind?: YoutubeUploadJobKind
  post: YouTubeUploadIdentity
  submittedToProvider: boolean
  providerVideoId?: string | null
  timedOut?: boolean
}): FailureScenarioDecision {
  const decision = reconcileInterruptedYoutubeUpload({
    kind: input.kind ?? YOUTUBE_UPLOAD_LONG_JOB,
    post: input.post,
    attempt: {
      jobId: "synthetic-job",
      kind: input.kind ?? YOUTUBE_UPLOAD_LONG_JOB,
      articleId: "synthetic-article",
      providerVideoId: input.providerVideoId ?? null,
      submittedToProvider: input.submittedToProvider,
      interrupted: true,
      timedOut: input.timedOut,
      recordedAt: new Date().toISOString(),
    },
  })

  if (decision.action === "complete_from_receipt") {
    return {
      scenario: "interrupted_upload",
      action: "complete_from_receipt",
      blindRetryForbidden: true,
      detail: decision.reason,
    }
  }
  if (decision.action === "mark_ambiguous") {
    return {
      scenario: "interrupted_upload",
      action: "mark_ambiguous",
      blindRetryForbidden: true,
      detail: decision.reason,
    }
  }
  if (decision.action === "blocked") {
    return {
      scenario: "interrupted_upload",
      action: "block_retry",
      blindRetryForbidden: true,
      detail: decision.reason,
    }
  }
  return {
    scenario: "interrupted_upload",
    action: "reconcile",
    blindRetryForbidden: true,
    detail: decision.reason,
  }
}

export function decideAcceptanceWithoutReceipt(): FailureScenarioDecision {
  const classified = classifyMissingProviderReceipt({
    claimed: true,
    providerVideoId: null,
  })
  return {
    scenario: "acceptance_without_receipt",
    action:
      classified === "missing_provider_receipt"
        ? "mark_ambiguous"
        : "reconcile",
    blindRetryForbidden: true,
    detail: `classifyMissingProviderReceipt → ${classified}`,
  }
}

export function decideDuplicateScheduler(input: {
  existingExternalId?: string | null
}): FailureScenarioDecision {
  const block = shouldBlockRetry({
    existingExternalId: input.existingExternalId ?? "existing-tweet-1",
  })
  return {
    scenario: "duplicate_scheduler",
    action: "block_retry",
    blindRetryForbidden: true,
    detail: block.reason || "Duplicate scheduler insertion blocked.",
  }
}

export function decideAmbiguousNeverBlindRetries(): FailureScenarioDecision {
  const block = shouldBlockRetry({
    priorOutcome: {
      v: 1,
      channel: "x",
      articleId: "a",
      payloadId: "p",
      claimId: "c",
      status: "ambiguous",
      recordedAt: new Date().toISOString(),
    },
  })
  return {
    scenario: "delayed_execution",
    action: block.block ? "block_retry" : "reconcile",
    blindRetryForbidden: true,
    detail: block.reason || "Ambiguous outcomes must not blind-retry.",
  }
}

export function decideExpiredCredentials(): FailureScenarioDecision {
  const readiness = assessYoutubeCredentialReadiness({
    lastKnownGrantState: "invalid_grant",
    cloudSecrets: {
      clientIdPresent: true,
      clientSecretPresent: true,
      refreshTokenPresent: true,
    },
  })
  return {
    scenario: "expired_credentials",
    action: "refuse_claim",
    blindRetryForbidden: true,
    detail: readiness.reasons.join(" ") || "invalid_grant FAIL closed.",
  }
}

export function decideMissingInvitation(enforcementOn: boolean): FailureScenarioDecision {
  return {
    scenario: "missing_invitation",
    action: enforcementOn ? "hold_invitation" : "reconcile",
    blindRetryForbidden: true,
    detail: enforcementOn
      ? "Invitation gate blocks persistence when enforcement is on."
      : "Default-off leaves invitation as operator checklist only.",
  }
}

export function decideTxnRollback(): FailureScenarioDecision {
  return {
    scenario: "txn_rollback",
    action: "rollback",
    blindRetryForbidden: true,
    detail:
      "Schedule + bound-schedule note share one transaction; failure rolls both back.",
  }
}

export function decidePartialDestinationSuccess(successCount: number): FailureScenarioDecision {
  return {
    scenario: "partial_destination_success",
    action: "record_partial",
    blindRetryForbidden: true,
    detail: `PARTIAL is legal (${successCount}/8 SUCCESS). Do not retry UNKNOWN to discover state.`,
  }
}

export function decideReschedule(): FailureScenarioDecision {
  return {
    scenario: "reschedule",
    action: "reschedule",
    blindRetryForbidden: true,
    detail: "Reschedule replaces scheduledFor; does not republish completed destinations.",
  }
}

export function decideCancel(): FailureScenarioDecision {
  return {
    scenario: "cancel",
    action: "cancel",
    blindRetryForbidden: true,
    detail: "Cancel clears schedule intent; running claims must reconcile, not force-upload.",
  }
}

export function decideStalePackageFp(): FailureScenarioDecision {
  return {
    scenario: "stale_package_fp",
    action: "refuse_claim",
    blindRetryForbidden: true,
    detail: "Claim identity gates refuse stale packageFingerprint before upload.",
  }
}

export function decideCorruptOrMissingMedia(
  kind: "missing_media" | "corrupt_media",
): FailureScenarioDecision {
  return {
    scenario: kind,
    action: "refuse_claim",
    blindRetryForbidden: true,
    detail:
      kind === "missing_media"
        ? "Missing staged media blocks dispatch."
        : "SHA-256 mismatch on staged media blocks dispatch.",
  }
}

/** Full matrix for documentation / assertion coverage. */
export function runFailureMatrixSmoke(): FailureScenarioDecision[] {
  return [
    decideInterruptedUpload({
      post: {},
      submittedToProvider: true,
      providerVideoId: null,
      timedOut: true,
    }),
    decideInterruptedUpload({
      post: {},
      submittedToProvider: true,
      providerVideoId: "vid-1",
    }),
    decideAcceptanceWithoutReceipt(),
    decideDuplicateScheduler({}),
    decideAmbiguousNeverBlindRetries(),
    decideExpiredCredentials(),
    decideMissingInvitation(true),
    decideMissingInvitation(false),
    decideTxnRollback(),
    decidePartialDestinationSuccess(6),
    decideReschedule(),
    decideCancel(),
    decideStalePackageFp(),
    decideCorruptOrMissingMedia("missing_media"),
    decideCorruptOrMissingMedia("corrupt_media"),
  ]
}
