/** GitHub Actions entry point for the EV-R11 YouTube executor. */

import { readdir, rm } from "node:fs/promises"
import path from "node:path"
import { runLiveExecutor } from "../../lib/youtube/ev-r11/host"

async function sweep(root: string | undefined) {
  if (!root) return
  for (const name of await readdir(root).catch(() => [] as string[])) {
    if (name.startsWith("ev-r11-")) await rm(path.join(root, name), { recursive: true, force: true })
  }
}

async function main() {
  const environment = process.argv[2]
  if (process.argv.length !== 3 || (environment !== "preview" && environment !== "production")) {
    throw new Error("usage")
  }
  try {
    const report = await runLiveExecutor(process.env, environment)
    console.log(JSON.stringify({ runId: report.runId, ok: report.ok, results: report.results }))
    if (!report.ok) process.exitCode = 1
  } finally {
    await sweep(process.env.RUNNER_TEMP)
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z_]{1,64}$/.test(error.message) ? error.message : "executor_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
