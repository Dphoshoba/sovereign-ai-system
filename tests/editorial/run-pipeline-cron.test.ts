import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { NextRequest } from "next/server"

const SECRET = "pipeline-secret-canary-do-not-leak"

const publishDueArticles = vi.fn()

vi.mock("../../lib/publishing/publish-due-articles", () => ({
  publishDueArticles: (...args: unknown[]) => publishDueArticles(...args),
}))

describe("GET /api/cron/run-pipeline daily cron compatibility", () => {
  afterEach(() => {
    vi.unstubAllGlobals()
    vi.resetModules()
  })

  beforeEach(() => {
    vi.clearAllMocks()
    process.env.CRON_SECRET = SECRET
    process.env.NEXT_PUBLIC_APP_URL = "https://sovereign-ai-executive.vercel.app"
    delete process.env.VERCEL_URL
    publishDueArticles.mockResolvedValue({
      ok: true,
      invocationId: "inv-pipeline",
      source: "vercel-pipeline",
      startedAt: "2026-12-04T00:00:00.000Z",
      finishedAt: "2026-12-04T00:00:01.000Z",
      eligible: 0,
      published: 0,
      skipped: 0,
      failed: 0,
      publishedIds: [],
      skippedItems: [],
      failedItems: [],
      xOutcomes: [],
      linkedinOutcomes: [],
      newsletterOutcomes: [],
    })
    vi.stubGlobal(
      "fetch",
      vi.fn(async (url: string) => {
        if (String(url).includes("/api/discovery/scheduled-run")) {
          return new Response(JSON.stringify({ ok: true, generatedCount: 0 }), {
            status: 200,
          })
        }
        return new Response(JSON.stringify({ ok: false }), { status: 404 })
      }),
    )
  })

  it("rejects unauthenticated pipeline invocations", async () => {
    const { GET } = await import("../../app/api/cron/run-pipeline/route")
    const response = await GET(new NextRequest("http://localhost/api/cron/run-pipeline"))
    const body = await response.json()

    expect(response.status).toBe(401)
    expect(body).toEqual({ ok: false, error: "Unauthorized" })
    expect(fetch).not.toHaveBeenCalled()
    expect(publishDueArticles).not.toHaveBeenCalled()
    expect(JSON.stringify(body)).not.toContain(SECRET)
  })

  it("publishes in-process after cron auth and does not HTTP-call publish-scheduled", async () => {
    const { GET } = await import("../../app/api/cron/run-pipeline/route")
    const response = await GET(
      new NextRequest("https://attacker.example/api/cron/run-pipeline", {
        headers: {
          Authorization: `Bearer ${SECRET}`,
          "user-agent": "vercel-cron/1.0",
          "x-forwarded-host": "attacker.example",
        },
      }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(body.publishOk).toBe(true)
    expect(body.results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          stage: "publish",
          ok: true,
          message: "Publish executed; no due articles",
        }),
      ]),
    )
    expect(publishDueArticles).toHaveBeenCalledWith({
      source: "vercel-pipeline",
    })

    const publishHttp = vi
      .mocked(fetch)
      .mock.calls.find(([url]) => String(url).includes("/api/cron/publish-scheduled"))
    expect(publishHttp).toBeUndefined()

    const discoveryCall = vi
      .mocked(fetch)
      .mock.calls.find(([url]) => String(url).includes("/api/discovery/scheduled-run"))
    expect(String(discoveryCall?.[0])).toBe(
      "http://localhost:3000/api/discovery/scheduled-run",
    )
    expect(new Headers(discoveryCall?.[1]?.headers).get("authorization")).toBe(
      `Bearer ${SECRET}`,
    )
    expect(JSON.stringify(body)).not.toContain(SECRET)
  })

  it("returns failed overall ok when publish stage throws", async () => {
    publishDueArticles.mockRejectedValueOnce(new Error("publish engine down"))
    const { GET } = await import("../../app/api/cron/run-pipeline/route")
    const response = await GET(
      new NextRequest("http://localhost/api/cron/run-pipeline", {
        headers: { Authorization: `Bearer ${SECRET}` },
      }),
    )
    const body = await response.json()

    expect(response.status).toBe(500)
    expect(body.ok).toBe(false)
    expect(body.publishOk).toBe(false)
    expect(body.results).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          stage: "publish",
          ok: false,
          message: "publish engine down",
        }),
      ]),
    )
  })

  it("keeps publish success when discovery HTTP stage fails", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () => new Response(JSON.stringify({ ok: false, error: "Unauthorized" }), {
        status: 401,
      })),
    )
    const { GET } = await import("../../app/api/cron/run-pipeline/route")
    const response = await GET(
      new NextRequest("http://localhost/api/cron/run-pipeline", {
        headers: { Authorization: `Bearer ${SECRET}` },
      }),
    )
    const body = await response.json()

    expect(response.status).toBe(200)
    expect(body.ok).toBe(true)
    expect(body.publishOk).toBe(true)
    expect(body.discoveryOk).toBe(false)
    expect(publishDueArticles).toHaveBeenCalled()
  })
})
