/**
 * GitHub Actions entry point for isolated Preview staging.
 * Usage: tsx ops/ev-r11/preview-staging.ts <preflight|prepare|stage>
 */

import { prepareReceiver, readReply, receiveTransfer } from "../../lib/youtube/ev-r11/fixture-transfer"
import { githubGet } from "../../lib/youtube/ev-r11/github-environment"
import { checkStagingGate, R11_TRANSFER_WAIT_MS, runStaging, stagingPreflight } from "../../lib/youtube/ev-r11/preview-staging"

async function main() {
  const env = process.env
  const step = process.argv[2]
  if (process.argv.length !== 3 || !["preflight", "prepare", "stage"].includes(step)) throw new Error("usage")
  const gate = checkStagingGate(env, Date.now())
  if (gate) throw new Error(gate)
  const request: typeof fetch = (input, init) => fetch(input, init)
  const github = githubGet(request, env.EV_R11_GITHUB_TOKEN)
  const root = env.RUNNER_TEMP ?? ""
  const runId = env.GITHUB_RUN_ID ?? ""
  if (step === "preflight") {
    await stagingPreflight(env, github, Date.now())
    console.log(JSON.stringify({ preflight: "environment_protected" }))
  } else if (step === "prepare") {
    await prepareReceiver(root, runId)
    console.log(JSON.stringify({ transfer: "request_prepared" }))
  } else {
    const result = await runStaging(env, {
      request, github, tempRoot: root, now: Date.now, sleep: (ms) => new Promise((r) => setTimeout(r, ms)),
      diagnose: (diagnostic) => console.error(JSON.stringify({ diagnostic })),
      receive: () => {
        console.log(JSON.stringify({ transfer: "waiting_for_sender" }))
        return receiveTransfer({ root, runId, waitMs: R11_TRANSFER_WAIT_MS, poll: () => readReply(process.cwd(), runId), request })
      },
    })
    console.log(JSON.stringify(result))
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "staging_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
