# AiJob claim ownership — additive migration proposal (EV-OPS-08C-PRE)

**Status:** Proposal only. **NOT APPLIED** to Preview or Production.  
**Branch tip context:** `cursor/ev-ops-08a-foundation-aeb7`  
**No credentials, customer data, or secret values in this document.**

## Existing objects

| Object | State |
| --- | --- |
| Table `AiJob` | Exists since `prisma/migrations/20260511233957_add_ai_jobs_queue` |
| Columns `claimedBy`, `claimedAt` | Present in branch `prisma/schema.prisma` as nullable; **absent** from tracked SQL migrations |
| Index `AiJob_claimedBy_idx` | Declared in Prisma; not in applied migration history |
| Live Preview DB (`emmzoeeaznhpwevqprkn`) | Not inspected in this programme — treat columns as **not present** until authorised READ ONLY check |
| Live Production DB (`kqptdgbttfuqkzxzbazw`) | **Out of scope** — do not connect |

## Proposed SQL (Preview only when Director authorises)

```sql
BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE "AiJob" ADD COLUMN IF NOT EXISTS "claimedBy" TEXT;
ALTER TABLE "AiJob" ADD COLUMN IF NOT EXISTS "claimedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AiJob_claimedBy_idx" ON "AiJob"("claimedBy");

COMMIT;
```

Reject any connection whose URL identifies Production project `kqptdgbttfuqkzxzbazw`.

## Rollback / compatibility

1. Deploy prior application code first if rolling back behaviour.  
2. Leave nullable columns in place (preferred).  
3. Dropping columns is a separate, optional Director decision.  
4. Existing rows remain valid (null ownership). Claim path fail-closes without ownership.

## Non-actions

Do not run this SQL from the 08C-PRE programme. Do not merge this proposal as authority to migrate.
