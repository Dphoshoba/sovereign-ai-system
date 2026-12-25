/**
 * EV-OPS-08K local client identity comparison.
 * Mocked fixtures only. Does not read real credential files.
 * No live Google or YouTube calls.
 */
import { spawnSync } from "node:child_process"
import { mkdtempSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { describe, expect, it } from "vitest"
import {
  clientIdentityExitCode,
  compareLocalClientIdentity,
  comparisonOutputLeaksSecrets,
  formatClientIdentityComparison,
} from "../../lib/youtube/cloud-auth/client-identity-comparison"

const repoRoot = path.resolve(__dirname, "../..")
const clientId = "1234567890-echoesvisionsmock.apps.googleusercontent.com"
const otherClientId = "1234567890-otherclientmock.apps.googleusercontent.com"
const clientSecret = "mock-client-secret-must-not-appear"
const refreshToken = "mock-refresh-token-must-not-appear"
const accessToken = "mock-access-token-must-not-appear"

function desktopClient(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    installed: {
      client_id: clientId,
      client_secret: clientSecret,
      project_id: "mock-project-id",
      redirect_uris: ["http://localhost"],
      ...overrides,
    },
  })
}

function tokenJson(overrides: Record<string, unknown> = {}): string {
  return JSON.stringify({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    access_token: accessToken,
    ...overrides,
  })
}

function assertSanitised(output: string, clientJson: string, tokens?: string): void {
  expect(output).not.toContain(clientId)
  expect(output).not.toContain(otherClientId)
  expect(output).not.toContain(clientSecret)
  expect(output).not.toContain(refreshToken)
  expect(output).not.toContain(accessToken)
  expect(output).not.toContain(".apps.googleusercontent.com")
  expect(comparisonOutputLeaksSecrets(output, clientJson, tokens)).toBe(false)
}

describe("EV-OPS-08K local client identity comparison", () => {
  it("returns a paired MATCH only with positive client/token pairing evidence", () => {
    const clientJson = desktopClient()
    const tokens = tokenJson()
    const comparison = compareLocalClientIdentity({ clientJson, tokenJson: tokens })
    expect(comparison.result).toBe("MATCH")
    expect(comparison.classifications.localClientIdentity).toBe("MATCH")
    expect(comparison.classifications.tokenPairing).toBe("MATCH")
    expect(comparison.classifications.googleCloudProjectIdentity).toBe("UNVERIFIED")
    expect(comparison.classifications.channelIdentity).toBe("UNKNOWN")
    expect(comparison.identity.observedClientType).toBe("Desktop")
    expect(comparison.identity.clientTokenPaired).toBe(true)
    expect(comparison.identity.youtubeChannelConfirmed).toBe(false)
    expect(clientIdentityExitCode(comparison)).toBe(0)
    assertSanitised(formatClientIdentityComparison(comparison), clientJson, tokens)
  })

  it("returns MISMATCH for a web client", () => {
    const clientJson = JSON.stringify({
      web: {
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uris: ["http://localhost"],
      },
    })
    const comparison = compareLocalClientIdentity({ clientJson, tokenJson: tokenJson() })
    expect(comparison.result).toBe("MISMATCH")
    expect(comparison.reason).toBe("client_kind_not_desktop")
    expect(comparison.classifications.localClientIdentity).toBe("MISMATCH")
    expect(clientIdentityExitCode(comparison)).toBe(2)
    assertSanitised(formatClientIdentityComparison(comparison), clientJson, tokenJson())
  })

  it("returns MISMATCH when the token client is unpaired", () => {
    const clientJson = desktopClient()
    const tokens = tokenJson({ client_id: otherClientId })
    const comparison = compareLocalClientIdentity({ clientJson, tokenJson: tokens })
    expect(comparison.result).toBe("MISMATCH")
    expect(comparison.reason).toBe("token_client_unpaired")
    expect(comparison.classifications.tokenPairing).toBe("MISMATCH")
    expect(comparison.identity.clientTokenPaired).toBe(false)
    assertSanitised(formatClientIdentityComparison(comparison), clientJson, tokens)
  })

  it("returns MISMATCH when a local client name is present and is not Echoes & Visions", () => {
    const clientJson = desktopClient({ client_name: "GWS CLI" })
    const comparison = compareLocalClientIdentity({ clientJson, tokenJson: tokenJson() })
    expect(comparison.result).toBe("MISMATCH")
    expect(comparison.reason).toBe("local_client_name_mismatch")
    assertSanitised(formatClientIdentityComparison(comparison), clientJson, tokenJson())
  })

  it("returns UNVERIFIED, never MATCH, when the token has no client_id", () => {
    const clientJson = desktopClient()
    const tokens = JSON.stringify({
      refresh_token: refreshToken,
      access_token: accessToken,
    })
    const comparison = compareLocalClientIdentity({ clientJson, tokenJson: tokens })
    expect(comparison.result).toBe("UNVERIFIED")
    expect(comparison.result).not.toBe("MATCH")
    expect(comparison.reason).toBe("token_client_id_absent")
    expect(comparison.classifications.tokenPairing).toBe("UNVERIFIED")
    expect(comparison.identity.tokenClientIdPresent).toBe(false)
    expect(comparison.identity.clientTokenPaired).toBeNull()
    expect(clientIdentityExitCode(comparison)).toBe(2)
    assertSanitised(formatClientIdentityComparison(comparison), clientJson, tokens)
  })

  it("returns UNVERIFIED for missing client JSON", () => {
    const comparison = compareLocalClientIdentity({})
    expect(comparison.result).toBe("UNVERIFIED")
    expect(comparison.reason).toBe("client_absent")
    expect(comparison.classifications.localClientIdentity).toBe("UNVERIFIED")
  })

  it("returns MISMATCH for malformed client JSON", () => {
    expect(compareLocalClientIdentity({ clientJson: "{" }).reason).toBe("client_malformed")
    expect(compareLocalClientIdentity({ clientJson: "{" }).result).toBe("MISMATCH")
  })

  it("prints MATCH, MISMATCH, or UNVERIFIED from the CLI and does not read default credential files", () => {
    const dir = mkdtempSync(path.join(tmpdir(), "ev-ops-08k-identity-"))
    const clientPath = path.join(dir, "client.json")
    const tokenPath = path.join(dir, "token.json")
    writeFileSync(clientPath, desktopClient())
    writeFileSync(tokenPath, tokenJson())

    const ran = spawnSync(
      "npx",
      ["tsx", "scripts/ev-ops-08k-client-identity-compare.ts", "--client", clientPath, "--token", tokenPath],
      { cwd: repoRoot, encoding: "utf8" },
    )
    expect(ran.status).toBe(0)
    const parsed = JSON.parse(ran.stdout) as { result: string }
    expect(parsed.result).toBe("MATCH")
    assertSanitised(ran.stdout, desktopClient(), tokenJson())
    expect(ran.stderr).not.toContain(clientSecret)

    const missing = spawnSync("npx", ["tsx", "scripts/ev-ops-08k-client-identity-compare.ts"], {
      cwd: repoRoot,
      encoding: "utf8",
    })
    expect(missing.status).toBe(2)
    expect(JSON.parse(missing.stdout).result).toBe("UNVERIFIED")
    expect(missing.stdout).not.toContain("credentials/youtube-oauth.json")
  })
})
