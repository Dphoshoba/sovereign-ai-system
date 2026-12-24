/**
 * EV-OPS-08J-R1 gate. Prints only the authorisation verdict.
 * Does not read credentials and does not call Google or YouTube.
 */

import { evaluateVerificationGate } from "../lib/youtube/cloud-auth"

const result = evaluateVerificationGate({
  eventName: process.env.GITHUB_EVENT_NAME || "",
  ref: process.env.GITHUB_REF || "",
  runAttempt: process.env.GITHUB_RUN_ATTEMPT || "",
  directorApproval: process.env.INPUT_DIRECTOR_APPROVAL || "",
  reviewedRevision: process.env.INPUT_REVIEWED_REVISION || "",
  approvalNonce: process.env.INPUT_APPROVAL_NONCE || "",
  pinnedRevision: process.env.PINNED_EXECUTION_REVISION || "",
  workflowEnabled: process.env.EV_OPS_YOUTUBE_AUTH_VERIFY_WORKFLOW_ENABLED || "0",
  consumptionStatus: (process.env.CONSUMPTION_STATUS || "not_attempted") as
    | "consumed"
    | "already_consumed"
    | "unavailable"
    | "ambiguous"
    | "not_attempted",
})

process.stdout.write(`${JSON.stringify(result)}\n`)
if (!result.authorised) process.exitCode = 2
