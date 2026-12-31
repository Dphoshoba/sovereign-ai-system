/**
 * Supplementary Preview database rehearsal from an owner session.
 * Usage: EV_PREVIEW_DATABASE_URL=... tsx tests/ev-r11/preview-owner-rehearsal.ts
 *
 * Checks run with SET ROLE ev_r11_executor and every write rolls back. This
 * proves grants, policies and dispatch SQL on the Preview server. It does not
 * prove that the executor password works.
 */

import { APPROVED_PREVIEW_PROJECT_REF as REF, PRODUCTION_SUPABASE_PROJECT_REF } from "../../lib/youtube/cloud-staging/preview-isolation"
import { assertExecutorDatabase } from "../../lib/youtube/ev-r11/database-guard"
import { databaseErrorCode } from "../../lib/youtube/ev-r11/preview-database"
import { rehearseAdvisoryLock, rehearseDispatch, rehearseExecutorGrants } from "../../lib/youtube/ev-r11/preview-rehearsal"
import { livePreviewDeps } from "../../lib/youtube/ev-r11/preview-verify"

async function main() {
  const raw = process.env.EV_PREVIEW_DATABASE_URL ?? ""
  const url = new URL(raw)
  if (raw.includes(PRODUCTION_SUPABASE_PROJECT_REF) || url.username !== `postgres.${REF}` || !/^aws-\d+-[a-z0-9-]+\.pooler\.supabase\.com$/.test(url.hostname) || url.port !== "5432" || url.pathname !== "/postgres" || url.search) {
    throw new Error("database_binding_rejected")
  }
  const deps = livePreviewDeps({})
  const ca = await deps.loadCa()
  const target = { host: url.hostname, port: 5432 as const, database: "postgres", user: url.username, password: decodeURIComponent(url.password) }
  const a = await deps.connect(target, ca, "ev-r11-owner-rehearsal")
  const b = await deps.connect(target, ca, "ev-r11-owner-rehearsal-2")
  try {
    if (!a.tlsVerified || !b.tlsVerified) throw new Error("database_tls_rejected")
    for (const s of [a, b]) await s.query("SET ROLE ev_r11_executor", [])
    await assertExecutorDatabase(a.query)
    console.log("VERIFIED database_grants_guard")
    await rehearseAdvisoryLock(a.query, b.query)
    console.log("VERIFIED database_advisory_lock")
    await rehearseExecutorGrants(a.query, b.query, Date.now())
    console.log("VERIFIED database_grants_exercised")
    console.log("SIMULATED rehearsal_dispatch", JSON.stringify(await rehearseDispatch(a.query, { now: Date.now(), channelId: null })))
    await a.query("RESET ROLE", [])
    console.log("SIMULATED rehearsal_dispatch_under_rls", JSON.stringify(await rehearseDispatch(a.query, { now: Date.now(), channelId: null, ownerSeeded: true })))
  } finally {
    await a.end()
    await b.end()
  }
}

main().catch((error: unknown) => {
  console.error(JSON.stringify({ hold: databaseErrorCode(error) }))
  process.exitCode = 1
})
