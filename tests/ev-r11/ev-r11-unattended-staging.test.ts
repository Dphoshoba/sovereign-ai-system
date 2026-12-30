import { describe, expect, it } from "vitest"
import { R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import { R11_PREVIEW_FIXTURE_SHA256 } from "../../lib/youtube/ev-r11/integrity"
import { createR2ExecutorReader, createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"
import {
  checkUnattendedCredentialIsolation,
  privateObjectSourceFromReader,
  stageApprovedMasterUnattended,
} from "../../lib/youtube/ev-r11/unattended-staging"
import { R11_PRODUCTION_BUCKET } from "../../lib/youtube/ev-r11/evidence"
import { baselineFor, FakeR2, fixtureCredential, mp4Fixture } from "./fake-r2"

const NOW = Date.parse("2026-12-30T00:00:00.000Z")
const LATER = "2027-01-29T00:00:00.000Z"

function writer(fake: FakeR2) {
  return createR2StagingWriter({
    environment: "production",
    credential: fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER),
    request: fake.request,
    now: () => NOW,
    sleep: async () => undefined,
    retry: { maxAttempts: 3, baseDelayMs: 1, timeoutMs: 1000 },
  })
}

function source(read: (baseline: { objectKey: string }) => Promise<Uint8Array>) {
  return { kind: "private-object" as const, role: "executor-read" as const, read }
}

describe("EV-R11 unattended staging", () => {
  it("keeps live activation disabled", () => {
    expect(R11_LIVE_ACTIVATION).toEqual({ preview: false, production: false })
  })

  it("stages an approved master from a private object source and reuses an identical object", async () => {
    const bytes = mp4Fixture(2048)
    const baseline = baselineFor(bytes, "youtube-upload-long", "article-unattended")
    const sourceStore = new FakeR2([fixtureCredential("executor-read", R11_PRODUCTION_BUCKET, LATER)])
    sourceStore.put(baseline, bytes, R11_PRODUCTION_BUCKET)
    const destination = new FakeR2([fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER)])
    const reader = createR2ExecutorReader({
      environment: "production",
      credential: fixtureCredential("executor-read", R11_PRODUCTION_BUCKET, LATER),
      request: sourceStore.request,
      now: () => NOW,
      sleep: async () => undefined,
      retry: { maxAttempts: 3, baseDelayMs: 1, timeoutMs: 1000 },
    })
    const first = await stageApprovedMasterUnattended({
      baseline,
      source: privateObjectSourceFromReader(reader),
      writer: writer(destination),
    })
    expect(first).toMatchObject({ ok: true, sha256: baseline.approvedSha256, reused: false })
    const second = await stageApprovedMasterUnattended({
      baseline,
      source: privateObjectSourceFromReader(reader),
      writer: writer(destination),
    })
    expect(second).toMatchObject({ ok: true, reused: true })
  })

  it("refuses a laptop path, a digest mismatch and the Preview fixture", async () => {
    const bytes = mp4Fixture(1024)
    const baseline = baselineFor(bytes, "youtube-upload-shorts", "article-unattended")
    const fake = new FakeR2([fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER)])
    const laptop = await stageApprovedMasterUnattended({
      baseline,
      source: { kind: "private-object", role: "executor-read", path: "/Users/director/long.mp4", read: async () => bytes },
      writer: writer(fake),
    })
    expect(laptop).toEqual({ ok: false, code: "laptop_path_rejected" })
    const mismatch = await stageApprovedMasterUnattended({
      baseline,
      source: source(async () => mp4Fixture(1024, 9)),
      writer: writer(fake),
    })
    expect(mismatch.ok).toBe(false)
    const fixture = await stageApprovedMasterUnattended({
      baseline: { ...baseline, approvedSha256: R11_PREVIEW_FIXTURE_SHA256 },
      source: source(async () => bytes),
      writer: writer(fake),
    })
    expect(fixture).toEqual({ ok: false, code: "approved_baseline_invalid" })
    expect(fake.calls.filter((call) => call.method === "PUT")).toHaveLength(0)
  })

  it("refuses mixed credentials and a staging-write source role", async () => {
    const read = fixtureCredential("executor-read", R11_PRODUCTION_BUCKET, LATER)
    const write = fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER)
    expect(checkUnattendedCredentialIsolation({ source: read, writer: write, bucket: R11_PRODUCTION_BUCKET, now: NOW })).toBeNull()
    expect(checkUnattendedCredentialIsolation({ source: write, writer: write, bucket: R11_PRODUCTION_BUCKET, now: NOW })).toBe("credential_role_mismatch")
    expect(checkUnattendedCredentialIsolation({
      source: { ...read, accessKeyId: write.accessKeyId },
      writer: write,
      bucket: R11_PRODUCTION_BUCKET,
      now: NOW,
    })).toBe("credential_reuse_rejected")
    const refused = await stageApprovedMasterUnattended({
      baseline: baselineFor(mp4Fixture(256), "youtube-upload-long", "article-role"),
      source: { kind: "private-object", role: "staging-write", read: async () => mp4Fixture(256) },
      writer: writer(new FakeR2([write])),
    })
    expect(refused).toEqual({ ok: false, code: "source_role_rejected" })
  })

  it("retries a transient source failure and then fails closed", async () => {
    const bytes = mp4Fixture(512)
    const baseline = baselineFor(bytes, "youtube-upload-long", "article-retry")
    const fake = new FakeR2([fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER)])
    let attempts = 0
    const recovered = await stageApprovedMasterUnattended({
      baseline,
      source: source(async () => {
        attempts += 1
        if (attempts < 3) throw new Error("temporary")
        return bytes
      }),
      writer: writer(fake),
    })
    expect(recovered.ok).toBe(true)
    const failed = await stageApprovedMasterUnattended({
      baseline: baselineFor(mp4Fixture(512, 3), "youtube-upload-shorts", "article-retry"),
      source: source(async () => { throw new Error("down") }),
      writer: writer(fake),
    })
    expect(failed).toEqual({ ok: false, code: "source_unavailable" })
  })

  it("wipes retrieved bytes after a successful stage", async () => {
    const bytes = mp4Fixture(128)
    const baseline = baselineFor(bytes, "youtube-upload-long", "article-wipe")
    const fake = new FakeR2([fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER)])
    const held = Buffer.from(bytes)
    const result = await stageApprovedMasterUnattended({
      baseline,
      source: source(async () => held),
      writer: writer(fake),
    })
    expect(result.ok).toBe(true)
    expect(held.every((value) => value === 0)).toBe(true)
  })
})
