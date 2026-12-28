/**
 * EV-OPS-08J authentication verification.
 * Mocked only. No live Google or YouTube calls. No secret values in output.
 */
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  formatAuthVerificationReport,
  inspectEnvOAuthJson,
  runYoutubeAuthVerification,
  serialiseInspectionForLogs,
} from "../../lib/youtube/cloud-auth"
import { isYoutubeExecutorArmed } from "../../lib/youtube/cloud-executor"

const repoRoot = path.resolve(__dirname, "../..")
const clientSecretMarker = "test-client-secret-must-not-appear"
const refreshMarker = "test-refresh-token-must-not-appear"
const accessMarker = "test-access-token-must-not-appear"

function envWithSecrets(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
  return {
    YOUTUBE_OAUTH_CLIENT_JSON: JSON.stringify({
      installed: {
        client_id: "test-client-id",
        client_secret: clientSecretMarker,
        redirect_uris: ["http://localhost"],
      },
    }),
    YOUTUBE_TOKEN_JSON: JSON.stringify({
      refresh_token: refreshMarker,
      access_token: accessMarker,
      scope: "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly",
      expiry_date: Date.now() + 60_000,
    }),
    ...overrides,
  }
}

describe("EV-OPS-08J authentication verification", () => {
  it("reports presence booleans and never serialises secret values", () => {
    const inspection = inspectEnvOAuthJson(envWithSecrets())
    expect(inspection.clientJsonPresent).toBe(true)
    expect(inspection.tokenJsonPresent).toBe(true)
    expect(inspection.clientIdPresent).toBe(true)
    expect(inspection.clientSecretPresent).toBe(true)
    expect(inspection.refreshTokenPresent).toBe(true)
    expect(inspection.scopeHasUpload).toBe(true)
    expect(inspection.scopeHasReadonly).toBe(true)
    const serialised = serialiseInspectionForLogs(inspection)
    expect(serialised).not.toContain(clientSecretMarker)
    expect(serialised).not.toContain(refreshMarker)
    expect(serialised).not.toContain(accessMarker)
  })

  it("classifies missing, malformed, and incomplete credentials offline", async () => {
    const missing = await runYoutubeAuthVerification({ env: {} })
    expect(missing.liveCalled).toBe(false)
    expect(missing.liveCredentialValidity).toBe("UNVERIFIED")
    expect(missing.classes).toEqual(["client_json_absent", "token_json_absent"])

    const malformed = await runYoutubeAuthVerification({
      env: {
        YOUTUBE_OAUTH_CLIENT_JSON: "{",
        YOUTUBE_TOKEN_JSON: "not-json",
      },
    })
    expect(malformed.classes).toContain("client_json_malformed")
    expect(malformed.classes).toContain("token_json_malformed")

    const incomplete = await runYoutubeAuthVerification({
      env: envWithSecrets({
        YOUTUBE_TOKEN_JSON: JSON.stringify({ scope: "https://www.googleapis.com/auth/youtube.readonly" }),
      }),
    })
    expect(incomplete.classes).toContain("refresh_token_missing")
    expect(incomplete.classes).toContain("upload_scope_missing")
  })

  it("refuses live verification unless a later flag and provider are present", async () => {
    const refused = await runYoutubeAuthVerification({
      env: envWithSecrets(),
      requestLive: true,
    })
    expect(refused.liveCalled).toBe(false)
    expect(refused.classes).toContain("live_verification_not_authorised")
    expect(refused.channelLiveConfirmed).toBe(false)

    const liveWithoutConsumption = await runYoutubeAuthVerification({
      env: envWithSecrets({ EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "1" }),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: true, scope: "unused" }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(liveWithoutConsumption.liveCalled).toBe(false)
    expect(liveWithoutConsumption.classes).toContain("live_verification_not_authorised")

    const invalid = await runYoutubeAuthVerification({
      env: envWithSecrets({
        EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "1",
        EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED: "1",
        GITHUB_RUN_ATTEMPT: "1",
      }),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: false, code: "invalid_grant" }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(invalid.liveCredentialValidity).toBe("FAIL")
    expect(invalid.classes).toEqual(["invalid_grant"])
    expect(formatAuthVerificationReport(invalid)).not.toContain(refreshMarker)

    const observed = await runYoutubeAuthVerification({
      env: envWithSecrets({
        EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "1",
        EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED: "1",
        GITHUB_RUN_ATTEMPT: "1",
      }),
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
    expect(observed.liveCredentialValidity).toBe("PASS")
    expect(observed.channelLiveConfirmed).toBe(false)
    expect(observed.matchesHistoricalRecord).toBe(true)
    expect(observed.matchesDirectorNamedTitle).toBe(false)
    expect(observed.directorNamedChannel).toBe("Echoes & Visions")
  })

  it("keeps verification and executor workflows disabled and unarmed", () => {
    const verify = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-auth-verify.yml"),
      "utf8",
    )
    const executor = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-executor.yml"),
      "utf8",
    )
    expect(verify).toContain("if: false")
    expect(verify).toContain("github.run_attempt == 1 && false")
    expect(verify).toContain("environment: ev-ops-youtube-preview")
    expect(verify).toContain("workflow_dispatch")
    expect(verify).not.toMatch(/^\s*schedule:/m)
    expect(verify).not.toContain("pull_request")
    expect(verify).toContain('EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "0"')
    expect(verify).not.toContain("echo ${{ secrets")
    expect(executor).toContain("if: false")
    expect(executor).not.toContain("environment:")
    expect(isYoutubeExecutorArmed({})).toBe(false)
  })
})
