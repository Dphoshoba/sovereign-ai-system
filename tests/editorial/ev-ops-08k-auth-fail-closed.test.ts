/**
 * EV-OPS-08K fail-closed authentication job conclusion.
 * Mocked only. No live Google or YouTube calls. No secret values in output.
 */
import { spawnSync } from "node:child_process"
import { readFileSync } from "node:fs"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  authVerificationExitCode,
  classifyGoogleAuthError,
  formatAuthVerificationReport,
  runYoutubeAuthVerification,
  sanitisedAuthReportRequiresFailure,
} from "../../lib/youtube/cloud-auth"

const repoRoot = path.resolve(__dirname, "../..")
const clientSecretMarker = "test-client-secret-must-not-appear"
const refreshMarker = "test-refresh-token-must-not-appear"
const accessMarker = "test-access-token-must-not-appear"
const uploadAndReadonly =
  "https://www.googleapis.com/auth/youtube.upload https://www.googleapis.com/auth/youtube.readonly"

function liveEnv(overrides: Record<string, string> = {}): NodeJS.ProcessEnv {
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
      scope: uploadAndReadonly,
    }),
    EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "1",
    EV_OPS_YOUTUBE_AUTH_VERIFY_APPROVAL_CONSUMED: "1",
    GITHUB_RUN_ATTEMPT: "1",
    ...overrides,
  }
}

describe("EV-OPS-08K authentication fail-closed job conclusion", () => {
  it("fails the job on invalid_grant and keeps the sanitised report free of secrets", async () => {
    const result = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: false, code: "invalid_grant" }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(result.liveCalled).toBe(true)
    expect(result.liveCredentialValidity).toBe("FAIL")
    expect(result.classes).toEqual(["invalid_grant"])
    expect(result.observedChannel).toBeNull()
    expect(authVerificationExitCode(result, true)).toBe(2)
    const report = formatAuthVerificationReport(result)
    expect(report).not.toContain(clientSecretMarker)
    expect(report).not.toContain(refreshMarker)
    expect(report).not.toContain(accessMarker)
    expect(sanitisedAuthReportRequiresFailure(JSON.parse(report))).toBe(true)
  })

  it("fails the job on revoked credentials", async () => {
    const result = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: false, code: "revoked_credentials" }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(result.liveCredentialValidity).toBe("FAIL")
    expect(result.classes).toEqual(["revoked_credentials"])
    expect(authVerificationExitCode(result, true)).toBe(2)
    expect(
      classifyGoogleAuthError({
        message: "invalid_grant",
        response: {
          data: {
            error: "invalid_grant",
            error_description: "Token has been expired or revoked.",
          },
        },
      }),
    ).toBe("revoked_credentials")
  })

  it("fails the job when live scopes are missing", async () => {
    const missingUpload = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({
          ok: true,
          scope: "https://www.googleapis.com/auth/youtube.readonly",
        }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(missingUpload.liveCredentialValidity).toBe("FAIL")
    expect(missingUpload.classes).toEqual(["upload_scope_missing"])
    expect(authVerificationExitCode(missingUpload, true)).toBe(2)

    const missingReadonly = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({
          ok: true,
          scope: "https://www.googleapis.com/auth/youtube.upload",
        }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(missingReadonly.classes).toEqual(["readonly_scope_missing"])
    expect(authVerificationExitCode(missingReadonly, true)).toBe(2)
  })

  it("fails the job on provider failures without treating them as PASS", async () => {
    const refreshFailure = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: false, code: "provider_error" }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(refreshFailure.classes).toEqual(["provider_error_suppressed"])
    expect(refreshFailure.liveCredentialValidity).toBe("FAIL")
    expect(authVerificationExitCode(refreshFailure, true)).toBe(2)

    const channelFailure = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: true, scope: uploadAndReadonly }),
        readOwnChannel: async () => ({ ok: false, code: "provider_error" }),
      },
    })
    expect(channelFailure.classes).toEqual(["provider_error_suppressed"])
    expect(channelFailure.liveCredentialValidity).toBe("FAIL")
    expect(authVerificationExitCode(channelFailure, true)).toBe(2)
    expect(classifyGoogleAuthError({ message: "backend exploded" })).toBe("provider_error")
  })

  it("keeps a successful live authentication at exit 0 without accepting the channel", async () => {
    const result = await runYoutubeAuthVerification({
      env: liveEnv(),
      requestLive: true,
      provider: {
        refreshAccessToken: async () => ({ ok: true, scope: uploadAndReadonly }),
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
    expect(result.liveCredentialValidity).toBe("PASS")
    expect(result.intendedChannelAccepted).toBe(false)
    expect(authVerificationExitCode(result, true)).toBe(0)
    expect(sanitisedAuthReportRequiresFailure(JSON.parse(formatAuthVerificationReport(result)))).toBe(
      false,
    )
  })

  it("fails closed on a malformed sanitised report and keeps the workflow disabled", () => {
    const ran = spawnSync("npx", ["tsx", "scripts/ev-ops-08k-fail-closed-auth-job.ts"], {
      cwd: repoRoot,
      encoding: "utf8",
      input: "{",
    })
    expect(ran.status).toBe(2)
    expect(JSON.parse(ran.stdout)).toEqual({ verdict: "FAIL", reason: "report_malformed" })
    expect(ran.stdout).not.toContain(refreshMarker)
  })

  it("requires the committed workflow to fail closed while remaining disabled", () => {
    const verify = readFileSync(
      path.join(repoRoot, ".github/workflows/ev-ops-youtube-auth-verify.yml"),
      "utf8",
    )
    expect(verify).toContain("if: false")
    expect(verify).toContain("github.run_attempt == 1 && false")
    expect(verify).toContain("scripts/ev-ops-08k-fail-closed-auth-job.ts")
    expect(verify).toContain("Authentication FAIL produces an unsuccessful job conclusion.")
    expect(verify).toContain('EV_OPS_YOUTUBE_AUTH_VERIFY_LIVE: "0"')
    expect(verify).not.toMatch(/^\s*schedule:/m)
    expect(verify).not.toContain("--live")
  })
})
