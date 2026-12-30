/** GitHub Actions entry point for connected Preview verification. No live upload. */

import { livePreviewDeps, runPreviewVerification } from "../../lib/youtube/ev-r11/preview-verify"

async function main() {
  if (process.argv.length !== 2) throw new Error("usage")
  const report = await runPreviewVerification(process.env, livePreviewDeps(process.env))
  for (const check of report.checks) console.log(JSON.stringify(check))
  console.log(JSON.stringify({ environment: report.environment, runId: report.runId, ok: report.ok }))
  process.exitCode = report.ok ? 0 : 1
  // A timed-out provider must not keep the process alive.
  setTimeout(() => process.exit(), 2000).unref()
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "preview_verify_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
