/**
 * EV-OPS-08J-R2 gate. Prints only the authorisation verdict.
 * Does not read YouTube credentials and does not call Google or YouTube.
 *
 * MODE=preconditions checks dispatch identity before consumption.
 * MODE=consumed requires a confirmed durable consumption result.
 */

import {
  evaluateVerificationGate,
  evaluateVerificationPreconditions,
  type ApprovalConsumptionStatus,
} from "../lib/youtube/cloud-auth"

const consumptionStatus = (process.env.CONSUMPTION_STATUS ||
  "not_attempted") as ApprovalConsumptionStatus

const identity = {
  eventName: process.env.GITHUB_EVENT_NAME || "",
  ref: process.env.GITHUB_REF || "",
  runAttempt: process.env.GITHUB_RUN_ATTEMPT || "",
  directorApproval: process.env.INPUT_DIRECTOR_APPROVAL || "",
  reviewedRevision: process.env.INPUT_REVIEWED_REVISION || "",
  approvalNonce: process.env.INPUT_APPROVAL_NONCE || "",
  pinnedRevision: process.env.PINNED_EXECUTION_REVISION || "",
  workflowEnabled: process.env.EV_OPS_YOUTUBE_AUTH_VERIFY_WORKFLOW_ENABLED || "0",
}

const result =
  process.env.GATE_MODE === "preconditions"
    ? evaluateVerificationPreconditions(identity)
    : evaluateVerificationGate({ ...identity, consumptionStatus })

process.stdout.write(`${JSON.stringify(result)}\n`)
if (!result.authorised) process.exitCode = 2
