/**
 * EV-OPS-08K-R1 pairing fail-closed classification.
 * Mocked fixtures only. Does not read real credential files.
 * No live Google or YouTube calls.
 */
import { describe, expect, it } from "vitest"
import {
  clientIdentityExitCode,
  compareLocalClientIdentity,
  formatClientIdentityComparison,
} from "../../lib/youtube/cloud-auth/client-identity-comparison"

const clientId = "1234567890-echoesvisionsmock.apps.googleusercontent.com"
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

function tokenWithoutClientId(): string {
  return JSON.stringify({
    refresh_token: refreshToken,
    access_token: accessToken,
  })
}

describe("EV-OPS-08K-R1 missing-evidence classification", () => {
  it("returns UNVERIFIED when the token file is absent", () => {
    const comparison = compareLocalClientIdentity({ clientJson: desktopClient() })
    expect(comparison.result).toBe("UNVERIFIED")
    expect(comparison.reason).toBe("token_absent")
    expect(comparison.classifications.localClientIdentity).toBe("MATCH")
    expect(comparison.classifications.tokenPairing).toBe("UNVERIFIED")
    expect(comparison.classifications.channelIdentity).toBe("UNKNOWN")
    expect(clientIdentityExitCode(comparison)).toBe(2)
  })

  it("returns UNVERIFIED when the token JSON is malformed", () => {
    const comparison = compareLocalClientIdentity({
      clientJson: desktopClient(),
      tokenJson: "{",
    })
    expect(comparison.result).toBe("UNVERIFIED")
    expect(comparison.reason).toBe("token_malformed")
    expect(comparison.classifications.tokenPairing).toBe("UNVERIFIED")
  })

  it("returns UNVERIFIED when the Desktop client id is absent", () => {
    const comparison = compareLocalClientIdentity({
      clientJson: desktopClient({ client_id: "" }),
      tokenJson: tokenWithoutClientId(),
    })
    expect(comparison.result).toBe("UNVERIFIED")
    expect(comparison.reason).toBe("client_id_absent")
    expect(comparison.classifications.localClientIdentity).toBe("UNVERIFIED")
  })

  it("returns MISMATCH when the client id format is unexpected", () => {
    const comparison = compareLocalClientIdentity({
      clientJson: desktopClient({ client_id: "not-a-google-client" }),
      tokenJson: JSON.stringify({ client_id: "not-a-google-client" }),
    })
    expect(comparison.result).toBe("MISMATCH")
    expect(comparison.reason).toBe("client_id_format_unexpected")
  })

  it("keeps Google Cloud project identity UNVERIFIED even when project_id is present", () => {
    const comparison = compareLocalClientIdentity({
      clientJson: desktopClient(),
      tokenJson: JSON.stringify({
        client_id: clientId,
        refresh_token: refreshToken,
        access_token: accessToken,
      }),
    })
    expect(comparison.result).toBe("MATCH")
    expect(comparison.classifications.googleCloudProjectIdentity).toBe("UNVERIFIED")
    expect(comparison.identity.projectIdPresent).toBe(true)
    expect(comparison.identity.consoleProjectLocallyObservable).toBe(false)
  })

  it("keeps Google Cloud project identity UNVERIFIED when project_id is absent", () => {
    const clientJson = JSON.stringify({
      installed: {
        client_id: clientId,
        client_secret: clientSecret,
        redirect_uris: ["http://localhost"],
      },
    })
    const comparison = compareLocalClientIdentity({
      clientJson,
      tokenJson: JSON.stringify({ client_id: clientId }),
    })
    expect(comparison.result).toBe("MATCH")
    expect(comparison.reason).toBeNull()
    expect(comparison.classifications.googleCloudProjectIdentity).toBe("UNVERIFIED")
    expect(comparison.identity.projectIdPresent).toBe(false)
  })

  it("never treats a paired MATCH as YouTube channel confirmation", () => {
    const comparison = compareLocalClientIdentity({
      clientJson: desktopClient(),
      tokenJson: JSON.stringify({ client_id: clientId }),
    })
    const output = formatClientIdentityComparison(comparison)
    expect(comparison.classifications.channelIdentity).toBe("UNKNOWN")
    expect(comparison.identity.youtubeChannelConfirmed).toBe(false)
    expect(output).not.toContain(clientId)
    expect(output).not.toContain(clientSecret)
    expect(output).not.toContain(refreshToken)
  })

  it("returns UNVERIFIED for an empty token client_id string", () => {
    const comparison = compareLocalClientIdentity({
      clientJson: desktopClient(),
      tokenJson: JSON.stringify({ client_id: "   ", refresh_token: refreshToken }),
    })
    expect(comparison.result).toBe("UNVERIFIED")
    expect(comparison.reason).toBe("token_client_id_absent")
  })
})
