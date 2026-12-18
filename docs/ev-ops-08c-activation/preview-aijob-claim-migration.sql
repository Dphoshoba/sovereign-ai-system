-- EV-OPS-08C Preview-only AiJob claim ownership (NOT APPLIED by agents)
-- Target project: emmzoeeaznhpwevqprkn
-- FORBIDDEN: kqptdgbttfuqkzxzbazw (Production)
-- Director evidence: claimedBy=false, claimedAt=false, AiJob_claimedBy_idx=false

BEGIN;
SET LOCAL lock_timeout = '5s';

ALTER TABLE "AiJob" ADD COLUMN IF NOT EXISTS "claimedBy" TEXT;
ALTER TABLE "AiJob" ADD COLUMN IF NOT EXISTS "claimedAt" TIMESTAMP(3);

CREATE INDEX IF NOT EXISTS "AiJob_claimedBy_idx" ON "AiJob"("claimedBy");

COMMIT;
