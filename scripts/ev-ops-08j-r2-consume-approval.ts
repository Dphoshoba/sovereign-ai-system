/**
 * EV-OPS-08J-R2 durable approval consumption.
 * Creates one Git reference. Prints only the consumption verdict.
 * Does not read YouTube credentials and does not call Google or YouTube.
 * A missing token, failed request, or unconfirmed response fails closed.
 */

import {
  AUTH_VERIFY_CONSUMPTION_REF,
  consumeApprovalAtomically,
  createGitHubRefClient,
} from "../lib/youtube/cloud-auth"

async function main(): Promise<void> {
  const token = process.env.GITHUB_TOKEN || ""
  const repository = process.env.GITHUB_REPOSITORY || ""
  const sha = process.env.GITHUB_SHA || ""
  if (!token || !repository || !/^[0-9a-f]{40}$/.test(sha)) {
    process.stdout.write(
      `${JSON.stringify({
        status: "unavailable",
        ref: AUTH_VERIFY_CONSUMPTION_REF,
        credentialMappingAuthorised: false,
      })}\n`,
    )
    process.exitCode = 2
    return
  }

  const outcome = await consumeApprovalAtomically({
    sha,
    client: createGitHubRefClient({
      token,
      repository,
      apiBase: process.env.GITHUB_API_URL,
    }),
  })
  process.stdout.write(`${JSON.stringify(outcome)}\n`)
  if (!outcome.credentialMappingAuthorised) process.exitCode = 2
}

void main()
