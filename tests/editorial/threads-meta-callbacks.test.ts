import fs from "node:fs"
import path from "node:path"
import { createHmac } from "node:crypto"
import { describe, expect, it, vi } from "vitest"
import {
  buildDataDeletionAck,
  parseMetaSignedRequest,
} from "../../lib/social/threads-meta-signed-request"
import {
  lookupThreadsDataDeletionByCode,
  newDeletionConfirmationCode,
  publicOriginFromThreadsRedirect,
  recordThreadsDataDeletionRequest,
  revokeThreadsConnectionForUserId,
  type ThreadsLifecycleStore,
} from "../../lib/social/threads-lifecycle"

const cwd = process.cwd()
const SECRET = "threads-test-app-secret"

function makeSignedRequest(payload: Record<string, unknown>, secret = SECRET) {
  const body = Buffer.from(JSON.stringify(payload), "utf8")
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "")
  const sig = createHmac("sha256", secret)
    .update(body)
    .digest("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/g, "")
  return `${sig}.${body}`
}

describe("EV-OPS-04 Threads Meta deauthorize / data-deletion callbacks", () => {
  it("ships deauthorize, data-deletion, and status routes", () => {
    for (const rel of [
      "app/api/social/oauth/threads/deauthorize/route.ts",
      "app/api/social/oauth/threads/data-deletion/route.ts",
      "app/api/social/oauth/threads/data-deletion/status/route.ts",
      "lib/social/threads-meta-signed-request.ts",
      "lib/social/threads-lifecycle.ts",
    ]) {
      expect(fs.existsSync(path.join(cwd, rel))).toBe(true)
    }
  })

  it("ships Meta Basic Settings public legal pages and app icon", () => {
    for (const rel of [
      "app/privacy/page.tsx",
      "app/terms/page.tsx",
      "app/data-deletion/page.tsx",
      "components/public/LegalDoc.tsx",
      "public/brand/echoes-visions-app-icon-1024.png",
    ]) {
      expect(fs.existsSync(path.join(cwd, rel))).toBe(true)
    }
  })

  it("verifies signed_request HMAC and extracts user_id", () => {
    const signed = makeSignedRequest({
      algorithm: "HMAC-SHA256",
      user_id: "17841405793187218",
      issued_at: 1_700_000_000,
    })
    const parsed = parseMetaSignedRequest(signed, SECRET)
    expect(parsed.ok).toBe(true)
    if (parsed.ok) {
      expect(parsed.userId).toBe("17841405793187218")
    }
  })

  it("rejects tampered signed_request", () => {
    const signed = makeSignedRequest({ user_id: "1" })
    const bad = signed.slice(0, -2) + "ab"
    const parsed = parseMetaSignedRequest(bad, SECRET)
    expect(parsed.ok).toBe(false)
  })

  it("builds Meta data-deletion acknowledgement JSON", () => {
    expect(
      buildDataDeletionAck({
        statusUrl: "https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion/status?code=abc",
        confirmationCode: "abc",
      }),
    ).toEqual({
      url: "https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion/status?code=abc",
      confirmation_code: "abc",
    })
  })

  it("derives public origin from Threads redirect URI", () => {
    expect(
      publicOriginFromThreadsRedirect(
        "https://www.echoesandvisions.com/api/social/oauth/threads/callback",
        "https://sovereign-ai-executive.vercel.app",
      ),
    ).toBe("https://www.echoesandvisions.com")
  })

  it("revokes matching Threads connection and records deletion request", async () => {
    const updates: unknown[] = []
    const logs: unknown[] = []
    const events: unknown[] = []
    const store: ThreadsLifecycleStore = {
      externalIntegration: {
        findUnique: vi.fn(async () => ({
          id: "int-1",
          enabled: true,
          status: "connected",
          config: {
            accessToken: "token",
            userId: "user-99",
            username: "echoes",
          },
        })),
        update: vi.fn(async ({ data }) => {
          updates.push(data)
          return data
        }),
      },
      externalOperationLog: {
        create: vi.fn(async ({ data }) => {
          logs.push(data)
          return { id: "log-1" }
        }),
        findFirst: vi.fn(async () => ({
          id: "log-1",
          status: "completed",
          payload: { confirmationCode: "deadbeef" },
          result: {
            deletionStatus: "completed",
            note: "Stored Threads connection tokens cleared.",
          },
          createdAt: new Date(),
          updatedAt: new Date(),
        })),
      },
      operationalEvent: {
        create: vi.fn(async ({ data }) => {
          events.push(data)
          return data
        }),
      },
    }

    const revoke = await revokeThreadsConnectionForUserId(
      store,
      "user-99",
      "data_deletion",
    )
    expect(revoke).toEqual({
      matched: true,
      revoked: true,
      previousUserId: "user-99",
    })
    expect(updates[0]).toMatchObject({
      enabled: false,
      status: "disconnected",
    })

    const code = newDeletionConfirmationCode()
    expect(code).toMatch(/^[a-f0-9]{24}$/)

    await recordThreadsDataDeletionRequest(store, {
      userId: "user-99",
      confirmationCode: "deadbeef",
      statusUrl:
        "https://www.echoesandvisions.com/api/social/oauth/threads/data-deletion/status?code=deadbeef",
      revoked: true,
      matched: true,
    })
    expect(logs).toHaveLength(1)

    const status = await lookupThreadsDataDeletionByCode(store, "deadbeef")
    expect(status?.found).toBe(true)
    expect(status?.deletionStatus).toBe("completed")
  })
})
