/**
 * EV-OPS-08K / 08K-R1 local read-only OAuth client identity comparison.
 *
 * Usage:
 *   npx tsx scripts/ev-ops-08k-client-identity-compare.ts --client PATH --token PATH
 *
 * Prints MATCH, MISMATCH, or UNVERIFIED and sanitised identity fields only.
 * A paired MATCH requires positive client/token pairing evidence.
 * Does not print credentials, tokens, client secrets, or full client IDs.
 * Does not call Google or YouTube.
 * Does not use default credential paths.
 */

import { readFileSync } from "node:fs"
import {
  clientIdentityExitCode,
  compareLocalClientIdentity,
  formatClientIdentityComparison,
} from "../lib/youtube/cloud-auth/client-identity-comparison"

function argValue(argv: string[], name: string): string | null {
  const index = argv.indexOf(name)
  if (index < 0) return null
  const value = argv[index + 1]
  if (!value || value.startsWith("--")) return null
  return value
}

function readOptionalFile(filePath: string | null): string | null {
  if (!filePath) return null
  try {
    return readFileSync(filePath, "utf8")
  } catch {
    return ""
  }
}

function main(): void {
  const argv = process.argv.slice(2)
  const clientPath = argValue(argv, "--client")
  const tokenPath = argValue(argv, "--token")
  if (!clientPath) {
    const comparison = compareLocalClientIdentity({})
    process.stdout.write(`${formatClientIdentityComparison(comparison)}\n`)
    process.exitCode = clientIdentityExitCode(comparison)
    return
  }

  const comparison = compareLocalClientIdentity({
    clientJson: readOptionalFile(clientPath),
    tokenJson: tokenPath ? readOptionalFile(tokenPath) : null,
  })
  process.stdout.write(`${formatClientIdentityComparison(comparison)}\n`)
  process.exitCode = clientIdentityExitCode(comparison)
}

main()
