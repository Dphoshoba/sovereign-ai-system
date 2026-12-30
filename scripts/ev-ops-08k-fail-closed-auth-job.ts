/**
 * EV-OPS-08K fail-closed GitHub job conclusion for authentication verification.
 *
 * Reads one sanitised JSON report from stdin. Exits 2 when live credential
 * validity is FAIL, when a live call did not PASS, or when the report is
 * missing or malformed. Prints only a short verdict. Never prints secrets.
 */

import { sanitisedAuthReportRequiresFailure } from "../lib/youtube/cloud-auth"

async function readStdin(): Promise<string> {
  const chunks: Buffer[] = []
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk))
  }
  return Buffer.concat(chunks).toString("utf8")
}

async function main(): Promise<void> {
  const raw = (await readStdin()).trim()
  if (raw === "") {
    process.stdout.write(`${JSON.stringify({ verdict: "FAIL", reason: "report_absent" })}\n`)
    process.exitCode = 2
    return
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    process.stdout.write(`${JSON.stringify({ verdict: "FAIL", reason: "report_malformed" })}\n`)
    process.exitCode = 2
    return
  }
  if (sanitisedAuthReportRequiresFailure(parsed)) {
    process.stdout.write(
      `${JSON.stringify({ verdict: "FAIL", reason: "authentication_unsuccessful" })}\n`,
    )
    process.exitCode = 2
    return
  }
  process.stdout.write(`${JSON.stringify({ verdict: "PASS", reason: "authentication_not_failed" })}\n`)
}

void main()
