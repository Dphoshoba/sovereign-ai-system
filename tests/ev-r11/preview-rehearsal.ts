/** Runs the Preview verifier's database checks against disposable PostgreSQL. */

import assert from "node:assert/strict"
import { mkdtempSync, readFileSync } from "node:fs"
import path from "node:path"
import { Client } from "pg"
import { runPreviewVerification } from "../../lib/youtube/ev-r11/preview-verify"
import { rehearseDispatch, rehearseExecutorGrants } from "../../lib/youtube/ev-r11/preview-rehearsal"
import { FakePreview, PREVIEW_DB, previewEnv } from "./fake-preview"

const NOW = Date.parse("2026-12-30T00:00:00.000Z")
const tmp = process.argv[2]
const port = Number(process.argv[3])
const password = readFileSync(path.join(tmp, "pass"), "utf8").trim()
const connect = async (user: string) => {
  const c = new Client({ host: "127.0.0.1", port, user, database: "postgres", password, ssl: false })
  await c.connect()
  return { query: (sql: string, params: unknown[]) => c.query(sql, params), tlsVerified: true, end: () => c.end() }
}

async function main() {
  const admin = await connect("ev11")
  const other = await connect("ev11")
  await admin.query(`CREATE INDEX "AiJob_claimedBy_idx" ON "AiJob"("claimedBy"); TRUNCATE "AiJob","YouTubePost","OperationalEvent"; ALTER TABLE "YouTubePost" ADD title TEXT NOT NULL DEFAULT '', ADD description TEXT NOT NULL DEFAULT '', ADD "createdAt" TIMESTAMP(3) NOT NULL DEFAULT now()`, [])
  await admin.query(`INSERT INTO "AiJob"(id,type,status,payload,"updatedAt") VALUES ('unrelated','newsletter','queued','{}',now())`, [])
  const untouched = async () => {
    const { rows } = await other.query(`SELECT (SELECT string_agg(id||status,',') FROM "AiJob") AS jobs, (SELECT count(*)::int FROM "YouTubePost") AS posts, (SELECT count(*)::int FROM "OperationalEvent") AS events`, [])
    assert.deepEqual(rows[0], { jobs: "unrelatedqueued", posts: 0, events: 0 })
  }
  const cloud = new FakePreview()
  const tempRoot = mkdtempSync(path.join(tmp, "preview-"))
  const verify = async () => {
    const report = await runPreviewVerification(previewEnv({ EV_R11_DATABASE_URL: `${PREVIEW_DB}?sslmode=require` }), {
      request: cloud.request, github: cloud.github, tempRoot, now: () => NOW, sleep: async () => undefined, loadCa: async () => "ca",
      connect: async (target) => {
        assert.equal(target.user, "ev_r11_executor.emmzoeeaznhpwevqprkn")
        return connect("ev_r11_executor")
      },
    })
    return Object.fromEntries(report.checks.map((c) => [c.id, c]))
  }

  const checks = await verify()
  const show = JSON.stringify(checks)
  for (const id of ["database_url_contract", "database_tls", "database_login", "database_grants_schema", "database_advisory_lock", "database_grants_exercised"]) assert.equal(checks[id]?.classification, "VERIFIED", show)
  assert.equal(checks.rehearsal_dispatch?.classification, "SIMULATED", show)
  assert.equal(checks.rehearsal_dispatch.info?.identity, "connected_readonly_channel")
  assert(!cloud.google.some((u) => u.includes("upload")))
  await untouched()
  await rehearseDispatch(admin.query, { now: NOW, channelId: null, ownerSeeded: true })
  await untouched()
  console.log("PASS Preview verifier dispatch, claims and locks roll back cleanly")

  const worker = await connect("ev_r11_executor")
  await assert.rejects(rehearseDispatch(worker.query, { now: NOW, channelId: "UCwrong" }), /long_wrong_channel/)
  await assert.rejects(rehearseExecutorGrants(admin.query, other.query, NOW), /job_insert_not_denied/)
  await untouched()
  await admin.query(`CREATE TABLE "Unrelated"(id int); GRANT SELECT ON "Unrelated" TO ev_r11_executor`, [])
  assert.equal((await verify()).database_grants_schema.detail, "database_extra_grants")
  await admin.query(`DROP TABLE "Unrelated"; INSERT INTO "AiJob"(id,type,status,payload,"updatedAt") VALUES ('real','youtube-upload-long','queued','{"executor":"EV-OPS-09"}',now())`, [])
  await assert.rejects(rehearseDispatch(admin.query, { now: NOW, channelId: null, ownerSeeded: true }), /other_executor_jobs_present/)
  console.log("PASS Preview verifier fails closed on wrong channel, excess grants and foreign jobs")
  await Promise.all([admin.end(), other.end(), worker.end()])
}

main().catch((error) => {
  console.error(error)
  process.exit(1)
})
