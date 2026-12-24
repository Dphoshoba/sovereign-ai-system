/**
 * Single-use gate for read-only YouTube authentication verification (EV-OPS-08J-R2).
 * Does not read credentials and does not call Google or YouTube.
 * Cache state is ignored. Only a confirmed durable consumption can authorise.
 */

import {
  credentialMappingAuthorised,
  type ApprovalConsumptionStatus,
} from "./approval-consumption"
import { classifyRunAttempt } from "./run-attempt"

export const AUTH_VERIFY_AUTHORISED_BRANCH = "cursor/ev-ops-08e-r5-config-ad0f"
export const AUTH_VERIFY_APPROVAL_PHRASE = "EV-OPS-08J-R3-LIVE-AUTH-VERIFY"
export const AUTH_VERIFY_APPROVAL_NONCE = "08j-r3-single-use-1"
export const AUTH_VERIFY_WORKFLOW_ENABLED_ENV = "EV_OPS_YOUTUBE_AUTH_VERIFY_WORKFLOW_ENABLED"

export type VerificationGateInput = {
  eventName: string
  ref: string
  runAttempt: string
  directorApproval: string
  reviewedRevision: string
  approvalNonce: string
  pinnedRevision: string
  workflowEnabled: string
  consumptionStatus: ApprovalConsumptionStatus
}

export type VerificationGateResult =
  | { authorised: true; reason: "authorised" }
  | { authorised: false; reason: string }

const SHA = /^[0-9a-f]{40}$/

export function evaluateVerificationPreconditions(
  input: Omit<VerificationGateInput, "consumptionStatus">,
): VerificationGateResult {
  if (input.workflowEnabled !== "1") {
    return { authorised: false, reason: "workflow_disabled" }
  }
  if (input.eventName !== "workflow_dispatch") {
    return { authorised: false, reason: "dispatch_required" }
  }
  if (input.ref !== `refs/heads/${AUTH_VERIFY_AUTHORISED_BRANCH}`) {
    return { authorised: false, reason: "unauthorised_branch" }
  }
  const attempt = classifyRunAttempt(input.runAttempt)
  if (attempt === "missing") {
    return { authorised: false, reason: "run_attempt_missing" }
  }
  if (attempt === "malformed") {
    return { authorised: false, reason: "run_attempt_malformed" }
  }
  if (attempt !== "first") {
    return { authorised: false, reason: "rerun_refused" }
  }
  if (!SHA.test(input.pinnedRevision) || input.reviewedRevision !== input.pinnedRevision) {
    return { authorised: false, reason: "revision_mismatch" }
  }
  if (input.directorApproval !== AUTH_VERIFY_APPROVAL_PHRASE) {
    return { authorised: false, reason: "director_approval_missing" }
  }
  if (input.approvalNonce !== AUTH_VERIFY_APPROVAL_NONCE) {
    return { authorised: false, reason: "approval_nonce_mismatch" }
  }
  return { authorised: true, reason: "authorised" }
}

export function evaluateVerificationGate(input: VerificationGateInput): VerificationGateResult {
  const preconditions = evaluateVerificationPreconditions(input)
  if (!preconditions.authorised) return preconditions
  if (input.consumptionStatus === "already_consumed") {
    return { authorised: false, reason: "approval_already_consumed" }
  }
  if (input.consumptionStatus === "unavailable") {
    return { authorised: false, reason: "approval_consumption_unavailable" }
  }
  if (input.consumptionStatus === "ambiguous" || input.consumptionStatus === "not_attempted") {
    return { authorised: false, reason: "approval_consumption_ambiguous" }
  }
  if (!credentialMappingAuthorised(input.consumptionStatus)) {
    return { authorised: false, reason: "approval_consumption_ambiguous" }
  }
  return { authorised: true, reason: "authorised" }
}
