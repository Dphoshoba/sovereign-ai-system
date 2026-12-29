import { describe, expect, it } from "vitest"
import { R11_PREVIEW_BUCKET, R11_PRODUCTION_BUCKET } from "../../lib/youtube/ev-r11/evidence"
import { checkLiveGate, R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import {
  R11_PREVIEW_FIXTURE_BYTES,
  R11_PREVIEW_FIXTURE_OBJECT_KEY,
  R11_PREVIEW_FIXTURE_SHA256,
  validateApprovedBaseline,
} from "../../lib/youtube/ev-r11/integrity"
import { runPreviewVerification } from "../../lib/youtube/ev-r11/preview-verify"
import { createR2ExecutorReader, createR2StagingWriter } from "../../lib/youtube/ev-r11/r2-storage"
import {
  assertExactReadonlyScope,
  refuseLiveUpload,
  R11_READONLY_SCOPE,
  verifyReadonlyYouTube,
} from "../../lib/youtube/ev-r11/readonly-youtube"
import { fixtureCredential } from "./fake-r2"

const LATER = "2027-01-29T00:00:00.000Z"

describe("EV-R11 Preview verification boundaries", () => {
  it("keeps the Preview fixture publication-prohibited", () => {
    expect(
      validateApprovedBaseline({
        kind: "youtube-upload-long",
        articleId: "r11-preview-fixture",
        objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
        approvedSha256: R11_PREVIEW_FIXTURE_SHA256,
        byteLength: R11_PREVIEW_FIXTURE_BYTES,
        contentType: "video/mp4",
        baselineSource: "preview-fixture-integrity-record",
      }).ok,
    ).toBe(false)
  })

  it("refuses Preview fixture transfer on the Production bucket", async () => {
    const reader = createR2ExecutorReader({
      environment: "production",
      credential: fixtureCredential("executor-read", R11_PRODUCTION_BUCKET, LATER),
      request: fetch,
    })
    await expect(reader.retrievePreviewFixture()).rejects.toMatchObject({ code: "operation_forbidden" })
    const writer = createR2StagingWriter({
      environment: "production",
      credential: fixtureCredential("staging-write", R11_PRODUCTION_BUCKET, LATER),
      request: fetch,
    })
    await expect(writer.stagePreviewFixture(new Uint8Array())).rejects.toMatchObject({ code: "operation_forbidden" })
  })

  it("refuses fixture staging when the digest does not match the recorded Preview fixture", async () => {
    const writer = createR2StagingWriter({
      environment: "preview",
      credential: fixtureCredential("staging-write", R11_PREVIEW_BUCKET, LATER),
      request: async () => {
        throw new Error("network_should_not_run")
      },
    })
    await expect(writer.stagePreviewFixture(new Uint8Array([1, 2, 3]))).rejects.toMatchObject({ code: "sha256_mismatch" })
  })

  it("accepts only the exact YouTube read-only scope", () => {
    expect(() => assertExactReadonlyScope(R11_READONLY_SCOPE)).not.toThrow()
    expect(() => assertExactReadonlyScope(`${R11_READONLY_SCOPE} https://www.googleapis.com/auth/youtube.upload`)).toThrow(
      "oauth_scope_rejected",
    )
    expect(() => assertExactReadonlyScope("https://www.googleapis.com/auth/youtube.upload")).toThrow("oauth_scope_rejected")
    expect(() => assertExactReadonlyScope("")).toThrow("oauth_scope_rejected")
  })

  it("rejects a channel that is not the bound destination", async () => {
    const request: typeof fetch = async (input) => {
      if (String(input) === "https://oauth2.googleapis.com/token") {
        return Response.json({ token_type: "Bearer", access_token: "fixture", scope: R11_READONLY_SCOPE })
      }
      return Response.json({
        items: [{ id: "UCother", snippet: { title: "Other", customUrl: "@other" } }],
      })
    }
    await expect(
      verifyReadonlyYouTube(request, { client_id: "preview", client_secret: "fixture", refresh_token: "fixture" }),
    ).rejects.toThrow("youtube_channel_rejected")
  })

  it("marks Long and Shorts upload as simulated and keeps live activation off", () => {
    expect(refuseLiveUpload("long")).toEqual({ kind: "long", classification: "SIMULATED", code: "upload_simulated" })
    expect(refuseLiveUpload("shorts")).toEqual({ kind: "shorts", classification: "SIMULATED", code: "upload_simulated" })
    expect(R11_LIVE_ACTIVATION).toEqual({ preview: false, production: false })
    expect(checkLiveGate({ GITHUB_ACTIONS: "true", GITHUB_REF: "refs/heads/main", GITHUB_RUN_ATTEMPT: "1" }, "preview")).toBe(
      "activation_on_hold",
    )
  })

  it("fails closed when Preview executor credentials are missing", async () => {
    const report = await runPreviewVerification({})
    expect(report.ok).toBe(false)
    expect(report.checks.some((check) => check.classification === "BLOCKED")).toBe(true)
    expect(JSON.stringify(report)).not.toMatch(/refresh_token|secretAccessKey|client_secret/)
  })
})
