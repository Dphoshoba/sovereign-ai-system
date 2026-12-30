/**
 * Success paths of the pinned Preview fixture transfer. The recorded digest
 * and size are replaced in this test file only, so a 4 KiB object can stand in.
 */
import { mkdtempSync, readdirSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { R11_PREVIEW_BUCKET } from "../../lib/youtube/ev-r11/evidence"
import { runPreviewVerification } from "../../lib/youtube/ev-r11/preview-verify"
import { createR2ExecutorReader, createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"
import { FakePreview, previewEnv, READ, WRITE } from "./fake-preview"
import { baselineFor, mp4Fixture } from "./fake-r2"

vi.mock("../../lib/youtube/ev-r11/integrity", async (original) => {
  const { createHash } = await import("node:crypto")
  const media = Buffer.alloc(4096, 7)
  media.writeUInt32BE(24, 0)
  media.write("ftypisom", 4, "latin1")
  return { ...(await original<object>()), R11_PREVIEW_FIXTURE_BYTES: 4096, R11_PREVIEW_FIXTURE_SHA256: createHash("sha256").update(media).digest("hex") }
})

const NOW = Date.parse("2026-12-30T00:00:00.000Z")
const bytes = mp4Fixture(4096)
const other = mp4Fixture(4096, 9)
const stand = baselineFor(bytes, "youtube-upload-long", "r11-preview-fixture")

describe("EV-R11 Preview fixture transfer", () => {
  let tempRoot: string
  let cloud: FakePreview
  const options = (credential = WRITE) => ({ environment: "preview" as const, credential: { ...credential, expiresAt: "2027-01-20T00:00:00.000Z" }, request: cloud.request, now: () => NOW, sleep: async () => undefined, tempRoot, runtimeEnv: {} })
  const puts = () => cloud.r2.calls.filter((c) => c.method === "PUT")
  const verify = async (env = previewEnv()) => {
    const report = await runPreviewVerification(env, { request: cloud.request, github: cloud.github, tempRoot, now: () => NOW, sleep: async () => undefined, loadCa: async () => "ca", connect: async () => { throw new Error("database_down") } })
    return Object.fromEntries(report.checks.map((c) => [c.id, c]))
  }
  beforeEach(() => {
    tempRoot = mkdtempSync(path.join(tmpdir(), "fixture-test-"))
    cloud = new FakePreview()
  })
  afterEach(() => {
    expect(readdirSync(tempRoot)).toEqual([])
    rmSync(tempRoot, { recursive: true, force: true })
  })

  it("stages once, reuses an already staged object and retrieves it read-only", async () => {
    const writer = createR2StagingWriter(options())
    await expect(writer.ensurePreviewFixture(null)).rejects.toThrow("media_missing")
    expect((await writer.ensurePreviewFixture(async () => bytes)).reused).toBe(false)
    expect((await writer.ensurePreviewFixture(async () => { throw new Error("must_not_load") })).reused).toBe(true)
    expect((await writer.ensurePreviewFixture(null)).reused).toBe(true)
    expect(puts()).toHaveLength(1)
    const reader = createR2ExecutorReader(options(READ))
    await expect(reader.ensurePreviewFixture(null)).rejects.toThrow("operation_forbidden")
    expect((await reader.retrievePreviewFixture()).bytes.equals(bytes)).toBe(true)
  })

  it("refuses wrong local bytes, conflicts and tampered remote bytes", async () => {
    const writer = createR2StagingWriter(options())
    await expect(writer.ensurePreviewFixture(async () => other)).rejects.toThrow("sha256_mismatch")
    await expect(writer.ensurePreviewFixture(async () => other.subarray(1))).rejects.toThrow("byte_length_mismatch")
    expect(puts()).toHaveLength(0)
    cloud.r2.put(baselineFor(other, "youtube-upload-long", "r11-preview-fixture"), other, R11_PREVIEW_BUCKET)
    await expect(writer.ensurePreviewFixture(async () => bytes)).rejects.toThrow("object_conflict")
    cloud.r2.put(stand, other, R11_PREVIEW_BUCKET)
    expect((await verify()).r2_fixture_retrieval).toMatchObject({ classification: "BLOCKED", detail: "sha256_mismatch" })
  })

  it("retrieves through verification only behind a valid expiry", async () => {
    cloud.r2.put(stand, bytes, R11_PREVIEW_BUCKET)
    cloud.r2.faults.push("truncate")
    expect((await verify()).r2_fixture_retrieval).toMatchObject({ classification: "VERIFIED", info: { sha256: stand.approvedSha256 } })
    cloud.r2.calls.length = 0
    const probed = await verify(previewEnv({ EV_R11_R2_READ_EXPIRES_AT: "" }))
    expect(probed.probe_r2_fixture_staged).toMatchObject({ classification: "VERIFIED", probe: true })
    expect(probed.r2_fixture_retrieval.classification).toBe("NOT TESTED")
    expect(cloud.r2.calls.some((c) => c.method === "GET" && c.path.endsWith(".mp4"))).toBe(false)
  })
})
