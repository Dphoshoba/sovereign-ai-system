/**
 * EV-OPS-08J-R2 durable approval consumption and ignore-script validation.
 * Mocked only. No live Google, YouTube, or GitHub writes. No secret values.
 */
import { execFileSync } from "node:child_process"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  AUTH_VERIFY_APPROVAL_NONCE,
  AUTH_VERIFY_APPROVAL_PHRASE,
  AUTH_VERIFY_AUTHORISED_BRANCH,
  AUTH_VERIFY_CONSUMPTION_REF,
  consumeApprovalAtomically,
  credentialMappingAuthorised,
  evaluateVerificationGate,
  evaluateVerificationPreconditions,
  type GitRefClient,
} from "../../lib/youtube/cloud-auth"

const repoRoot = path.resolve(__dirname, "../..")
const pinned = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
const sha = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

function memoryClient(options?: {
  create?: { status: number; bodyText: string } | Error
  get?: { status: number; bodyText: string } | Error
  existing?: boolean
}): GitRefClient & { creates: number } {
  const state = { creates: 0, present: Boolean(options?.existing) }
  return {
    get creates() {
      return state.creates
    },
    async createRef({ ref, sha: createdSha }) {
      state.creates += 1
      if (options?.create instanceof Error) throw options.create
      if (options?.create) return options.create
      if (state.present) {
        return {
          status: 422,
          bodyText: JSON.stringify({ message: "Reference already exists" }),
        }
      }
      state.present = true
      return {
        status: 201,
        bodyText: JSON.stringify({ ref, object: { sha: createdSha } }),
      }
    },
    async getRef(ref) {
      if (options?.get instanceof Error) throw options.get
      if (options?.get) return options.get
      if (!state.present) return { status: 404, bodyText: "{}" }
      return {
        status: 200,
        bodyText: JSON.stringify({ ref, object: { sha } }),
      }
    },
  }
}

function identity() {
  return {
    eventName: "workflow_dispatch",
    ref: `refs/heads/${AUTH_VERIFY_AUTHORISED_BRANCH}`,
    runAttempt: "1",
    directorApproval: AUTH_VERIFY_APPROVAL_PHRASE,
    reviewedRevision: pinned,
    approvalNonce: AUTH_VERIFY_APPROVAL_NONCE,
    pinnedRevision: pinned,
    workflowEnabled: "1",
  }
}

describe("EV-OPS-08J-R2 durable approval consumption", () => {
  it("authorises credential mapping only after a confirmed first creation", async () => {
    const client = memoryClient()
    const first = await consumeApprovalAtomically({ client, sha })
    expect(first).toEqual({
      status: "consumed",
      ref: AUTH_VERIFY_CONSUMPTION_REF,
      credentialMappingAuthorised: true,
    })
    const second = await consumeApprovalAtomically({ client, sha })
    expect(second.status).toBe("already_consumed")
    expect(second.credentialMappingAuthorised).toBe(false)
    expect(credentialMappingAuthorised("already_consumed")).toBe(false)
  })

  it("fails closed when consumption is unavailable, ambiguous, or interrupted", async () => {
    const unavailable = await consumeApprovalAtomically({
      client: memoryClient({ create: new Error("network") }),
      sha,
    })
    expect(unavailable.status).toBe("unavailable")
    expect(unavailable.credentialMappingAuthorised).toBe(false)

    const server = await consumeApprovalAtomically({
      client: memoryClient({ create: { status: 503, bodyText: "no" } }),
      sha,
    })
    expect(server.status).toBe("unavailable")
    expect(server.credentialMappingAuthorised).toBe(false)

    const malformed = await consumeApprovalAtomically({
      client: memoryClient({ create: { status: 201, bodyText: "{" } }),
      sha,
    })
    expect(malformed.status).toBe("ambiguous")
    expect(malformed.credentialMappingAuthorised).toBe(false)

    const unconfirmed = await consumeApprovalAtomically({
      client: memoryClient({ get: { status: 500, bodyText: "no" } }),
      sha,
    })
    expect(unconfirmed.status).toBe("ambiguous")
    expect(unconfirmed.credentialMappingAuthorised).toBe(false)

    const interruptedConfirm = await consumeApprovalAtomically({
      client: memoryClient({ get: new Error("aborted") }),
      sha,
    })
    expect(interruptedConfirm.status).toBe("ambiguous")
    expect(interruptedConfirm.credentialMappingAuthorised).toBe(false)
  })

  it("lets only one concurrent consumer win and refuses every later reuse", async () => {
    let present = false
    const client: GitRefClient = {
      async createRef({ ref, sha: createdSha }) {
        if (present) {
          return {
            status: 422,
            bodyText: JSON.stringify({ message: "Reference already exists" }),
          }
        }
        present = true
        await new Promise((resolve) => setTimeout(resolve, 20))
        return {
          status: 201,
          bodyText: JSON.stringify({ ref, object: { sha: createdSha } }),
        }
      },
      async getRef(ref) {
        return {
          status: 200,
          bodyText: JSON.stringify({ ref, object: { sha } }),
        }
      },
    }
    const [left, right] = await Promise.all([
      consumeApprovalAtomically({ client, sha }),
      consumeApprovalAtomically({ client, sha }),
    ])
    const statuses = [left.status, right.status].sort()
    expect(statuses).toEqual(["already_consumed", "consumed"])
    expect([left, right].filter((item) => item.credentialMappingAuthorised)).toHaveLength(1)

    const rerun = evaluateVerificationGate({
      ...identity(),
      runAttempt: "2",
      consumptionStatus: "consumed",
    })
    expect(rerun.reason).toBe("rerun_refused")

    const reused = evaluateVerificationGate({
      ...identity(),
      consumptionStatus: "already_consumed",
    })
    expect(reused).toEqual({ authorised: false, reason: "approval_already_consumed" })
    expect(
      evaluateVerificationGate({ ...identity(), consumptionStatus: "unavailable" }).reason,
    ).toBe("approval_consumption_unavailable")
    expect(
      evaluateVerificationGate({ ...identity(), consumptionStatus: "ambiguous" }).reason,
    ).toBe("approval_consumption_ambiguous")
    expect(
      evaluateVerificationPreconditions({ ...identity(), workflowEnabled: "1" }),
    ).toEqual({ authorised: true, reason: "authorised" })
  })

  it("keeps a second attempt disabled after consumption without a cleanup commit", () => {
    const verify = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-auth-verify.yml"),
      "utf8",
    )
    expect(verify).toContain("if: false")
    expect(verify).toContain("github.run_attempt == 1 && false")
    expect(verify).toContain("needs: consume-approval")
    expect(verify).toContain("The consumption ref is not restored by a later cleanup commit.")
    expect(verify).not.toContain("actions/cache/")
    expect(verify).toContain("contents: write")
    expect(verify).toContain('EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED: "0"')
    expect(verify.indexOf("secrets.YOUTUBE_TOKEN_JSON")).toBeGreaterThan(
      verify.indexOf("Consume approval durably before any credential mapping"),
    )

    const afterFirstAttempt = evaluateVerificationGate({
      ...identity(),
      workflowEnabled: "1",
      consumptionStatus: "already_consumed",
    })
    expect(afterFirstAttempt.authorised).toBe(false)
    expect(afterFirstAttempt.reason).toBe("approval_already_consumed")
  })

  it("validates the proposed main ignore change without applying it", () => {
    const stdout = execFileSync(
      "node",
      ["scripts/ev-ops-08j-r2-validate-main-ignore.mjs"],
      { cwd: repoRoot, encoding: "utf8" },
    )
    const report = JSON.parse(stdout) as {
      verdict: string
      appliedToMain: boolean
      mainRevision: string
      failures: string[]
    }
    expect(report.appliedToMain).toBe(false)
    expect(report.mainRevision).toBe("91f98df3850d7c87d8a3f2aa7e3e15045c3ec390")
    expect(report.failures).toEqual([])
    expect(report.verdict).toBe("PASS")
  }, 60_000)
})
