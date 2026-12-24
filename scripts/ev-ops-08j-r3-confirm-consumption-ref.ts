/**
 * Read-only confirmation that the durable consumption ref exists.
 * Does not create the ref, read YouTube credentials, or call Google.
 */

import { AUTH_VERIFY_CONSUMPTION_REF, createGitHubRefClient } from "../lib/youtube/cloud-auth"

async function main(): Promise<void> {
  const token = process.env.GITHUB_TOKEN || ""
  const repository = process.env.GITHUB_REPOSITORY || ""
  if (!token || !repository) {
    process.stdout.write(`${JSON.stringify({ present: "unconfirmed" })}\n`)
    process.exitCode = 2
    return
  }
  try {
    const client = createGitHubRefClient({
      token,
      repository,
      apiBase: process.env.GITHUB_API_URL,
    })
    const confirmed = await client.getRef(AUTH_VERIFY_CONSUMPTION_REF)
    const present = confirmed.status === 200
    process.stdout.write(`${JSON.stringify({ present })}\n`)
    if (!present) process.exitCode = 2
  } catch {
    process.stdout.write(`${JSON.stringify({ present: "unconfirmed" })}\n`)
    process.exitCode = 2
  }
}

void main()
