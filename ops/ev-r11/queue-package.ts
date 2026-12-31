/**
 * Operator entry point to queue or revoke a Director-signed package.
 * Usage: tsx ops/ev-r11/queue-package.ts <preview|production> enqueue <record.json>
 *        tsx ops/ev-r11/queue-package.ts <preview|production> revoke <jobId>
 */

import { readFile } from "node:fs/promises"
import { Client } from "pg"
import { resolveOperatorDatabase } from "../../lib/youtube/ev-r11/credentials"
import { enqueueApprovedPackage, revokeApproval } from "../../lib/youtube/ev-r11/enqueue"
import { R11_LIVE_ACTIVATION } from "../../lib/youtube/ev-r11/host"
import { X509Certificate } from "node:crypto"
import { SUPABASE_ROOT_CA_FINGERPRINT, supabaseRootCaPath } from "../../src/lib/preview-postgres"

async function main() {
  const [environment, action, target] = process.argv.slice(2)
  if (process.argv.length !== 5 || (environment !== "preview" && environment !== "production") || !["enqueue", "revoke"].includes(action)) {
    throw new Error("usage")
  }
  if (R11_LIVE_ACTIVATION[environment] !== true) throw new Error("activation_on_hold")
  const database = resolveOperatorDatabase(process.env.EV_R11_OPERATOR_DATABASE_URL, environment)
  const ca = await readFile(supabaseRootCaPath(), "utf8")
  if (new X509Certificate(ca).fingerprint256.replace(/:/g, "") !== SUPABASE_ROOT_CA_FINGERPRINT) throw new Error("database_ca_rejected")
  const db = new Client({
    ...database,
    ssl: { ca, rejectUnauthorized: true },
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
