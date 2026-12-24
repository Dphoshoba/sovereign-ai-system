/**
 * Independent admission for the credential-bearing verification job (EV-OPS-08J-R3).
 * A retained consumption output is not enough. The job must see first-attempt
 * evidence and a confirmed durable consumption ref before environment access
 * or credential mapping. This module does not read YouTube credentials and
 * does not call Google or YouTube.
 */

import { classifyRunAttempt } from "./run-attempt"

export type VerificationJobAdmissionInput = {
  runAttempt: string | undefined | null
  retainedConsumptionOutput: string | undefined | null
  consumptionRefPresent: boolean | "unconfirmed"
  cancelledAfterConsumption?: boolean
}

export type VerificationJobAdmissionResult = {
  admitted: boolean
  environmentAccessAuthorised: boolean
  credentialMappingAuthorised: boolean
  providerCallsAuthorised: boolean
  reason: string
}

function refused(reason: string): VerificationJobAdmissionResult {
  return {
    admitted: false,
    environmentAccessAuthorised: false,
    credentialMappingAuthorised: false,
    providerCallsAuthorised: false,
    reason,
  }
}

export function evaluateVerificationJobAdmission(
  input: VerificationJobAdmissionInput,
): VerificationJobAdmissionResult {
  const attempt = classifyRunAttempt(input.runAttempt)
  if (attempt === "missing") return refused("run_attempt_missing")
  if (attempt === "malformed") return refused("run_attempt_malformed")
  if (attempt !== "first") return refused("rerun_refused")
  if (input.cancelledAfterConsumption) return refused("cancelled_after_consumption")
  if (input.retainedConsumptionOutput !== "consumed") {
    return refused("consumption_output_unconfirmed")
  }
  if (input.consumptionRefPresent !== true) {
    return refused("consumption_ref_unconfirmed")
  }
  return {
    admitted: true,
    environmentAccessAuthorised: true,
    credentialMappingAuthorised: true,
    providerCallsAuthorised: true,
    reason: "admitted",
  }
}
