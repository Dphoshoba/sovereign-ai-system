/**
 * EV-OPS-08J-R1 controlled authentication verification, retained under R2.
 * Mocked only. No live Google or YouTube calls. No secret values in output.
 */
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  AUTH_VERIFY_APPROVAL_NONCE,
  AUTH_VERIFY_APPROVAL_PHRASE,
  AUTH_VERIFY_AUTHORISED_BRANCH,
  evaluateVerificationGate,
  formatAuthVerificationReport,
  runYoutubeAuthVerification,
} from "../../lib/youtube/cloud-auth"

const repoRoot = path.resolve(__dirname, "../..")
const pinned = "aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa"

function authorisedGate(overrides: Record<string, string> = {}) {
  return evaluateVerificationGate({
    eventName: "workflow_dispatch",
    ref: `refs/heads/${AUTH_VERIFY_AUTHORISED_BRANCH}`,
    runAttempt: "1",
    directorApproval: AUTH_VERIFY_APPROVAL_PHRASE,
    reviewedRevision: pinned,
    approvalNonce: AUTH_VERIFY_APPROVAL_NONCE,
    pinnedRevision: pinned,
    workflowEnabled: "1",
    consumptionStatus: "consumed",
    ...overrides,
  })
}

describe("EV-OPS-08J-R1 controlled verification", () => {
  it("authorises only the reviewed branch, revision, approval, and confirmed consumption", () => {
    expect(authorisedGate()).toEqual({ authorised: true, reason: "authorised" })
    expect(authorisedGate({ workflowEnabled: "0" }).reason).toBe("workflow_disabled")
    expect(authorisedGate({ eventName: "schedule" }).reason).toBe("dispatch_required")
    expect(authorisedGate({ ref: "refs/heads/main" }).reason).toBe("unauthorised_branch")
    expect(authorisedGate({ runAttempt: "2" }).reason).toBe("rerun_refused")
    expect(authorisedGate({ reviewedRevision: "bbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbbb" }).reason).toBe(
      "revision_mismatch",
    )
    expect(authorisedGate({ directorApproval: "" }).reason).toBe("director_approval_missing")
    expect(authorisedGate({ approvalNonce: "used" }).reason).toBe("approval_nonce_mismatch")
    expect(authorisedGate({ consumptionStatus: "already_consumed" }).reason).toBe(
      "approval_already_consumed",
    )
  })

  it("records live scopes separately from stored token metadata and does not accept the channel", async () => {
    const result = await runYoutubeAuthVerification({
      env: {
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
      },
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({
          ok: true,
          scope:
            "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
        }),
        readOwnChannel: async () => ({
          ok: true,
          channel: {
            title: "The Automation Architect",
            id: "UCmbd1bGgHpnV7RNXd6qG5hg",
            customUrl: "@automationarchitectlab",
          },
        }),
      },
    })
    expect(result.storedScopeSource).toBe("token_metadata")
    expect(result.liveScopeSource).toBe("refresh_response")
    expect(result.liveScopeHasUpload).toBe(true)
    expect(result.intendedChannelAccepted).toBe(false)
    expect(result.channelLiveConfirmed).toBe(false)
    expect(result.observedChannel?.id).toBe("UCmbd1bGgHpnV7RNXd6qG5hg")
    const report = formatAuthVerificationReport(result)
    expect(report).not.toContain("test-client-secret-must-not-appear")
    expect(report).not.toContain("test-refresh-token-must-not-appear")

    const storedOnly = await runYoutubeAuthVerification({
      env: {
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
      },
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: true, scope: null }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(storedOnly.storedScopeHasUpload).toBe(true)
    expect(storedOnly.liveScopeSource).toBe("unconfirmed")
    expect(storedOnly.liveCredentialValidity).toBe("FAIL")
  })

  it("keeps the verification workflow disabled, pinned, and credential-isolated", () => {
    const verify = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-auth-verify.yml"),
      "utf8",
    )
    const provider = readFileSync(
      path.join(repoRoot, "lib/youtube/cloud-auth/live-google-provider.ts"),
      "utf8",
    )
    expect(verify).toContain("if: false")
    expect(verify).toContain("github.run_attempt == 1 && false")
    expect(verify).toContain("workflow_dispatch")
    expect(verify).not.toMatch(/^\s*schedule:/m)
    expect(verify).not.toContain("pull_request")
    expect(verify).toContain("cancel-in-progress: false")
    expect(verify).toContain("permissions:\n  contents: read")
    expect(verify).toContain("actions/checkout@11d5960a326750d5838078e36cf38b85af677262")
    expect(verify).toContain("actions/setup-node@49933ea5288caeca8642d1e84afbd3f7d6820020")
    expect(verify).not.toContain("actions/cache/restore@")
    expect(verify).not.toContain("actions/cache/save@")
    expect(verify).not.toContain("actions/checkout@v4")
    expect(verify).not.toContain("actions/setup-node@v4")
    expect(verify).toContain("persist-credentials: false")
    expect(verify).toMatch(/PINNED_EXECUTION_REVISION: "[0-9a-f]{40}"/)
    expect(verify).not.toContain("PIN_PENDING")
    expect(verify).toContain('EV_OPS_YOUTUBE_AUTH_VERIFY_WORKFLOW_ENABLED: "0"')
    expect(verify).toContain('EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "0"')
    const secretIndex = verify.indexOf("secrets.YOUTUBE_OAUTH_CLIENT_JSON")
    const consumeIndex = verify.indexOf("Consume approval durably before any credential mapping")
    const installIndex = verify.indexOf("npm ci")
    expect(installIndex).toBeGreaterThan(-1)
    expect(consumeIndex).toBeGreaterThan(installIndex)
    expect(secretIndex).toBeGreaterThan(consumeIndex)
    expect(verify).not.toContain("upload-artifact")
    expect(provider).toContain('part: ["id", "snippet"]')
    expect(provider).toContain("mine: true")
  })
})
