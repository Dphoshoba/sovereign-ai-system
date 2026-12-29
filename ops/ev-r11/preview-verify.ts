/** GitHub Actions entry point for connected Preview verification. No live upload. */

import { runPreviewVerification } from "../../lib/youtube/ev-r11/preview-verify"

async function main() {
  if (process.argv.length !== 2) throw new Error("usage")
  const report = await runPreviewVerification(process.env)
  console.log(JSON.stringify(report))
  if (!report.ok) process.exitCode = 1
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "preview_verify_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
