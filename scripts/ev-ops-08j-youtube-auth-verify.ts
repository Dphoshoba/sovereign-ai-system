/**
 * EV-OPS-08J read-only YouTube authentication verification entrypoint.
 *
 * Default: offline inspection of environment JSON presence. No Google calls.
 * Live calls require a later Director GO, `--live`,
 * EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE=1, confirmed approval consumption, and
 * GITHUB_RUN_ATTEMPT=1. The disabled workflow sets the live flags to 0 and
 * does not pass `--live`. This script never uploads or publishes.
 *
 * Prints only the sanitised report. Never prints secret values.
 * Authentication FAIL exits 2 so a GitHub job cannot conclude success.
 */

import {
  authVerificationExitCode,
  createLiveGoogleAuthProvider,
  formatAuthVerificationReport,
  isAuthVerifyLiveAuthorised,
  runYoutubeAuthVerification,
} from "../lib/youtube/cloud-auth"

async function main(): Promise<void> {
  const requestLive = process.argv.includes("--live")
  const liveReady = requestLive && isAuthVerifyLiveAuthorised(process.env)
  const result = await runYoutubeAuthVerification({
    requestLive,
    env: process.env,
    provider: liveReady ? createLiveGoogleAuthProvider(process.env) : undefined,
  })
  process.stdout.write(`${formatAuthVerificationReport(result)}\n`)
  process.exitCode = authVerificationExitCode(result, requestLive)
}

void main()
