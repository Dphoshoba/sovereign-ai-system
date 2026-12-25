/**
 * Apply Preview-only AiJob claim ownership migration (EV-OPS-08C M2).
 *
 * Requires EV_PREVIEW_DATABASE_URL (not bare DATABASE_URL).
 * Fail closed on Production. Never prints secret values.
 *
 * Usage: npx tsx scripts/ev-ops-08c-preview-migrate-aijob.ts
 * Dry default unless --apply is passed.
 */

import pg from "pg"
import { PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL } from "../lib/youtube/cloud-staging/aijob-claim-migration-sql"
import { runControlledPreviewPreflight } from "../lib/youtube/cloud-staging/controlled-preview-preflight"
import {
  EV_PREVIEW_DATABASE_URL,
  loadEvPreviewCredentials,
} from "../lib/youtube/cloud-staging/preview-credentials"
import {
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
} from "../lib/youtube/cloud-staging/preview-isolation"

async function main() {
  const apply = process.argv.includes("--apply")
  const preflight = runControlledPreviewPreflight({
    requireCredentials: true,
  })
  if (!preflight.ok) {
    console.error(
      JSON.stringify({
        ok: false,
        milestone: "M2",
        code: preflight.code,
        detail: preflight.detail,
        bind: "https://cursor.com/dashboard/apps/security/secrets",
        names: [
          "EV_PREVIEW_SUPABASE_URL",
          "EV_PREVIEW_SUPABASE_SERVICE_ROLE_KEY",
          "EV_PREVIEW_DATABASE_URL",
        ],
        applied: false,
      }),
    )
    process.exit(2)
  }

  const loaded = loadEvPreviewCredentials()
  if (!loaded.ok) {
    console.error(
      JSON.stringify({
        ok: false,
        code: loaded.code,
        detail: loaded.detail,
        applied: false,
      }),
    )
    process.exit(2)
  }

  const dbUrl = loaded.bundle.databaseUrl
  if (dbUrl.includes(PRODUCTION_SUPABASE_PROJECT_REF)) {
    console.error(
      JSON.stringify({
        ok: false,
        code: "production_forbidden",
        detail: "Refuse Production database URL.",
        applied: false,
      }),
    )
    process.exit(3)
  }
  if (!dbUrl.includes(APPROVED_PREVIEW_PROJECT_REF)) {
    console.error(
      JSON.stringify({
        ok: false,
        code: "preview_ref_not_in_url",
        detail: `EV_PREVIEW_DATABASE_URL must identify ${APPROVED_PREVIEW_PROJECT_REF}.`,
        applied: false,
      }),
    )
    process.exit(3)
  }

  if (!apply) {
    console.log(
      JSON.stringify({
        ok: true,
        dryRun: true,
        applied: false,
        target: APPROVED_PREVIEW_PROJECT_REF,
        credentialName: EV_PREVIEW_DATABASE_URL,
        sqlPreview: PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL.slice(0, 120),
        detail: "Pass --apply to execute on Preview only.",
        rollback:
          "Leave nullable columns in place; destructive DROP is a separate Director decision.",
      }),
    )
    return
  }

  const client = new pg.Client({ connectionString: dbUrl })
  await client.connect()
  try {
    await client.query(PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL)
    const cols = await client.query(`
      SELECT column_name FROM information_schema.columns
      WHERE table_name = 'AiJob' AND column_name IN ('claimedBy', 'claimedAt')
      ORDER BY column_name
    `)
    const idx = await client.query(`
      SELECT indexname FROM pg_indexes
      WHERE tablename = 'AiJob' AND indexname = 'AiJob_claimedBy_idx'
    `)
    console.log(
      JSON.stringify({
        ok: true,
        applied: true,
        target: APPROVED_PREVIEW_PROJECT_REF,
        columns: cols.rows.map((r: { column_name: string }) => r.column_name),
        indexPresent: idx.rowCount === 1,
        rollback:
          "Prefer leaving columns; DROP COLUMN/INDEX only on separate Director GO after app rollback.",
      }),
    )
  } finally {
    await client.end()
  }
}

main().catch((err) => {
  console.error(
    JSON.stringify({
      ok: false,
      applied: false,
      detail: err instanceof Error ? err.message : "migrate failed",
    }),
  )
  process.exit(1)
})
