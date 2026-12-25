/**
 * Preview-only AiJob claim ownership migration SQL (EV-OPS-08C activation).
 * Exact SQL string for human execution — NOT applied by this module.
 */

import {
  APPROVED_PREVIEW_PROJECT_REF,
  PRODUCTION_SUPABASE_PROJECT_REF,
} from "./preview-isolation"

export const AIJOB_CLAIM_MIGRATION_APPLIED = false as const

/**
 * Exact additive SQL for Preview (`emmzoeeaznhpwevqprkn`) only.
 * Reject any session whose database URL identifies Production.
 */
export const PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL = `-- EV-OPS-08C Preview-only AiJob claim ownership (NOT APPLIED by agents)
-- Target project: ${APPROVED_PREVIEW_PROJECT_REF}
-- FORBIDDEN: ${PRODUCTION_SUPABASE_PROJECT_REF} (Production)
-- Director evidence: claimedBy=false, claimedAt=false, AiJob_claimedBy_idx=false

BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE "AiJob" ADD COLUMN IF NOT EXISTS "claimedBy" TEXT;
ALTER TABLE "AiJob" ADD COLUMN IF NOT EXISTS "claimedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AiJob_claimedBy_idx" ON "AiJob"("claimedBy");

COMMIT;
`

export type AijobClaimMigrationPacket = {
  applied: false
  previewProjectRef: string
  productionProjectRefForbidden: string
  sql: string
  rollbackNote: string
}

export function buildAijobClaimMigrationPacket(): AijobClaimMigrationPacket {
  return {
    applied: false,
    previewProjectRef: APPROVED_PREVIEW_PROJECT_REF,
    productionProjectRefForbidden: PRODUCTION_SUPABASE_PROJECT_REF,
    sql: PREVIEW_AIJOB_CLAIM_OWNERSHIP_MIGRATION_SQL,
    rollbackNote:
      "Prefer leaving nullable columns in place. Dropping columns is a separate Director decision after rolling back application claim behaviour.",
  }
}
