/**
 * Sender for the private fixture transfer. Run it from a cloud agent that can
 * read the Project store, before or soon after the Director starts staging.
 * Usage: tsx ops/ev-r11/send-fixture.ts <fixture-file|parts-directory>
 */

import { execFileSync } from "node:child_process"
import { mkdtemp, readFile, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import path from "node:path"
import { git, loadFixture, publishReply, R11_TRANSFER_ARTIFACT, R11_TRANSFER_REPLY_BRANCH, REPLY_REF, sealTransfer, transferStore, type TransferRequest } from "../../lib/youtube/ev-r11/fixture-transfer"
import { R11_GITHUB_REPOSITORY } from "../../lib/youtube/ev-r11/github-environment"
import { R11_STAGING_BRANCH, R11_STAGING_WORKFLOW } from "../../lib/youtube/ev-r11/preview-staging"

type Run = { id: number; path: string; head_branch: string; event: string; status: string; conclusion: string | null; run_attempt: number; head_repository?: { full_name?: string } }

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms))
const log = (event: string, extra: object = {}) => console.log(JSON.stringify({ event, ...extra }))
function gh(args: string[]): string {
  try {
    return execFileSync("gh", args, { encoding: "utf8", timeout: 120_000, stdio: ["ignore", "pipe", "ignore"] })
  } catch {
    throw new Error("github_unavailable")
  }
}
const api = (route: string) => JSON.parse(gh(["api", `repos/${R11_GITHUB_REPOSITORY}/${route}`]))

export async function sendFixture(source: string, target = { workflow: R11_STAGING_WORKFLOW, branch: R11_STAGING_BRANCH, event: "workflow_dispatch" }) {
  const store = transferStore(process.env, fetch)
  const plain = await loadFixture(source)
  const matches = (r: Run) => r.path.split("@")[0] === target.workflow && r.head_branch === target.branch && r.event === target.event && r.run_attempt === 1 && r.head_repository?.full_name === R11_GITHUB_REPOSITORY
  const deadline = Date.now() + 60 * 60_000
  let run: Run | undefined
  log("waiting_for_run")
  for (;;) {
    if (Date.now() > deadline) throw new Error("no_transfer_request")
    try {
      if (!run) {
        const runs: Run[] = api(`actions/runs?branch=${encodeURIComponent(target.branch)}&event=${target.event}&per_page=10`).workflow_runs
        run = runs.find((r) => matches(r) && r.status !== "completed")
        if (run) log("run_found", { runId: run.id })
      }
      if (run) {
        run = api(`actions/runs/${run.id}`) as Run
        if (run.status === "completed") return log("run_finished_without_transfer", { runId: run.id, conclusion: run.conclusion })
        const artifacts: { name: string; expired: boolean }[] = api(`actions/runs/${run.id}/artifacts`).artifacts
        if (artifacts.some((a) => a.name === R11_TRANSFER_ARTIFACT && !a.expired)) break
      }
    } catch {
      // Transient API failures are retried until the deadline.
    }
    await sleep(10_000)
  }
  const runId = String(run.id)
  const dir = await mkdtemp(path.join(tmpdir(), "ev-r11-send-"))
  try {
    gh(["run", "download", runId, "-R", R11_GITHUB_REPOSITORY, "-n", R11_TRANSFER_ARTIFACT, "-D", dir])
    const request = JSON.parse(await readFile(path.join(dir, "request.json"), "utf8")) as TransferRequest
    if (request.runId !== runId) throw new Error("transfer_reply_mismatch")
    const sealed = sealTransfer(request, plain)
    try {
      const link = await store.put(runId, sealed.ciphertext)
      publishReply(process.cwd(), sealed.reply(link))
      log("delivered", { runId, ciphertextBytes: sealed.ciphertext.byteLength })
      const until = Date.now() + 45 * 60_000
      while (Date.now() < until) {
        await sleep(15_000)
        let now: Run
        try {
          now = api(`actions/runs/${runId}`)
        } catch {
          continue
        }
        if (now.status === "completed") return log("run_finished", { runId: now.id, conclusion: now.conclusion })
      }
      throw new Error("run_still_active")
    } finally {
      await store.remove(runId)
      if (git(process.cwd(), ["ls-remote", "origin", REPLY_REF]).trim()) git(process.cwd(), ["push", "--quiet", "origin", "--delete", R11_TRANSFER_REPLY_BRANCH])
      log("transfer_cleaned_up")
    }
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}

export function hold(error: unknown) {
  const message = error instanceof Error && /^[a-z0-9_]{1,64}$/.test(error.message) ? error.message : "send_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
}

if (process.argv[1]?.endsWith("send-fixture.ts")) {
  if (process.argv.length !== 3) hold(new Error("usage"))
  else sendFixture(process.argv[2]).catch(hold)
}
