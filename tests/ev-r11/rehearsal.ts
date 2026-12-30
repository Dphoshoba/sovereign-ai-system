/**
 * EV-R11 end-to-end rehearsal against disposable PostgreSQL, a fixture R2
 * endpoint and a simulated YouTube API. No network access and no publication.
 */

import assert from "node:assert/strict"
import { generateKeyPairSync, sign, verify } from "node:crypto"
import { mkdtempSync, readdirSync, readFileSync } from "node:fs"
import Module from "node:module"
import path from "node:path"
import { Client } from "pg"
import { baselineFor, FakeR2, fixtureCredential, mp4Fixture } from "./fake-r2"

const keypair = generateKeyPairSync("ed25519")
// Swap the pinned public key inside this rehearsal process only.
const reviewPath = require.resolve("../../lib/youtube/cloud-executor/signed-review.js")
const original = readFileSync(reviewPath, "utf8")
const patched = original.replace(/-----BEGIN PUBLIC KEY-----[\s\S]*?-----END PUBLIC KEY-----/, keypair.publicKey.export({ type: "spki", format: "pem" }).toString().trim())
assert.notEqual(original, patched)
const testModule = new Module(reviewPath) as Module & { _compile: (src: string, file: string) => void }
testModule.filename = reviewPath
testModule._compile(patched, reviewPath)
require.cache[reviewPath] = testModule

/* eslint-disable @typescript-eslint/no-require-imports */
const { runExecutorTick } = require("../../lib/youtube/ev-r11/executor") as typeof import("../../lib/youtube/ev-r11/executor")
const { queuePass } = require("../../lib/youtube/cloud-executor/queue-pass") as typeof import("../../lib/youtube/cloud-executor/queue-pass")
const { provider } = require("../../lib/youtube/cloud-executor/scheduled-provider") as typeof import("../../lib/youtube/cloud-executor/scheduled-provider")
const { assertExecutorDatabase, R11_DATABASE_ROLE_SQL } = require("../../lib/youtube/ev-r11/database-guard") as typeof import("../../lib/youtube/ev-r11/database-guard")
const { attestationFields, reviewRowId } = require("../../lib/youtube/ev-r11/review-store") as typeof import("../../lib/youtube/ev-r11/review-store")
const { createR2StagingWriter, createR2ExecutorReader } = require("../../lib/youtube/ev-r11/r2-storage") as typeof import("../../lib/youtube/ev-r11/r2-storage")
const { R11_PRODUCTION_BUCKET: BUCKET, DIRECTOR_R2_EVIDENCE } = require("../../lib/youtube/ev-r11/evidence") as typeof import("../../lib/youtube/ev-r11/evidence")
const { enqueueApprovedPackage, revokeApproval } = require("../../lib/youtube/ev-r11/enqueue") as typeof import("../../lib/youtube/ev-r11/enqueue")
/* eslint-enable @typescript-eslint/no-require-imports */

type Baseline = import("../../lib/youtube/ev-r11/integrity").ApprovedMediaBaseline
type Host = import("../../lib/youtube/ev-r11/executor").ExecutorHost

const CHANNEL = "UCmbd1bGgHpnV7RNXd6qG5hg"
const tmp = process.argv[2]
const port = Number(process.argv[3])
const password = readFileSync(path.join(tmp, "pass"), "utf8").trim()
const mediaRoot = mkdtempSync(path.join(tmp, "media-"))
const connect = async (user: string) => {
  const c = new Client({ host: "127.0.0.1", port, user, database: "postgres", password, ssl: false })
  await c.connect()
  return c
}
const q = (c: Client) => (sql: string, params: unknown[]) => c.query(sql, params)

const clock = Date.now()
const iso = (offset: number) => new Date(clock + offset).toISOString()
const HOUR = 3_600_000
const read = fixtureCredential("executor-read", BUCKET, iso(48 * HOUR))
const write = fixtureCredential("staging-write", BUCKET, iso(48 * HOUR))
const oauth = { client_id: "357062661911-34258jpipbtmojhumj7cnvhhqq5p1bm0.apps.googleusercontent.com", client_secret: "fixture", refresh_token: "fixture" }

class FakeYouTube {
  uploads: { id: string; publishAt: string; size: number }[] = []
  tokenStatus = 200
  tokenFaults = 0
  loseResponse = false
  readonly request: typeof fetch = async (input, init = {}) => {
    const url = String(input)
    if (url === "https://oauth2.googleapis.com/token") {
      if (this.tokenFaults > 0) {
        this.tokenFaults--
        return new Response("", { status: 503 })
      }
      if (this.tokenStatus !== 200) return Response.json({ error: "invalid_grant" }, { status: this.tokenStatus })
      return Response.json({ access_token: "fixture", token_type: "Bearer", scope: "https://www.googleapis.com/auth/youtube.readonly https://www.googleapis.com/auth/youtube.upload" })
    }
    if (url.includes("/channels?")) return Response.json({ items: [{ id: CHANNEL, snippet: { title: "The Automation Architect", customUrl: "@AutomationArchitectLab" } }] })
    if (url.startsWith("https://www.googleapis.com/youtube/v3/videos?")) {
      const ids = new URL(url).searchParams.get("id")!.split(",")
      return Response.json({ items: this.uploads.filter((u) => ids.includes(u.id)).map((u) => ({ id: u.id, snippet: { channelId: CHANNEL }, status: { privacyStatus: "private", publishAt: u.publishAt, uploadStatus: "processed" } })) })
    }
    assert(url.startsWith("https://www.googleapis.com/upload/youtube/v3/videos?"))
    const body = init.body as Blob
    const meta = JSON.parse((await body.slice(0, 1024).text()).split("\r\n")[3])
    assert.equal(meta.status.privacyStatus, "private")
    const id = `vid${String(this.uploads.length).padStart(8, "0")}`
    this.uploads.push({ id, publishAt: meta.status.publishAt, size: body.size })
    if (this.loseResponse) throw new Error("simulated loss")
    return Response.json({ id, snippet: { channelId: CHANNEL }, status: meta.status })
  }
}

function signedRecord(jobId: string, b: Baseline, publishAt: string, environment = "production") {
  const approval = { jobId, postId: `post-${b.articleId}`, articleId: b.articleId, kind: b.kind, channelId: CHANNEL, packageFingerprint: "fp", objectKey: b.objectKey, approvedSha256: b.approvedSha256, title: "Fixture", description: "Fixture https://www.echoesandvisions.com", publishAt }
  const validFrom = iso(-HOUR)
  const validUntil = publishAt
  const signWith = (domain: string, fields: unknown[]) => sign(null, Buffer.from(domain + "\n" + JSON.stringify(fields)), keypair.privateKey).toString("base64")
  const media = { jobId, environment, bucket: BUCKET, baseline: b }
  return {
    envelope: { approval, validFrom, validUntil, signature: signWith("EV-OPS-09/private-then-public/v1", [...Object.values(approval), validFrom, validUntil]) },
    media: { ...media, signature: signWith("EV-R11/media-attestation/v1", attestationFields(media)) },
  }
}

async function main() {
  const admin = await connect("ev11")
  await admin.query(`
    CREATE TABLE "AiJob"(id TEXT PRIMARY KEY,type TEXT NOT NULL,status TEXT NOT NULL DEFAULT 'queued',payload JSONB,result JSONB,error TEXT,attempts INT NOT NULL DEFAULT 0,
      "scheduledAt" TIMESTAMP(3) NOT NULL DEFAULT now(),"startedAt" TIMESTAMP(3),"completedAt" TIMESTAMP(3),"claimedBy" TEXT,"claimedAt" TIMESTAMP(3),
      "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now(),"updatedAt" TIMESTAMP(3) NOT NULL);
    CREATE TABLE "YouTubePost"(id TEXT PRIMARY KEY,"articleId" TEXT,"scheduledFor" TIMESTAMP(3),"youtubeVideoId" TEXT,"shortsVideoId" TEXT,"youtubeUrl" TEXT,
      "shortsVideoUrl" TEXT,"shortsUploadUrl" TEXT,"uploadStatus" TEXT,"updatedAt" TIMESTAMP(3) NOT NULL);
    CREATE TABLE "OperationalEvent"(id TEXT PRIMARY KEY,type TEXT NOT NULL,source TEXT NOT NULL,title TEXT NOT NULL,message TEXT,severity TEXT NOT NULL DEFAULT 'info',
      status TEXT NOT NULL DEFAULT 'new',"entityType" TEXT,"entityId" TEXT,payload JSONB,"createdAt" TIMESTAMP(3) NOT NULL DEFAULT now(),"updatedAt" TIMESTAMP(3) NOT NULL);`)
  await assert.rejects(assertExecutorDatabase(q(admin)), /database_role_rejected/)
  await admin.query(R11_DATABASE_ROLE_SQL)
  await admin.query(`ALTER ROLE ev_r11_executor PASSWORD '${password}'`)
  const worker = await connect("ev_r11_executor")
  const second = await connect("ev_r11_executor")
  await assertExecutorDatabase(q(worker))

  let r2: FakeR2
  let yt: FakeYouTube
  let run = 0
  const reset = async () => {
    await admin.query(`TRUNCATE "AiJob","YouTubePost","OperationalEvent"`)
    r2 = new FakeR2([read, write])
    yt = new FakeYouTube()
  }
  const host = (c: Client = worker, extra: Partial<Host> = {}): Host => ({
    environment: "production",
    runId: `rehearsal-${++run}`,
    query: q(c),
    r2: read,
    storageRequest: r2.request,
    googleRequest: yt.request,
    loadOAuth: async () => oauth,
    now: () => clock,
    sleep: async () => undefined,
    tempRoot: mediaRoot,
    ...extra,
  })
  const seed = async (jobId: string, b: Baseline, publishAt = iso(2 * HOUR), record: unknown = signedRecord(jobId, b, publishAt)) => {
    await admin.query(`INSERT INTO "YouTubePost"(id,"articleId","scheduledFor","updatedAt") VALUES ($1,$2,$3,now()) ON CONFLICT (id) DO NOTHING`, [`post-${b.articleId}`, b.articleId, publishAt])
    await admin.query(`INSERT INTO "AiJob"(id,type,status,payload,"scheduledAt","updatedAt") VALUES ($1,$2,'queued',$3,$4,now())`, [jobId, b.kind, { executor: "EV-OPS-09", authorised: true, articleId: b.articleId, youtubePostId: `post-${b.articleId}`, packageFingerprint: "fp" }, iso(-60_000)])
    if (record) await admin.query(`INSERT INTO "AiJob"(id,type,status,payload,"updatedAt") VALUES ($1,'ev-r11-review','approved',$2,now())`, [reviewRowId(jobId), record])
  }
  const status = async (id: string) => (await admin.query(`SELECT status,result FROM "AiJob" WHERE id=$1`, [id])).rows[0]
  const codes = (r: { results: { code: string }[] }) => r.results.map((x) => x.code)
  const pass = (name: string) => {
    assert.deepEqual(readdirSync(mediaRoot), [], "temporary media left behind")
    console.log(`PASS ${name}`)
  }

  const shortBytes = mp4Fixture(5_788_664, 3)
  const short = baselineFor(shortBytes, "youtube-upload-shorts")

  // Long and Shorts with large media.
  await reset()
  {
    const longBytes = mp4Fixture(DIRECTOR_R2_EVIDENCE.retrievedBytes, 5)
    const long = baselineFor(longBytes, "youtube-upload-long")
    const writer = createR2StagingWriter({ environment: "production", credential: write, request: r2!.request, now: () => clock, tempRoot: mediaRoot })
    await writer.stageVerified(long, longBytes)
    await writer.stageVerified(short, shortBytes)
  }
  const long = baselineFor(r2!.objects.get(`/${BUCKET}/youtube-masters/article/long.mp4`)!.bytes, "youtube-upload-long")
  const publishAt = iso(2 * HOUR + 123)
  await admin.query(`INSERT INTO "YouTubePost"(id,"articleId","scheduledFor","updatedAt") VALUES ('post-article','article',$1,now())`, [publishAt])
  await enqueueApprovedPackage(q(admin), "production", signedRecord("long-1", long, publishAt), clock)
  await enqueueApprovedPackage(q(admin), "production", signedRecord("short-1", short, publishAt), clock)
  await assert.rejects(enqueueApprovedPackage(q(admin), "production", signedRecord("long-1", long, publishAt), clock), /enqueue_rejected/)
  await assert.rejects(enqueueApprovedPackage(q(admin), "preview", signedRecord("other", long, publishAt), clock), /approval_rejected/)
  await admin.query(`INSERT INTO "AiJob"(id,type,status,payload,"scheduledAt","updatedAt") VALUES ('website-job','newsletter','queued','{}',$1,now())`, [iso(-60_000)])
  r2!.calls.length = 0
  const first = await runExecutorTick(host())
  assert.deepEqual(codes(first), ["scheduled_accepted", "scheduled_accepted"], JSON.stringify(first.results))
  assert.equal(yt!.uploads.length, 2)
  assert(yt!.uploads.every((u) => u.publishAt === publishAt))
  assert(yt!.uploads[0].size > DIRECTOR_R2_EVIDENCE.retrievedBytes)
  assert(r2!.calls.every((c) => c.method === "GET"))
  const post = (await admin.query(`SELECT * FROM "YouTubePost"`)).rows[0]
  assert.equal(post.youtubeVideoId, yt!.uploads[0].id)
  assert.equal(post.shortsVideoId, yt!.uploads[1].id)
  assert.equal((await status("website-job")).status, "queued")
  pass("YouTube Long and Shorts scheduled at the exact approved publishAt")
  pass(`large media retrieval of ${DIRECTOR_R2_EVIDENCE.retrievedBytes} bytes`)

  const audit = (await admin.query(`SELECT payload FROM "OperationalEvent" ORDER BY (payload->>'seq')::int`)).rows.map((r) => r.payload)
  assert.equal(audit.length, first.audit.length)
  assert(audit.some((e) => e.event === "media" && e.code === "verified" && e.sha256 === long.approvedSha256))
  const auditText = JSON.stringify(audit)
  for (const secret of [read.secretAccessKey, read.accessKeyId, "fixture", password]) assert(!auditText.includes(secret))
  pass("structured audit reporting without secrets")

  const again = await runExecutorTick(host())
  assert.deepEqual(codes(again), ["scheduled_processed", "scheduled_processed"])
  await admin.query(`UPDATE "AiJob" SET status='queued',result=NULL,"claimedBy"=NULL,"claimedAt"=NULL WHERE id='short-1'`)
  const forced = await runExecutorTick(host())
  assert(codes(forced).includes("reservation_blocked"), JSON.stringify(forced.results))
  assert.equal(yt!.uploads.length, 2)
  pass("duplicate execution does not republish")

  await assert.rejects(worker.query(`UPDATE "AiJob" SET status='revoked' WHERE type='ev-r11-review'`).then((r) => { if (r.rowCount === 0) throw new Error("denied") }), /denied/)
  await assert.rejects(worker.query(`INSERT INTO "AiJob"(id,type,status,"updatedAt") VALUES ('x','ev-r11-review','approved',now())`))
  await assert.rejects(worker.query(`DELETE FROM "AiJob"`))
  pass("executor database role cannot alter reviews or delete reservations")

  const failure = async (name: string, expected: string, arrange: () => Partial<Host> | void) => {
    await reset()
    r2.put(short, shortBytes, BUCKET)
    await seed("job", short)
    const extra = arrange() || {}
    const report = await runExecutorTick(host(worker, extra))
    assert.deepEqual(codes(report), [expected], `${name}: ${JSON.stringify(report.results)}`)
    assert.equal(report.ok, false)
    assert.equal(yt.uploads.length, 0)
    pass(name)
  }
  await failure("missing media", "media_missing", () => r2.objects.clear())
  await failure("incorrect storage credentials", "credential_rejected", () => ({ r2: { ...read, secretAccessKey: "w".repeat(40) } }))
  await failure("expired storage credentials", "credential_expired", () => ({ r2: { ...read, expiresAt: iso(-1) } }))
  await failure("provider-expired storage credentials", "credential_expired", () => void r2.expired.add(read.accessKeyId))
  await failure("SHA-256 mismatch", "sha256_mismatch", () => r2.put(short, mp4Fixture(shortBytes.length, 4), BUCKET))
  await failure("retry exhaustion", "retry_exhausted", () => void r2.faults.push(503, "network", 500))
  await failure("revoked YouTube credentials", "auth_failed", () => void (yt.tokenStatus = 400))
  await failure("YouTube auth retry exhaustion", "auth_failed", () => void (yt.tokenFaults = 10))

  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("job", short)
  r2!.faults.push("network")
  yt!.tokenFaults = 1
  const recovered = await runExecutorTick(host())
  assert.deepEqual(codes(recovered), ["scheduled_accepted"])
  assert(recovered.audit.some((e) => e.event === "storage_retry") && recovered.audit.some((e) => e.event === "auth_retry"))
  pass("bounded retries recover from transient failures")

  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("job", short, iso(2 * HOUR), null)
  assert.deepEqual(codes(await runExecutorTick(host())), ["review_missing"])
  const tampered = signedRecord("job", short, iso(2 * HOUR))
  tampered.media.baseline = { ...short, byteLength: short.byteLength + 1 }
  await admin.query(`INSERT INTO "AiJob"(id,type,status,payload,"updatedAt") VALUES ($1,'ev-r11-review','approved',$2,now())`, [reviewRowId("job"), tampered])
  assert.deepEqual(codes(await runExecutorTick(host())), ["review_missing"])
  await admin.query(`UPDATE "AiJob" SET payload=$2 WHERE id=$1`, [reviewRowId("job"), signedRecord("job", short, iso(2 * HOUR), "preview")])
  assert.deepEqual(codes(await runExecutorTick(host())), ["review_missing"])
  await admin.query(`UPDATE "AiJob" SET payload=$2 WHERE id=$1`, [reviewRowId("job"), signedRecord("job", short, iso(2 * HOUR))])
  assert.equal(await revokeApproval(q(admin), "job", clock), true)
  assert.deepEqual(codes(await runExecutorTick(host())), ["review_missing"])
  assert.equal(r2!.calls.length, 0)
  assert.equal((await status("job")).status, "queued")
  pass("missing, tampered, cross-environment and revoked approvals are refused")

  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("job", short)
  const [a, b] = await Promise.all([runExecutorTick(host(worker)), runExecutorTick(host(second))])
  assert.deepEqual([...codes(a), ...codes(b)].sort(), ["busy", "scheduled_accepted"])
  assert.equal(yt!.uploads.length, 1)
  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("job", short)
  const record = signedRecord("job", short, iso(2 * HOUR))
  const reader = createR2ExecutorReader({ environment: "production", credential: read, request: r2!.request, now: () => clock, tempRoot: mediaRoot })
  const race = (c: Client) => queuePass({
    query: q(c),
    now: () => clock,
    review: async () => record.envelope.approval,
    refresh: provider(yt.request, async () => oauth, () => clock),
    media: { readBytes: async () => (await reader.retrieveVerified(short)).bytes },
  })
  await worker.query("SET TIME ZONE 'UTC'")
  await second.query("SET TIME ZONE 'UTC'")
  const raced = (await Promise.all([race(worker), race(second)])).flat().map((r) => r.code)
  assert.equal(raced.filter((c) => c === "scheduled_accepted").length, 1, JSON.stringify(raced))
  assert.equal(yt!.uploads.length, 1)
  pass("concurrent job claiming yields one upload")

  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("job", short)
  await admin.query(`UPDATE "AiJob" SET status='running',"claimedBy"='dead',"claimedAt"=$1 WHERE id='job'`, [iso(-31 * 60_000)])
  assert.deepEqual(codes(await runExecutorTick(host())), ["abandoned_claim"])
  assert.deepEqual(codes(await runExecutorTick(host())), ["hold_for_review"])
  assert.equal(yt!.uploads.length, 0)
  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("job", short)
  yt!.loseResponse = true
  assert.deepEqual(codes(await runExecutorTick(host())), ["reconcile_required"])
  yt!.loseResponse = false
  assert.deepEqual(codes(await runExecutorTick(host())), ["hold_for_review"])
  assert.equal(yt!.uploads.length, 1)
  pass("interrupted execution holds for review without resubmission")

  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("late", short, iso(15 * 60_000))
  assert.deepEqual(codes(await runExecutorTick(host())), ["schedule_window_closed"])
  assert.equal((await status("late")).status, "queued")
  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("early", short, iso(25 * HOUR))
  const early = await runExecutorTick(host())
  assert.deepEqual(codes(early), ["schedule_too_early"])
  assert.equal(early.ok, true)
  await reset()
  r2!.put(short, shortBytes, BUCKET)
  await seed("future", short)
  await admin.query(`UPDATE "AiJob" SET "scheduledAt"=$1 WHERE id='future'`, [iso(60_000)])
  assert.deepEqual(codes(await runExecutorTick(host())), [])
  await admin.query(`UPDATE "AiJob" SET "scheduledAt"=$1 WHERE id='future'`, [iso(-1)])
  let t = clock
  const drifting = await runExecutorTick(host(worker, {
    now: () => t,
    storageRequest: async (input, init) => {
      const response = await r2.request(input, init)
      t = clock + 2 * HOUR - 10 * 60_000
      return response
    },
  }))
  assert.deepEqual(codes(drifting), ["schedule_elapsed"])
  assert.equal(yt!.uploads.length, 0)
  pass("scheduling boundaries prevent early and late publication")

  assert(verify(null, Buffer.from("EV-R11/media-attestation/v1\n" + JSON.stringify(attestationFields(record.media))), keypair.publicKey, Buffer.from(record.media.signature, "base64")))
  pass("temporary file cleanup after every scenario")
  await Promise.all([admin.end(), worker.end(), second.end()])
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
