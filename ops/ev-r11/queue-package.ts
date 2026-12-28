/**
 * Operator entry point to queue or revoke a Director-signed package.
 * Usage: tsx ops/ev-r11/queue-package.ts <preview|production> enqueue <record.json>
 *        tsx ops/ev-r11/queue-package.ts <preview|production> revoke <jobId>
 */

import { readFile } from "node:fs/promises"
import { Client } from "pg"
import { resolveBinding } from "../../lib/youtube/ev-r11/credentials"
import { enqueueApprovedPackage, revokeApproval } from "../../lib/youtube/ev-r11/enqueue"
import { R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import { supabaseRootCaPath } from "../../src/lib/preview-postgres"

async function main() {
  const [environment, action, target] = process.argv.slice(2)
  if (process.argv.length !== 5 || (environment !== "preview" && environment !== "production") || !["enqueue", "revoke"].includes(action)) {
    throw new Error("usage")
  }
  if (R11_LIVE_ACTIVATION[environment] !== true) throw new Error("activation_on_hold")
  const ref = resolveBinding(environment).databaseProjectRef
  const url = new URL(process.env.EV_R11_OPERATOR_DATABASE_URL ?? "")
  const user = decodeURIComponent(url.username)
  const bound = url.hostname === `db.${ref}.supabase.co` || (url.hostname.endsWith(".pooler.supabase.com") && user.endsWith(`.${ref}`))
  if (!bound || url.port !== "5432" || url.search) throw new Error("database_binding_rejected")
  const db = new Client({
    host: url.hostname,
    port: 5432,
    database: url.pathname.slice(1),
    user,
    password: decodeURIComponent(url.password),
    ssl: { ca: await readFile(supabaseRootCaPath(), "utf8"), rejectUnauthorized: true },
    connectionTimeoutMillis: 10_000,
  })
  await db.connect()
  try {
    const query = (sql: string, params: unknown[]) => db.query(sql, params)
    if (action === "enqueue") {
      const jobId = await enqueueApprovedPackage(query, environment, JSON.parse(await readFile(target, "utf8")))
      console.log(JSON.stringify({ queued: jobId }))
    } else {
      console.log(JSON.stringify({ revoked: await revokeApproval(query, target) }))
    }
  } finally {
    await db.end()
  }
}

main().catch((error: unknown) => {
  const message = error instanceof Error && /^[a-z_]{1,64}$/.test(error.message) ? error.message : "queue_error"
  console.error(JSON.stringify({ hold: message }))
  process.exitCode = 1
})
