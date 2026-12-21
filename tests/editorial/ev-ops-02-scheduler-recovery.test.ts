import { describe, expect, it } from "vitest"
import { readFileSync } from "node:fs"
import { resolve } from "node:path"

/**
 * Configuration contract for EV-OPS-02 scheduling recovery.
 * Adelaide 07:00 is 20:30 UTC (ACDT, UTC+10:30) or 21:30 UTC (ACST, UTC+9:30).
 * A every-15-minute publish cron yields at most 15 minutes operational delay
 * after authorised time, with due-time checks preventing early publish.
 */
describe("EV-OPS-02 scheduler recovery configuration", () => {
  const vercelJson = JSON.parse(
    readFileSync(resolve(process.cwd(), "vercel.json"), "utf8"),
  ) as {
    crons: Array<{ path: string; schedule: string }>
  }

  it("keeps daily discovery pipeline cadence unchanged", () => {
    const pipeline = vercelJson.crons.find(
      (c) => c.path === "/api/cron/run-pipeline",
    )
    expect(pipeline?.schedule).toBe("0 0 * * *")
  })

  it("adds a frequent publish-only trigger within Pro plan limits", () => {
    const publish = vercelJson.crons.find(
      (c) => c.path === "/api/cron/publish-scheduled",
    )
    expect(publish?.schedule).toBe("*/15 * * * *")
    expect(vercelJson.crons).toHaveLength(2)
  })

  it("maps Adelaide 07:00 ACDT and ACST to the correct UTC instants", () => {
    const formatAdelaide = (isoUtc: string) =>
      new Intl.DateTimeFormat("en-CA", {
        timeZone: "Australia/Adelaide",
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
        hour: "2-digit",
        minute: "2-digit",
        hour12: false,
      }).format(new Date(isoUtc))

    // Ordinary Work authorised instant
    expect(formatAdelaide("2026-12-02T20:30:00.000Z")).toBe("2026-12-03, 07:00")
    // Living Beyond authorised instant
    expect(formatAdelaide("2026-12-09T20:30:00.000Z")).toBe("2026-12-10, 07:00")
    // Winter ACST example: 07:00 Adelaide on 2 Jul = 21:30 UTC on 1 Jul
    expect(formatAdelaide("2026-07-01T21:30:00.000Z")).toBe("2026-07-02, 07:00")
  })

  it("documents ≤15 minute operational publication tolerance", () => {
    const authorised = Date.parse("2026-12-02T20:30:00.000Z")
    const nextCronSlots = [
      "2026-12-02T20:30:00.000Z",
      "2026-12-02T20:45:00.000Z",
      "2026-12-02T21:00:00.000Z",
    ].map((s) => Date.parse(s))
    const delays = nextCronSlots.map((slot) => (slot - authorised) / 60000)
    expect(Math.min(...delays.filter((d) => d >= 0))).toBeLessThanOrEqual(15)
  })
})
