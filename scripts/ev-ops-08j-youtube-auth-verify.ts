/**
 * EV-OPS-08J read-only YouTube authentication verification entrypoint.
 *
 * Default: offline inspection of environment JSON presence. No Google calls.
 * Live calls require a later Director GO and EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE=1.
 * This script refuses live calls unless that flag is set AND a provider is
 * wired. The committed script does not wire a live Google client, so even a
 * set flag cannot upload or publish from this file.
 *
 * Prints only the sanitised report. Never prints secret values.
 */

import {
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
  if (result.classes.includes("live_verification_not_authorised")) {
    process.exitCode = 2
  }
}

void main()
