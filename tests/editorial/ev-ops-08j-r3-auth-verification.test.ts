/**
 * EV-OPS-08J-R3 verification-job rerun refusal.
 * Mocked only. No live Google or YouTube calls. No secret values in output.
 */
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  AUTH_VERIFY_APPROVAL_NONCE,
  AUTH_VERIFY_APPROVAL_PHRASE,
  AUTH_VERIFY_AUTHORISED_BRANCH,
  consumeApprovalAtomically,
  evaluateVerificationGate,
  evaluateVerificationJobAdmission,
  runYoutubeAuthVerification,
  type GitRefClient,
} from "../../lib/youtube/cloud-auth"

const repoRoot = path.resolve(__dirname, "../..")
const pinned = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"
const sha = "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb"

function countingProvider() {
  const calls = { refresh: 0, channel: 0 }
  return {
    calls,
    provider: {
      refreshAccessToken: async () => {
        calls.refresh += 1
        return {
          ok: true,
          scope:
            "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
        }
      },
      readOwnChannel: async () => {
        calls.channel += 1
        return {
          ok: true,
          channel: {
            title: "The Automation Architect",
            id: "UCmbd1bGgHpnV7RNXd6qG5hg",
            customUrl: "@automationarchitectlab",
          },
        }
      },
    },
  }
}

function liveEnv(overrides: Record<string, string | undefined> = {}) {
  return {
    YOUTUBE_OAUTH_CLIENT_JSON: JSON.stringify({
      installed: {
        client_id: "test-client-id",
        client_secret: "test-client-secret-must-not-appear",
        redirect_uris: ["http://localhost"],
      },
    }),
    YOUTUBE_TOKEN_JSON: JSON.stringify({
      refresh_token: "test-refresh-token-must-not-appear",
      scope:
        "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
    }),
    EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "1",
    EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED: "1",
    GITHUB_RUN_ATTEMPT: "1",
    ...overrides,
  }
}

async function expectNoProviderCalls(
  env: Record<string, string | undefined>,
): Promise<void> {
  const counted = countingProvider()
  const result = await runYoutubeAuthVerification({
    env,
    requestLive: true,
    provider: counted.provider,
  })
  expect(result.liveCalled).toBe(false)
  expect(result.classes).toContain("live_verification_not_authorised")
  expect(counted.calls).toEqual({ refresh: 0, channel: 0 })
}

function admitted(overrides: Record<string, unknown> = {}) {
  return evaluateVerificationJobAdmission({
    runAttempt: "1",
    retainedConsumptionOutput: "consumed",
    consumptionRefPresent: true,
    ...overrides,
  })
}

describe("EV-OPS-08J-R3 verification-job rerun refusal", () => {
  it("refuses an individual verification-job rerun that retains successful consumption output", async () => {
    const admission = admitted({ runAttempt: "2" })
    expect(admission.admitted).toBe(false)
    expect(admission.environmentAccessAuthorised).toBe(false)
    expect(admission.credentialMappingAuthorised).toBe(false)
    expect(admission.providerCallsAuthorised).toBe(false)
    expect(admission.reason).toBe("rerun_refused")
    await expectNoProviderCalls(liveEnv({ GITHUB_RUN_ATTEMPT: "2" }))
  })

  it("refuses a failed-job rerun and a full workflow rerun", async () => {
    expect(admitted({ runAttempt: "2" }).reason).toBe("rerun_refused")
    expect(
      evaluateVerificationGate({
        eventName: "workflow_dispatch",
        ref: `refs/heads/${AUTH_VERIFY_AUTHORISED_BRANCH}`,
        runAttempt: "2",
        directorApproval: AUTH_VERIFY_APPROVAL_PHRASE,
        reviewedRevision: pinned,
        approvalNonce: AUTH_VERIFY_APPROVAL_NONCE,
        pinnedRevision: pinned,
        workflowEnabled: "1",
        consumptionStatus: "consumed",
      }).reason,
    ).toBe("rerun_refused")
    await expectNoProviderCalls(liveEnv({ GITHUB_RUN_ATTEMPT: "2" }))
  })

  it("refuses replay after cancellation once consumption has succeeded", async () => {
    const admission = admitted({ cancelledAfterConsumption: true })
    expect(admission.reason).toBe("cancelled_after_consumption")
    expect(admission.providerCallsAuthorised).toBe(false)
    await expectNoProviderCalls(liveEnv({ GITHUB_RUN_ATTEMPT: "2" }))
  })

  it("refuses missing or malformed run-attempt evidence", async () => {
    expect(admitted({ runAttempt: undefined }).reason).toBe("run_attempt_missing")
    expect(admitted({ runAttempt: "" }).reason).toBe("run_attempt_missing")
    expect(admitted({ runAttempt: "01" }).reason).toBe("run_attempt_malformed")
    expect(admitted({ runAttempt: "1 " }).reason).toBe("run_attempt_malformed")
    expect(admitted({ runAttempt: "first" }).reason).toBe("run_attempt_malformed")
    await expectNoProviderCalls(liveEnv({ GITHUB_RUN_ATTEMPT: undefined }))
    await expectNoProviderCalls(liveEnv({ GITHUB_RUN_ATTEMPT: "01" }))
  })

  it("refuses a duplicate dispatch after durable consumption and makes zero provider calls", async () => {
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
        return {
          status: 201,
          bodyText: JSON.stringify({ ref, object: { sha: createdSha } }),
        }
      },
      async getRef(ref) {
        return {
          status: present ? 200 : 404,
          bodyText: JSON.stringify({ ref, object: { sha } }),
        }
      },
    }
    const first = await consumeApprovalAtomically({ client, sha })
    const duplicate = await consumeApprovalAtomically({ client, sha })
    expect(first.status).toBe("consumed")
    expect(duplicate.status).toBe("already_consumed")
    expect(duplicate.credentialMappingAuthorised).toBe(false)
    expect(
      admitted({
        retainedConsumptionOutput: "consumed",
        consumptionRefPresent: true,
        runAttempt: "1",
      }).admitted,
    ).toBe(true)
    expect(
      evaluateVerificationGate({
        eventName: "workflow_dispatch",
        ref: `refs/heads/${AUTH_VERIFY_AUTHORISED_BRANCH}`,
        runAttempt: "1",
        directorApproval: AUTH_VERIFY_APPROVAL_PHRASE,
        reviewedRevision: pinned,
        approvalNonce: AUTH_VERIFY_APPROVAL_NONCE,
        pinnedRevision: pinned,
        workflowEnabled: "1",
        consumptionStatus: "already_consumed",
      }).reason,
    ).toBe("approval_already_consumed")
    await expectNoProviderCalls(
      liveEnv({ EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED: "0" }),
    )
  })

  it("keeps the verification job independently gated before credential mapping", () => {
    const verify = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-auth-verify.yml"),
      "utf8",
    )
    const jobIndex = verify.indexOf("youtube-auth-verify:")
    const attemptIndex = verify.indexOf(
      "Refuse verification job unless this is the first run attempt",
    )
    const secretIndex = verify.indexOf("secrets.YOUTUBE_OAUTH_CLIENT_JSON")
    expect(verify).toContain("github.run_attempt == 1 && false")
    expect(verify).toContain("environment: ev-ops-youtube-preview")
    expect(attemptIndex).toBeGreaterThan(jobIndex)
    expect(secretIndex).toBeGreaterThan(attemptIndex)
    expect(verify).toContain("scripts/ev-ops-08j-r3-verification-job-gate.ts")
    expect(verify).toContain("scripts/ev-ops-08j-r3-confirm-consumption-ref.ts")
    expect(verify.indexOf("Confirm durable consumption ref without creating it")).toBeLessThan(
      secretIndex,
    )
  })
})
