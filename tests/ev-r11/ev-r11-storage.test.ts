import { spawnSync } from "node:child_process"
import { generateKeyPairSync, sign } from "node:crypto"
import { mkdtempSync, readdirSync, readFileSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import path from "node:path"
import { afterEach, beforeEach, describe, expect, it } from "vitest"
import { verifyDirectorMediaAttestation } from "../../lib/youtube/cloud-executor/signed-review"
import { InMemoryMediaStagingStore } from "../../lib/youtube/cloud-staging/memory-staging"
import { MockR2MediaStagingStore } from "../../lib/youtube/cloud-staging/mock-r2-staging"
import { AuditLog } from "../../lib/youtube/ev-r11/audit"
import {
  assertSeparateCredentials,
  loadExecutorSecrets,
  parseDatabaseTarget,
  R11_BINDINGS,
  R11_SECRET_NAMES,
} from "../../lib/youtube/ev-r11/credentials"
import {
  DIRECTOR_ACCEPTANCE_CONFIRMATIONS,
  DIRECTOR_R2_EVIDENCE,
  evaluateApprovedFingerprintGate,
  evaluateDirectorR2Evidence,
  HISTORICAL_APPROVED_MASTERS,
  isTestOnlyPublicationObject,
  R11_PREVIEW_FIXTURE,
  R11_PRODUCTION_BUCKET,
  R11_TEST_FIXTURE,
} from "../../lib/youtube/ev-r11/evidence"
import { scheduleWindow } from "../../lib/youtube/ev-r11/executor"
import { allowlistedRequest, checkLiveGate, R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import {
  R11_PREVIEW_FIXTURE_BYTES,
  R11_PREVIEW_FIXTURE_OBJECT_KEY,
  R11_PREVIEW_FIXTURE_SHA256,
  validateApprovedBaseline,
  verifyApprovedMedia,
  type ApprovedMediaBaseline,
} from "../../lib/youtube/ev-r11/integrity"
import { createR2ExecutorReader, createR2StagingWriter, type R2ClientOptions } from "../../lib/youtube/ev-r11/r2-storage"
import { attestationFields } from "../../lib/youtube/ev-r11/review-store"
import { EMPTY_SHA256, presignUrl, signRequest } from "../../lib/youtube/ev-r11/sigv4"
import { createStorageProvider, STORAGE_PROVIDERS } from "../../lib/youtube/ev-r11/storage-providers"
import { baselineFor, FakeR2, fixtureCredential, mp4Fixture } from "./fake-r2"

const NOW = Date.parse("2026-12-29T00:00:00.000Z")
const LATER = "2027-01-29T00:00:00.000Z"
const BUCKET = R11_PRODUCTION_BUCKET
const repo = path.resolve(__dirname, "../..")

describe("EV-R11 SigV4", () => {
  const credentials = { accessKeyId: "AKIAIOSFODNN7EXAMPLE", secretAccessKey: "wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY" }
  const now = Date.parse("2013-05-24T00:00:00Z")
  const url = new URL("https://examplebucket.s3.amazonaws.com/test.txt")

  it("matches the published AWS header-signing vector", () => {
    const headers = signRequest({ method: "GET", url, headers: { range: "bytes=0-9" }, payloadHash: EMPTY_SHA256, credentials, region: "us-east-1", now })
    expect(headers.authorization).toContain("Signature=f0e8bdb87c964420e857bd35b5d6ed310bd44f0170aba48dd91039c6036bdb41")
  })

  it("matches the published AWS presigning vector", () => {
    const signed = presignUrl({ method: "GET", url, headers: {}, credentials, region: "us-east-1", now, expiresSeconds: 86400 })
    expect(signed).toContain("X-Amz-Signature=aeeed9bbccd4d02ee5c0109b86d86835f995330da4c265957d157751f604d404")
  })
})

describe("EV-R11 approved media integrity", () => {
  it("fails closed for the Director test object without an independent baseline", () => {
    expect(evaluateDirectorR2Evidence()).toEqual({ ok: false, code: "approved_baseline_missing" })
    expect(DIRECTOR_R2_EVIDENCE.unsignedRequest.classification).toBe("rejection_observed")
    const historical = HISTORICAL_APPROVED_MASTERS[0]
    expect(historical.approvedSha256).not.toBe(DIRECTOR_R2_EVIDENCE.retrievedSha256)
    expect(historical.byteLength).not.toBe(DIRECTOR_R2_EVIDENCE.retrievedBytes)
    expect(DIRECTOR_ACCEPTANCE_CONFIRMATIONS.credentialRotation).toBe("director_confirmed")
    expect(DIRECTOR_ACCEPTANCE_CONFIRMATIONS.localAndRemoteSha256).toBe(DIRECTOR_R2_EVIDENCE.retrievedSha256)
    expect(R11_TEST_FIXTURE).toMatchObject({
      classification: "TEST_ONLY",
      publicationEligibility: "PROHIBITED",
      approvedPublicationFingerprint: "not_applicable",
      byteLength: 127_926_272,
    })
    expect(isTestOnlyPublicationObject(DIRECTOR_R2_EVIDENCE.objectKey, DIRECTOR_R2_EVIDENCE.retrievedSha256)).toBe(true)
    expect(evaluateApprovedFingerprintGate()).toMatchObject({
      gate: "closed",
      code: "test_only_fixture",
    })
    expect(
      evaluateApprovedFingerprintGate({
        packageOrUploadRecord: {
          objectKey: DIRECTOR_R2_EVIDENCE.objectKey,
          sha256: DIRECTOR_R2_EVIDENCE.retrievedSha256,
          byteLength: DIRECTOR_R2_EVIDENCE.retrievedBytes,
          source: "director-package",
        },
      }),
    ).toMatchObject({ gate: "closed", code: "test_only_fixture" })
  })

  it("keeps the dedicated Preview fixture out of the publication pipeline", () => {
    expect(R11_PREVIEW_FIXTURE).toMatchObject({
      classification: "PREVIEW_TEST_ONLY",
      publicationEligibility: "PROHIBITED",
      approvedPublicationFingerprint: "not_applicable",
      fingerprintRecordedBeforeStaging: true,
      stagingStatus: "blocked_pending_preview_r2",
      byteLength: 225_894_587,
      sha256: R11_PREVIEW_FIXTURE_SHA256,
    })
    expect(R11_PREVIEW_FIXTURE.sha256).not.toBe(R11_TEST_FIXTURE.sha256)
    expect(isTestOnlyPublicationObject(R11_PREVIEW_FIXTURE_OBJECT_KEY, R11_PREVIEW_FIXTURE_SHA256)).toBe(true)
    expect(isTestOnlyPublicationObject("youtube-masters/cmxhcire7000008l729wh2syr/long.mp4", R11_PREVIEW_FIXTURE_SHA256)).toBe(true)
    expect(isTestOnlyPublicationObject(R11_TEST_FIXTURE.objectKey, R11_TEST_FIXTURE.sha256)).toBe(true)
    const previewBaseline = {
      kind: "youtube-upload-long" as const,
      articleId: "r11-preview-fixture",
      objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
      approvedSha256: R11_PREVIEW_FIXTURE_SHA256,
      byteLength: R11_PREVIEW_FIXTURE_BYTES,
      contentType: "video/mp4",
      baselineSource: "preview-fixture-local-fingerprint",
    }
    expect(validateApprovedBaseline(previewBaseline)).toEqual({ ok: false, code: "approved_baseline_invalid" })
    expect(
      verifyApprovedMedia(previewBaseline, {
        objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
        sha256: R11_PREVIEW_FIXTURE_SHA256,
        byteLength: R11_PREVIEW_FIXTURE_BYTES,
        contentType: "video/mp4",
      }),
    ).toEqual({ ok: false, code: "approved_baseline_invalid" })
    expect(
      evaluateApprovedFingerprintGate({
        packageOrUploadRecord: {
          objectKey: R11_PREVIEW_FIXTURE_OBJECT_KEY,
          sha256: R11_PREVIEW_FIXTURE_SHA256,
          byteLength: R11_PREVIEW_FIXTURE_BYTES,
          source: "preview-fixture-local-fingerprint",
        },
      }),
    ).toMatchObject({ gate: "closed" })
    for (const master of HISTORICAL_APPROVED_MASTERS) {
      expect(validateApprovedBaseline(master).ok).toBe(true)
      expect(isTestOnlyPublicationObject(master.objectKey, master.approvedSha256)).toBe(false)
    }
    expect(
      verifyApprovedMedia(HISTORICAL_APPROVED_MASTERS[0], {
        objectKey: HISTORICAL_APPROVED_MASTERS[0].objectKey,
        sha256: R11_PREVIEW_FIXTURE_SHA256,
        byteLength: HISTORICAL_APPROVED_MASTERS[0].byteLength,
        contentType: "video/mp4",
      }),
    ).toEqual({ ok: false, code: "sha256_mismatch" })
  })

  it.each(["youtube-upload-long", "youtube-upload-shorts"] as const)("applies one contract to %s", (kind) => {
    const b = baselineFor(mp4Fixture(64), kind)
    const seen = { objectKey: b.objectKey, sha256: b.approvedSha256, byteLength: b.byteLength, contentType: "video/mp4" }
    expect(verifyApprovedMedia(b, seen).ok).toBe(true)
    expect(verifyApprovedMedia(null, seen)).toEqual({ ok: false, code: "approved_baseline_missing" })
    expect(verifyApprovedMedia({ ...b, baselineSource: "retrieved" }, seen)).toEqual({ ok: false, code: "approved_baseline_invalid" })
    expect(verifyApprovedMedia(b, { ...seen, byteLength: 65 })).toEqual({ ok: false, code: "byte_length_mismatch" })
    expect(verifyApprovedMedia(b, { ...seen, sha256: "0".repeat(64) })).toEqual({ ok: false, code: "sha256_mismatch" })
    expect(verifyApprovedMedia(b, { ...seen, contentType: "application/octet-stream" })).toEqual({ ok: false, code: "content_type_mismatch" })
    expect(verifyApprovedMedia(b, { ...seen, objectKey: "youtube-masters/other/long.mp4" })).toEqual({ ok: false, code: "object_identity_mismatch" })
    expect(
      verifyApprovedMedia(
        {
          ...b,
          articleId: "r11-test",
          objectKey: "youtube-masters/r11-test/long.mp4",
          approvedSha256: "f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a",
          byteLength: 127_926_272,
        },
        {
          objectKey: "youtube-masters/r11-test/long.mp4",
          sha256: "f53d55831da449d56002bbf0bcd958b8581e36bf2276143421bf60aa7bf3348a",
          byteLength: 127_926_272,
          contentType: "video/mp4",
        },
      ),
    ).toEqual({ ok: false, code: "approved_baseline_invalid" })
  })

  it("rejects a media attestation signed by any other key", () => {
    const { privateKey } = generateKeyPairSync("ed25519")
    const fields = attestationFields({ jobId: "j", environment: "production", bucket: BUCKET, baseline: baselineFor(mp4Fixture(64), "youtube-upload-long") })
    const signature = sign(null, Buffer.from("EV-R11/media-attestation/v1\n" + JSON.stringify(fields)), privateKey).toString("base64")
    expect(verifyDirectorMediaAttestation(fields, signature)).toBe(false)
  })
})

describe("EV-R11 R2 adapter", () => {
  let tempRoot: string
  let r2: FakeR2
  const read = fixtureCredential("executor-read", BUCKET, LATER)
  const write = fixtureCredential("staging-write", BUCKET, LATER)
  const bytes = mp4Fixture(4096)
  const baseline = baselineFor(bytes, "youtube-upload-long")
  const options = (credential = read, extra: Partial<R2ClientOptions> = {}): R2ClientOptions => ({
    environment: "production",
    credential,
    request: r2.request,
    now: () => NOW,
    sleep: async () => undefined,
    tempRoot,
    runtimeEnv: {},
    ...extra,
  })

  beforeEach(() => {
    tempRoot = mkdtempSync(path.join(tmpdir(), "r11-test-"))
    r2 = new FakeR2([read, write])
  })
  afterEach(() => {
    expect(readdirSync(tempRoot)).toEqual([])
    rmSync(tempRoot, { recursive: true, force: true })
  })

  it("stages privately and retrieves verified media", async () => {
    const writer = createR2StagingWriter(options(write))
    expect((await writer.stageVerified(baseline, bytes)).reused).toBe(false)
    expect((await writer.stageVerified(baseline, bytes)).reused).toBe(true)
    const reader = createR2ExecutorReader(options())
    expect((await reader.retrieveVerified(baseline)).bytes.equals(bytes)).toBe(true)
    expect(r2.calls.some((c) => c.method === "DELETE")).toBe(false)
  })

  it("keeps the executor reader read-only", async () => {
    const reader = createR2ExecutorReader(options())
    await expect(reader.stageVerified(baseline, bytes)).rejects.toThrow("operation_forbidden")
    expect(() => reader.createUploadGrant(baseline)).toThrow("operation_forbidden")
    expect(() => createR2ExecutorReader(options(write))).toThrow("credential_invalid")
    expect(() => createR2StagingWriter(options(read))).toThrow("credential_invalid")
  })

  it("refuses substitution and conflicting overwrites", async () => {
    const other = mp4Fixture(4096, 9)
    const writer = createR2StagingWriter(options(write))
    await expect(writer.stageVerified(baseline, other)).rejects.toThrow("sha256_mismatch")
    r2.put(baselineFor(other, "youtube-upload-long"), other, BUCKET)
    await expect(writer.stageVerified(baseline, bytes)).rejects.toThrow("object_conflict")
    const reader = createR2ExecutorReader(options())
    await expect(reader.retrieveVerified(baseline)).rejects.toThrow("metadata_mismatch")
    r2.put(baseline, other, BUCKET)
    await expect(reader.retrieveVerified(baseline)).rejects.toThrow("sha256_mismatch")
  })

  it.each([
    [{ "content-type": "video/webm" }, "content_type_mismatch"],
    [{ "x-amz-storage-class": "STANDARD_IA" }, "storage_class_mismatch"],
    [{ "x-amz-meta-object-key": "youtube-masters/other/long.mp4" }, "metadata_mismatch"],
    [{ "content-length": "4095" }, "byte_length_mismatch"],
    [{ "content-encoding": "gzip" }, "invalid_response"],
  ])("rejects unexpected object metadata %o", async (overrides, code) => {
    r2.put(baseline, bytes, BUCKET, overrides)
    await expect(createR2ExecutorReader(options()).retrieveVerified(baseline)).rejects.toThrow(code)
  })

  it("rejects non-MP4 content", async () => {
    const raw = Buffer.alloc(64, 1)
    const b = baselineFor(raw, "youtube-upload-shorts")
    r2.put(b, raw, BUCKET)
    await expect(createR2ExecutorReader(options()).retrieveVerified(b)).rejects.toThrow("not_mp4")
  })

  it("classifies missing media and credential failures without retrying", async () => {
    const reader = createR2ExecutorReader(options())
    await expect(reader.retrieveVerified(baseline)).rejects.toThrow("media_missing")
    const wrong = createR2ExecutorReader(options({ ...read, secretAccessKey: "x".repeat(40) }))
    await expect(wrong.retrieveVerified(baseline)).rejects.toThrow("credential_rejected")
    r2.expired.add(read.accessKeyId)
    await expect(reader.retrieveVerified(baseline)).rejects.toThrow("credential_expired")
    expect(r2.calls).toHaveLength(3)
    expect(() => createR2ExecutorReader(options({ ...read, expiresAt: new Date(NOW).toISOString() }))).toThrow("credential_expired")
  })

  it("bounds retries for transient failures", async () => {
    r2.put(baseline, bytes, BUCKET)
    const reader = createR2ExecutorReader(options())
    r2.faults.push(503, "truncate")
    expect((await reader.retrieveVerified(baseline)).bytes.byteLength).toBe(4096)
    r2.calls.length = 0
    r2.faults.push("network", 500, 429, 502)
    await expect(reader.retrieveVerified(baseline)).rejects.toMatchObject({ code: "retry_exhausted", attempts: 3 })
    expect(r2.calls).toHaveLength(3)
    expect(() => createR2ExecutorReader(options(read, { retry: { maxAttempts: 9, baseDelayMs: 1, timeoutMs: 1 } }))).toThrow("retry_policy_invalid")
  })

  it("issues a short-lived create-only upload grant", () => {
    const writer = createR2StagingWriter(options(write))
    const grant = writer.createUploadGrant(baseline)
    expect(grant.url.startsWith(`${R11_BINDINGS.production.endpoint}/${BUCKET}/${baseline.objectKey}?`)).toBe(true)
    expect(grant.headers["if-none-match"]).toBe("*")
    expect(grant.url).not.toContain(write.secretAccessKey)
    expect(() => writer.createUploadGrant(baseline, 3600)).toThrow("grant_expiry_invalid")
  })

  it("refuses to move media through Vercel", () => {
    expect(() => createR2ExecutorReader(options(read, { runtimeEnv: { VERCEL: "1" } }))).toThrow("vercel_media_transfer_forbidden")
  })

  it("exposes the shared staging contract and preserves existing providers", async () => {
    const store = createStorageProvider({
      provider: "cloudflare-r2",
      options: options(write),
      baselineFor: async (key): Promise<ApprovedMediaBaseline | null> => (key === baseline.objectKey ? baseline : null),
    })
    const staged = await store.stage({ articleId: "article", kind: "long-form", objectKey: baseline.objectKey, bytes, expectedSha256: baseline.approvedSha256 })
    expect(staged.ok).toBe(true)
    expect((await store.verify(baseline.objectKey, baseline.approvedSha256)).ok).toBe(true)
    expect(await store.list("article")).toHaveLength(1)
    expect((await store.readBytes(baseline.objectKey))?.byteLength).toBe(4096)
    expect(STORAGE_PROVIDERS).toEqual(["memory", "mock-r2", "supabase-video-masters", "cloudflare-r2"])
    expect(createStorageProvider({ provider: "memory" })).toBeInstanceOf(InMemoryMediaStagingStore)
    expect(createStorageProvider({ provider: "mock-r2" })).toBeInstanceOf(MockR2MediaStagingStore)
  })
})

describe("EV-R11 credentials and isolation", () => {
  const db = (ref: string) => `postgresql://ev_r11_executor.${ref}:fixture@aws-0-ap-southeast-2.pooler.supabase.com:5432/postgres`

  it("binds each environment to its own bucket and database", () => {
    expect(parseDatabaseTarget(db(R11_BINDINGS.preview.databaseProjectRef), "preview").port).toBe(5432)
    expect(() => parseDatabaseTarget(db(R11_BINDINGS.production.databaseProjectRef), "preview")).toThrow("database_binding_rejected")
    expect(() => parseDatabaseTarget(db(R11_BINDINGS.preview.databaseProjectRef), "production")).toThrow("database_binding_rejected")
    expect(() => parseDatabaseTarget(db(R11_BINDINGS.preview.databaseProjectRef).replace(":5432", ":6543"), "preview")).toThrow()
    expect(() => parseDatabaseTarget(db(R11_BINDINGS.preview.databaseProjectRef).replace("ev_r11_executor", "postgres"), "preview")).toThrow()
    expect(() => parseDatabaseTarget(`${db(R11_BINDINGS.preview.databaseProjectRef)}?sslmode=require`, "preview")).toThrow("database_binding_rejected")
    expect(R11_BINDINGS.preview.bucket).not.toBe(R11_BINDINGS.production.bucket)
    expect(() =>
      createR2ExecutorReader({
        environment: "preview",
        credential: fixtureCredential("executor-read", BUCKET, LATER),
        request: fetch,
        now: () => NOW,
        runtimeEnv: {},
      }),
    ).toThrow("credential_invalid")
  })

  it("keeps staging credentials out of the executor", () => {
    const env = {
      [R11_SECRET_NAMES.databaseUrl]: db(R11_BINDINGS.preview.databaseProjectRef),
      [R11_SECRET_NAMES.oauthClient]: JSON.stringify({ installed: { client_id: "id", client_secret: "fixture" } }),
      [R11_SECRET_NAMES.oauthToken]: JSON.stringify({ refresh_token: "fixture" }),
    }
    expect(loadExecutorSecrets(env, "preview").r2.role).toBe("executor-read")
    expect(() => loadExecutorSecrets({ ...env, [R11_SECRET_NAMES.stagingAccessKeyId]: "x" }, "preview")).toThrow("staging_credential_in_executor")
    const read = fixtureCredential("executor-read", BUCKET, LATER)
    expect(() => assertSeparateCredentials(read, { ...read, role: "staging-write" })).toThrow("credential_reuse")
  })

  it("leaves website, newsletter and social publication independent of the executor", () => {
    for (const file of ["app/api/cron/publish-scheduled/route.ts", "lib/publishing/publish-due-articles.ts"]) {
      const source = readFileSync(path.join(repo, file), "utf8")
      expect(source).not.toMatch(/ev-r11|cloud-executor|youtube-upload/)
    }
    expect(readFileSync(path.join(repo, "app/api/ai/jobs/run/route.ts"), "utf8")).toContain('notIn: ["youtube-upload-long", "youtube-upload-shorts"]')
  })

  it("restricts outbound requests", async () => {
    const request = allowlistedRequest(["https://oauth2.googleapis.com"], async () => new Response("ok"))
    await expect(request("https://example.com/", { redirect: "error" })).rejects.toThrow("network_policy")
    await expect(request("https://oauth2.googleapis.com/token", {})).rejects.toThrow("network_policy")
    expect((await request("https://oauth2.googleapis.com/token", { redirect: "error" })).ok).toBe(true)
  })
})

describe("EV-R11 scheduling, audit and activation", () => {
  it("enforces scheduling boundaries", () => {
    const at = (ms: number) => new Date(NOW + ms).toISOString()
    expect(scheduleWindow(at(15 * 60_000), NOW)).toBe("window_closed")
    expect(scheduleWindow(at(15 * 60_000 + 1), NOW)).toBe("open")
    expect(scheduleWindow(at(24 * 3_600_000), NOW)).toBe("open")
    expect(scheduleWindow(at(24 * 3_600_000 + 1), NOW)).toBe("too_early")
    expect(scheduleWindow(at(-1), NOW)).toBe("window_closed")
    expect(scheduleWindow("2026-12-29T10:30:00+10:30", NOW)).toBe("invalid")
  })

  it("drops unexpected audit values", () => {
    const log = new AuditLog("run-1", "preview", () => NOW)
    const event = log.record("media", "Bearer secret value", { jobId: "postgresql://u:p@h", sha256: "nope" })
    expect(JSON.stringify(event)).not.toMatch(/secret|postgresql|nope/)
  })

  it("keeps live execution on hold", () => {
    expect(R11_LIVE_ACTIVATION).toEqual({ preview: false, production: false })
    const env = { GITHUB_ACTIONS: "true", GITHUB_REF: "refs/heads/main", GITHUB_RUN_ATTEMPT: "1", EV_R11_EXECUTOR_ENABLED: "1" }
    expect(checkLiveGate(env, "production")).toBe("activation_on_hold")
    const workflow = readFileSync(path.join(repo, ".github/workflows/ev-r11-youtube-executor.yml"), "utf8")
    expect(workflow).toContain("if: ${{ false }}")
    expect(workflow).not.toMatch(/^\s*(schedule|push|pull_request|pull_request_target):/m)
    expect(workflow).not.toContain("STAGING")
    const previewWorkflow = readFileSync(path.join(repo, ".github/workflows/ev-r11-preview-verify.yml"), "utf8")
    expect(previewWorkflow).toContain("ev-r11-youtube-preview")
    expect(previewWorkflow).not.toContain("videos.insert")
    expect(previewWorkflow).not.toContain("ev-r11-youtube-production")
    const executorJob = previewWorkflow.split("staging-fixture:")[0]
    expect(executorJob).not.toContain("EV_R11_R2_STAGING_ACCESS_KEY_ID")
    const run = spawnSync(path.join(repo, "node_modules/.bin/tsx"), ["ops/ev-r11/run-executor.ts", "production"], { cwd: repo, encoding: "utf8", env: { ...process.env, ...env } })
    expect(run.status).toBe(1)
    expect(run.stderr).toContain("activation_on_hold")
  }, 30_000)
})
