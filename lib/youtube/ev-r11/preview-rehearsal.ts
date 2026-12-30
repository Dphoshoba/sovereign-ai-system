/**
 * Preview dispatch rehearsal inside one transaction that always rolls back.
 *
 * It runs the real queue, claim, reservation, dispatch, audit and observation
 * code. The upload port is an in-process function with no network transport.
 */

import { createHash, randomBytes } from "node:crypto"
import { dispatch } from "../cloud-executor/approved-dispatch"
import { observe } from "../cloud-executor/isolated-runner"
import { queuePass, type Approved, type Host, type Query } from "../cloud-executor/queue-pass"
import { permanentReservation } from "../cloud-executor/reservation"
import type { YoutubeWorkerStore } from "../worker/media-worker"
import { AuditLog } from "./audit"
import { R11_PREVIEW_BUCKET } from "./evidence"
import { R11_LOCK_ID, scheduleWindow } from "./executor"
import { validateApprovedBaseline, type ApprovedMediaBaseline } from "./integrity"
import { R11_DESTINATION_CHANNEL_ID } from "./readonly-youtube"
import { verifyReviewRecord } from "./review-store"

function expect(condition: unknown, code: string): asserts condition {
  if (!condition) throw new Error(code)
}

const sha256 = (bytes: Uint8Array) => createHash("sha256").update(bytes).digest("hex")
const sqlState = (error: unknown) => (error as { code?: string })?.code

export async function rehearseAdvisoryLock(a: Query, b: Query): Promise<void> {
  const take = async (q: Query) => (await q(`SELECT pg_try_advisory_lock(${R11_LOCK_ID}) AS held`, [])).rows[0]?.held === true
  const give = (q: Query) => q(`SELECT pg_advisory_unlock(${R11_LOCK_ID})`, [])
  expect(await take(a), "advisory_lock_unavailable")
  try {
    const stolen = await take(b)
    if (stolen) await give(b)
    expect(!stolen, "advisory_lock_not_exclusive")
  } finally {
    await give(a)
  }
  expect(await take(b), "advisory_lock_not_released")
  await give(b)
}

async function failureOf(q: Query, sql: string, params: unknown[]): Promise<string> {
  await q("SAVEPOINT probe", [])
  try {
    await q(sql, params)
    return "accepted"
  } catch (error) {
    return String(sqlState(error))
  } finally {
    await q("ROLLBACK TO SAVEPOINT probe", [])
  }
}

async function rolledBack<T>(q: Query, fn: () => Promise<T>): Promise<T> {
  await q("BEGIN", [])
  try {
    await q("SET LOCAL TIME ZONE 'UTC'", [])
    await q("SET LOCAL lock_timeout = '5s'", [])
    await q("SET LOCAL idle_in_transaction_session_timeout = '60s'", [])
    return await fn()
  } finally {
    await q("ROLLBACK", [])
  }
}

/** Exercise the executor's real grants and policies on the public tables. */
export async function rehearseExecutorGrants(a: Query, b: Query, now: number): Promise<void> {
  const nonce = randomBytes(8).toString("hex")
  const at = new Date(now).toISOString()
  const approval: Approved = {
    jobId: `ev-r11-rehearsal-${nonce}`, postId: "none", articleId: `ev-r11-rehearsal-${nonce}`, kind: "youtube-upload-long",
    packageFingerprint: nonce, channelId: R11_DESTINATION_CHANNEL_ID, objectKey: "", approvedSha256: sha256(Buffer.from(nonce)),
    title: "SIMULATED", description: "", publishAt: at,
  }
  const key = `${R11_DESTINATION_CHANNEL_ID}/${approval.approvedSha256}`
  const reserveOn = (q: Query) =>
    permanentReservation((fn) =>
      fn({
        lockCurrent: async () => ({ approval, existingVideoId: null }),
        aiJob: {
          create: ({ data }) =>
            q(`INSERT INTO public."AiJob" (id,type,status,payload,"createdAt","updatedAt","scheduledAt") VALUES ($1,$2,$3,$4,$5,$5,$5)`, [data.id, data.type, data.status, JSON.stringify(data.payload), at]),
        },
      }),
    )(key, approval, nonce)
  const reservationId = `ev09-${sha256(Buffer.from(key))}`

  await rolledBack(a, async () => {
    expect(await reserveOn(a), "reservation_insert_failed")
    const insert = `INSERT INTO public."AiJob" (id,type,status,payload,"createdAt","updatedAt","scheduledAt") VALUES ($1,$2,$3,'{}',$4,$4,$4)`
    expect((await failureOf(a, insert, [reservationId, "ev09-reservation", "reserved", at])) === "23505", "duplicate_reservation_accepted")
    expect((await failureOf(a, insert, [`${approval.jobId}-x`, "youtube-upload-long", "queued", at])) === "42501", "job_insert_not_denied")
    expect((await failureOf(a, insert, [`${approval.jobId}-x`, "ev-r11-review", "approved", at])) === "42501", "review_insert_not_denied")
    expect((await failureOf(a, `DELETE FROM public."AiJob" WHERE id=$1`, [reservationId])) === "42501", "delete_not_denied")
    const moved = await a(`UPDATE public."AiJob" SET status='running' WHERE id=$1`, [reservationId])
    expect(moved.rowCount === 0, "reservation_update_not_denied")
    const claim = await a(`UPDATE public."AiJob" SET status='running',"claimedBy"=$1,"claimedAt"=$2,"updatedAt"=$2 WHERE payload->>'executor'='EV-OPS-09' AND id=$3 AND type=$4 AND status='queued' AND "scheduledAt"<=$2 AND result IS NULL`, [nonce, at, approval.jobId, approval.kind])
    expect(claim.rowCount === 0, "claim_statement_unexpected")
    const audit = new AuditLog(`rehearsal-${nonce}`, "preview", () => now)
    audit.record("rehearsal", "simulated")
    await audit.flush(a)
    const raced = await rolledBack(b, async () => {
      await b("SET LOCAL lock_timeout = '500ms'", [])
      return reserveOn(b).then(() => "accepted", sqlState)
    })
    expect(raced === "55P03", "concurrent_reservation_not_blocked")
  })
  const left = await a(`SELECT count(*)::int AS n FROM public."AiJob" WHERE id=$1`, [reservationId])
  expect(left.rows[0]?.n === 0, "reservation_left_behind")
}

/** Map the queue's own transactions onto savepoints of the outer transaction. */
function nested(q: Query): Query {
  return async (sql, params) => {
    if (/^BEGIN\b/i.test(sql)) return q("SAVEPOINT dispatch", [])
    if (/^COMMIT\b/i.test(sql)) return q("RELEASE SAVEPOINT dispatch", [])
    if (/^ROLLBACK\b/i.test(sql)) {
      await q("ROLLBACK TO SAVEPOINT dispatch", [])
      return q("RELEASE SAVEPOINT dispatch", [])
    }
    if (/^\s*(END|ABORT|START)\b/i.test(sql)) throw new Error("transaction_control_refused")
    return q(sql, params)
  }
}

function syntheticMedia(tag: string): Buffer {
  const bytes = Buffer.concat([Buffer.alloc(16), Buffer.from(`SIMULATED ${tag}`), Buffer.alloc(4096, 1)])
  bytes.writeUInt32BE(24, 0)
  bytes.write("ftypisom", 4, "latin1")
  return bytes
}

export type RehearsalOptions = {
  now: number
  /** Channel confirmed by the connected read-only check, or null when that check is blocked. */
  channelId: string | null
  /**
   * Seed the public tables before dispatch and run dispatch under the executor
   * role. Only an owner session inside the outer transaction can do this.
   */
  ownerSeeded?: boolean
}

export async function rehearseDispatch(outer: Query, options: RehearsalOptions): Promise<Record<string, string | boolean>> {
  const { now } = options
  const nonce = randomBytes(6).toString("hex")
  const articleId = `ev-r11-rehearsal-${nonce}`
  const postId = `${articleId}-post`
  const at = (ms: number) => new Date(now + ms).toISOString()
  const publishAt = at(2 * 3_600_000 + 123)
  expect(scheduleWindow(publishAt, now) === "open", "schedule_window_unexpected")

  const approvals = new Map<string, Approved>()
  const media = new Map<string, Buffer>()
  const forged: { id: string; record: Parameters<typeof verifyReviewRecord>[1] }[] = []
  const add = (name: string, kind: Approved["kind"], bytes = syntheticMedia(`${nonce}-${name}`)): Approved => {
    const article = name === "long" || name === "short" ? articleId : `${articleId}-${name}`
    const baseline: ApprovedMediaBaseline = {
      kind, articleId: article, objectKey: `youtube-masters/${article}/${kind === "youtube-upload-long" ? "long" : "shorts"}.mp4`,
      approvedSha256: sha256(bytes), byteLength: bytes.byteLength, contentType: "video/mp4", baselineSource: "ev-r11-rehearsal/simulated",
    }
    expect(validateApprovedBaseline(baseline).ok, "manifest_rejected")
    expect(!validateApprovedBaseline({ ...baseline, approvedSha256: "" }).ok, "unapproved_manifest_accepted")
    const a: Approved = { jobId: `${articleId}-${name}`, postId: `${postId}-${name}`, articleId: article, kind, channelId: R11_DESTINATION_CHANNEL_ID, packageFingerprint: nonce, objectKey: baseline.objectKey, approvedSha256: baseline.approvedSha256, title: "SIMULATED", description: "SIMULATED https://www.echoesandvisions.com", publishAt }
    const unsigned = { envelope: { approval: a, validFrom: at(-60_000), validUntil: publishAt, signature: Buffer.alloc(64).toString("base64") }, media: { jobId: a.jobId, environment: "preview", bucket: R11_PREVIEW_BUCKET, baseline, signature: Buffer.alloc(64).toString("base64") } }
    forged.push({ id: a.jobId, record: unsigned })
    approvals.set(a.jobId, a)
    media.set(a.objectKey, bytes)
    return a
  }
  const notDue = add("future", "youtube-upload-long")
  const unapproved = add("unapproved", "youtube-upload-shorts")
  const broken = add("broken", "youtube-upload-shorts")
  const long = add("long", "youtube-upload-long")
  const short = add("short", "youtube-upload-shorts")
  const duplicate: Approved = { ...long, jobId: `${articleId}-duplicate` }
  approvals.set(duplicate.jobId, duplicate)
  const lost = add("lost", "youtube-upload-long")
  media.set(broken.objectKey, syntheticMedia(`${nonce}-tampered`))

  for (const r of forged) {
    expect((await verifyReviewRecord(r.id, r.record, { environment: "preview", bucket: R11_PREVIEW_BUCKET }, () => now)) === null, "forged_review_accepted")
  }

  const asExecutor = async () => {
    if (options.ownerSeeded) await outer("SET LOCAL ROLE ev_r11_executor", [])
  }
  const asSeeder = async () => {
    if (options.ownerSeeded) await outer("RESET ROLE", [])
  }
  let tick = 0
  const seed = async (a: Approved, offset?: number) => {
    await asSeeder()
    await outer(`INSERT INTO "YouTubePost"(id,title,description,"articleId","scheduledFor","createdAt","updatedAt") VALUES ($1,'SIMULATED','SIMULATED',$2,$3,$4,$4) ON CONFLICT (id) DO NOTHING`, [a.postId, a.articleId, a.publishAt, at(0)])
    const payload = { executor: "EV-OPS-09", authorised: true, articleId: a.articleId, youtubePostId: a.postId, packageFingerprint: a.packageFingerprint }
    await outer(`INSERT INTO "AiJob"(id,type,status,payload,"scheduledAt","createdAt","updatedAt") VALUES ($1,$2,'queued',$3,$4,$5,$5)`, [a.jobId, a.kind, JSON.stringify(payload), at(offset ?? -60_000 + tick++), at(0)])
    await asExecutor()
  }

  const sent: { jobId: string; id: string; publishAt: string; sha256: string }[] = []
  let loseNext = false
  const refresh: Host["refresh"] = async () => ({
    channelId: options.channelId ?? R11_DESTINATION_CHANNEL_ID,
    uploadPrivate: async (a, bytes) => {
      const id = `SIM${String(sent.length).padStart(8, "0")}`
      sent.push({ jobId: a.jobId, id, publishAt: a.publishAt, sha256: sha256(bytes) })
      if (loseNext) throw new Error("simulated_loss")
      return { id, channelId: a.channelId, privacyStatus: "private", publishAt: a.publishAt }
    },
  })
  const events: string[] = []
  const audit = new AuditLog(`rehearsal-${nonce}`, "preview", () => now, (e) => events.push(e.code))
  const q = nested(outer)
  const review: Host["review"] = async (id) => (id === unapproved.jobId ? null : approvals.get(id) ?? null)
  const pass = async () => {
    const results = await queuePass({ query: q, now: () => now, review, refresh, media: { readBytes: async (key) => media.get(key) ?? null } })
    for (const r of results) audit.record("rehearsal", `simulated_${r.code}`, { jobId: r.id, kind: approvals.get(r.id)?.kind, publishAt })
    await audit.flush(q)
    return Object.fromEntries(results.map((r) => [r.id, r.code]))
  }

  await rolledBack(outer, async () => {
    if (options.ownerSeeded) {
      const others = await outer(`SELECT count(*)::int AS n FROM "AiJob" WHERE payload->>'executor'='EV-OPS-09' OR type='ev09-reservation'`, [])
      expect(others.rows[0]?.n === 0, "other_executor_jobs_present")
    } else {
      await outer("SET LOCAL search_path = pg_temp", [])
      await outer(`CREATE TEMP TABLE "AiJob" (LIKE public."AiJob" INCLUDING ALL) ON COMMIT DROP`, [])
      await outer(`CREATE TEMP TABLE "YouTubePost" (LIKE public."YouTubePost" INCLUDING ALL) ON COMMIT DROP`, [])
      // The executor role cannot read OperationalEvent, so it cannot copy it.
      await outer(`CREATE TEMP TABLE "OperationalEvent"(id TEXT PRIMARY KEY,type TEXT NOT NULL,source TEXT NOT NULL,title TEXT NOT NULL,severity TEXT NOT NULL,status TEXT NOT NULL,"entityType" TEXT,"entityId" TEXT,payload JSONB,"createdAt" TIMESTAMP(3) NOT NULL,"updatedAt" TIMESTAMP(3) NOT NULL) ON COMMIT DROP`, [])
      const shadow = await outer(`SELECT count(*)::int AS n FROM pg_class WHERE oid IN ('"AiJob"'::regclass,'"YouTubePost"'::regclass,'"OperationalEvent"'::regclass) AND relnamespace = pg_my_temp_schema()`, [])
      expect(shadow.rows[0]?.n === 3, "shadow_tables_missing")
    }
    await seed(notDue, 60_000)
    for (const a of [unapproved, broken, long, short]) await seed(a)

    // A stale second claimant reads `queued` after another owner has claimed.
    await outer("SAVEPOINT race", [])
    const stale = (await outer(`SELECT * FROM "AiJob" WHERE id=$1`, [long.jobId])).rows[0]
    const claimSql = `UPDATE "AiJob" SET status='running',"claimedBy"=$1,"claimedAt"=$2,"updatedAt"=$2 WHERE payload->>'executor'='EV-OPS-09' AND id=$3 AND type=$4 AND status='queued' AND "scheduledAt"<=$2 AND result IS NULL`
    expect((await outer(claimSql, ["first", at(0), long.jobId, long.kind])).rowCount === 1, "claim_failed")
    const store = {
      aiJob: {
        findFirst: async () => stale,
        updateMany: async ({ data }: { data: { claimedBy: string } }) => ({ count: (await outer(claimSql, [data.claimedBy, at(0), long.jobId, long.kind])).rowCount ?? 0 }),
      },
    } as unknown as YoutubeWorkerStore
    const lostRace = await dispatch(long.jobId, { store, approved: review, reserve: async () => false, media: { readBytes: async () => null }, refresh, now: () => now })
    expect(lostRace === "lost_race", "duplicate_claim_accepted")
    await outer("ROLLBACK TO SAVEPOINT race", [])

    const first = await pass()
    expect(!(notDue.jobId in first), "eligibility_failed")
    expect(first[unapproved.jobId] === "review_missing", "unapproved_media_accepted")
    expect(first[broken.jobId] === "media_mismatch", "mismatch_accepted")
    expect(first[long.jobId] === "scheduled_accepted", `long_${first[long.jobId]}`)
    expect(first[short.jobId] === "scheduled_accepted", `short_${first[short.jobId]}`)
    expect(sent.length === 2 && sent[0].sha256 === long.approvedSha256 && sent[1].sha256 === short.approvedSha256, "dispatch_media_unexpected")
    for (const [a, column] of [[long, '"youtubeVideoId"'], [short, '"shortsVideoId"']] as const) {
      const row = (await outer(`SELECT j.result, p.${column} AS video FROM "AiJob" j JOIN "YouTubePost" p ON p.id=$2 WHERE j.id=$1`, [a.jobId, a.postId])).rows[0]
      const result = row?.result as { receipt: { id: string; channelId: string; privacyStatus: string; publishAt: string } }
      const upload = sent.find((s) => s.jobId === a.jobId)!
      expect(result.receipt.publishAt === publishAt && upload.publishAt === publishAt && row.video === upload.id, "publish_at_changed")
      const seen = observe(result.receipt, { id: upload.id, snippet: { channelId: R11_DESTINATION_CHANNEL_ID }, status: { privacyStatus: "private", publishAt, uploadStatus: "processed" } }, now)
      expect(seen === "scheduled_processed", "observation_failed")
      const saved = await outer(`UPDATE "AiJob" SET result=$1,"updatedAt"=$2 WHERE id=$3 AND status='completed' AND result=$4 AND payload->>'executor'='EV-OPS-09'`, [JSON.stringify({ ...result, observation: seen }), at(0), a.jobId, JSON.stringify(result)])
      expect(saved.rowCount === 1, "observation_not_saved")
    }

    await seed(duplicate)
    expect((await pass())[duplicate.jobId] === "reservation_blocked" && sent.length === 2, "duplicate_dispatch_accepted")

    loseNext = true
    await seed(lost)
    expect((await pass())[lost.jobId] === "reconcile_required", "lost_response_not_held")
    expect(!((await pass())[lost.jobId]) && (sent.length as number) === 3, "lost_response_resubmitted")
    expect(events.length >= 6, "audit_missing")
    await asSeeder()
  })

  if (!options.ownerSeeded) {
    const left = await outer(`SELECT count(*)::int AS n FROM pg_class WHERE relnamespace = pg_my_temp_schema()`, [])
    expect(left.rows[0]?.n === 0, "shadow_tables_left_behind")
  } else {
    const left = await outer(`SELECT count(*)::int AS n FROM "AiJob" WHERE id LIKE 'ev-r11-rehearsal-%' OR payload->>'jobId' LIKE 'ev-r11-rehearsal-%'`, [])
    expect(left.rows[0]?.n === 0, "rehearsal_rows_left_behind")
  }

  return {
    tables: options.ownerSeeded ? "public_tables_rolled_back" : "session_temp_copies_rolled_back",
    identity: options.channelId ? "connected_readonly_channel" : "simulated_channel",
    media: "in_memory_synthetic",
    upload: "SIMULATED",
    live_upload_calls: "0",
  }
}
