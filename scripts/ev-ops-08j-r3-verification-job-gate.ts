/**
 * EV-OPS-08J-R3 verification-job gate.
 * Runs before environment credential use. Prints only the admission verdict.
 * Does not read YouTube credentials and does not call Google or YouTube.
 */

import { evaluateVerificationJobAdmission } from "../lib/youtube/cloud-auth"

const refState = process.env.CONSUMPTION_REF_PRESENT
const result = evaluateVerificationJobAdmission({
  runAttempt: process.env.GITHUB_RUN_ATTEMPT,
  retainedConsumptionOutput: process.env.CONSUMPTION_OUTPUT,
  consumptionRefPresent:
    refState === "true" ? true : refState === "false" ? false : "unconfirmed",
  cancelledAfterConsumption: process.env.CANCELLED_AFTER_CONSUMPTION === "1",
})

process.stdout.write(`${JSON.stringify(result)}\n`)
if (!result.admitted) process.exitCode = 2
