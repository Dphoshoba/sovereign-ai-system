/**
 * First-attempt restriction for EV-OPS-08J-R3.
 * Only the exact evidence value "1" is accepted.
 * Missing, blank, padded, or non-decimal values fail closed.
 */

export const AUTH_VERIFY_RUN_ATTEMPT_ENV = "GITHUB_RUN_ATTEMPT"

export function isFirstWorkflowAttempt(runAttempt: string | undefined | null): boolean {
  return runAttempt === "1"
}

export function classifyRunAttempt(
  runAttempt: string | undefined | null,
): "first" | "rerun" | "missing" | "malformed" {
  if (runAttempt === undefined || runAttempt === null || runAttempt === "") return "missing"
  if (runAttempt === "1") return "first"
  if (/^[1-9][0-9]*$/.test(runAttempt)) return "rerun"
  return "malformed"
}
