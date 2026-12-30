-- Store copies under the Project store include YAML attribution frontmatter.
-- This repository copy is documentation only. STATUS: NOT EXECUTED.

-- =============================================================================
-- EV-R11 Production observer — active publication jobs
-- STATUS: NOT EXECUTED by the preparing agent
-- Architecture: APPROVED IN PRINCIPLE. Execution: HOLD.
-- This decision does not authorise execution.
-- Omit store YAML frontmatter if later executing after a separate Director approval.
-- =============================================================================
-- Run as ev_r11_observer on Production project kqptdgbttfuqkzxzbazw only.
-- Reject any URL that identifies Preview emmzoeeaznhpwevqprkn.
-- Always BEGIN READ ONLY. Always ROLLBACK. Never print the connection URL.
--
-- Returns ids, statuses, lock/claim fields, and timestamps only.
-- Does not select article body, emails, tokens, payload JSON, or credentials.
--
-- Authorised review statement is the wrapper below, not a raw
-- SELECT * FROM public.ev_r11_observer_active_jobs().
-- Any RAISE is HOLD. Any source='HOLD' row is HOLD. Any other evidence row
-- blocks cutover. The wrapper always emits observer_gate with HOLD/NOT_CLEAR
-- so this review query cannot be mistaken for a clear-to-deploy result.
--
-- Claim columns: missing, partial, or unreadable => HOLD claim_columns.
-- Status-based AiJob rows are evidence only, never a substitute clear.
-- RLS on without a SELECT/ALL policy TO ev_r11_observer, or any restrictive
-- policy => HOLD. RLS off => visibility by grant; PUBLIC grants unobserved
-- until provisioning. Table-owner bypass does not apply (SECURITY INVOKER,
-- observer is not owner, NOBYPASSRLS).
-- pg_locks visibility is unverified => HOLD pg_locks_visibility_unverified.
--
-- Status citations (candidate 49d9095b):
--   Article due: status IN ('approved','scheduled') AND scheduledFor <= now
--     (lib/publishing/publish-due-articles.ts). Window extends +15 minutes
--     so a row that becomes due during the next */15 cron is visible.
--   AiJob: app/api/ai/jobs/run/route.ts selects status='queued',
--     type NOT IN ('youtube-upload-long','youtube-upload-shorts'),
--     scheduledAt <= now, then writes status='running'. Executor/worker
--     claim queued youtube types the same way with scheduledAt <= now.
--     Also flag status IN ('running','reserved','reconcile_required')
--     and live claimedBy/claimedAt when those columns exist AND are
--     selectable. Do not flag queued rows with scheduledAt after the
--     15-minute window.
--   SocialPost in-flight: status='publishing'
--     (lib/publishing/director-checklist.ts). Due: status IN
--     ('approved','scheduled') AND scheduledFor in the window.
--   Newsletter due: sentAt IS NULL AND scheduledFor in the window.
--     In-flight leftover: status='partially-sent' (lib/newsletter/send-newsletter.ts).
--   YouTubePost due/in-flight: uploadStatus='scheduled' AND scheduledFor
--     due or within 15 minutes (app/api/youtube/schedule-upload/route.ts).
--     Candidate code does not clear scheduledFor after completion, so past
--     scheduledFor with uploadStatus='uploaded' is NOT flagged
--     (src/lib/youtube/upload.local.ts). Completed shortsStatus/renderStatus
--     'rendered'/'uploaded' are NOT flagged. status='review-required' is
--     resting generate output.
--   PublishingQueue due: status IN ('pending','scheduled') AND scheduledAt
--     in the window.
--   Open channel_execution_claim without a later channel_execution_outcome
--     for the same entityId always blocks (no age cutoff).
--   Advisory lock: R11_LOCK_ID string "357062661911" in
--     pg_try_advisory_lock(${R11_LOCK_ID}) (lib/youtube/ev-r11/executor.ts).
--     Bigint form is objsubid = 1. Coverage HOLD until pg_locks visibility
--     is verified.
-- =============================================================================

BEGIN READ ONLY;

-- Identity. Do not continue if current_user is not ev_r11_observer or if
-- transaction_read_only is not on.
SELECT
  current_user AS current_user,
  session_user AS session_user,
  current_database() AS current_database,
  current_setting('transaction_read_only') AS transaction_read_only,
  current_setting('statement_timeout') AS statement_timeout,
  now() AT TIME ZONE 'UTC' AS now_utc;

-- Function catalog (SQL-text expectations): prosecdef false, owner is not
-- ev_r11_observer, search_path locked.
SELECT
  p.proname,
  pg_get_userbyid(p.proowner) AS function_owner,
  p.prosecdef AS security_definer_must_be_false,
  p.proconfig AS proconfig
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'ev_r11_observer_active_jobs';

-- -----------------------------------------------------------------------------
-- Schema presence (Gate B metadata, grants-limited). Not the cutover gate.
-- Observer information_schema is privilege-filtered: a missing claimedBy /
-- claimedAt row here is not proof the column is absent. Existence was
-- recorded by the provisioning-role SELECT ev_r11_owner_claim_column_presence
-- in ev-r11-observer-provision.sql section 6c. This listing only shows
-- columns the observer can see.
-- -----------------------------------------------------------------------------
SELECT
  table_name,
  column_name,
  data_type
FROM information_schema.columns
WHERE table_schema = 'public'
  AND (
    (table_name = 'AiJob' AND column_name IN (
      'id', 'type', 'status', 'scheduledAt', 'startedAt', 'completedAt',
      'claimedBy', 'claimedAt', 'createdAt', 'updatedAt', 'payload', 'result', 'error'
    ))
    OR (table_name = 'Article' AND column_name IN (
      'id', 'status', 'scheduledFor', 'publishedAt', 'createdAt', 'updatedAt', 'content'
    ))
  )
ORDER BY table_name, column_name;

SELECT
  tablename,
  indexname
FROM pg_indexes
WHERE schemaname = 'public'
  AND indexname IN (
    'AiJob_claimedBy_idx',
    'AiJob_status_idx',
    'AiJob_type_idx',
    'AiJob_scheduledAt_idx',
    'AiJob_pkey',
    'Article_status_idx'
  )
ORDER BY indexname;

SELECT
  c.relname AS table_name,
  c.relrowsecurity,
  c.relforcerowsecurity
FROM pg_class c
JOIN pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public'
  AND c.relkind = 'r'
  AND c.relname IN (
    'Article',
    'AiJob',
    'AiScheduledOperation',
    'OperationalEvent',
    'SocialPost',
    'Newsletter',
    'YouTubePost',
    'PublishingQueue'
  )
ORDER BY c.relname;

SELECT
  tablename,
  policyname,
  cmd,
  roles,
  qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename IN (
    'Article',
    'AiJob',
    'AiScheduledOperation',
    'OperationalEvent',
    'SocialPost',
    'Newsletter',
    'YouTubePost',
    'PublishingQueue'
  )
ORDER BY tablename, policyname;

-- -----------------------------------------------------------------------------
-- Cutover wrapper — authorised review statement
-- -----------------------------------------------------------------------------
-- Any exception from this SELECT is HOLD, not a clear.
-- observer_gate is always HOLD/NOT_CLEAR in this package (execution HOLD;
-- pg_locks visibility unverified; raise/HOLD/evidence all block).
-- Do not treat a raw function call returning zero job rows as a clear.

WITH jobs AS (
  SELECT *
  FROM public.ev_r11_observer_active_jobs()
),
counts AS (
  SELECT
    COUNT(*) FILTER (WHERE source = 'HOLD') AS hold_rows,
    COUNT(*) FILTER (WHERE source IS DISTINCT FROM 'HOLD') AS evidence_rows
  FROM jobs
)
SELECT
  'observer_gate'::text AS source,
  'NOT_CLEAR'::text AS id,
  'UNKNOWN'::text AS type,
  'HOLD'::text AS status,
  format(
    'hold_rows=%s evidence_rows=%s; any raise is HOLD; this review query is not a cutover-clear (lock visibility unverified; execution not authorised)',
    c.hold_rows,
    c.evidence_rows
  ) AS claim_or_lock,
  NULL::timestamp(3) AS claimed_at,
  NULL::timestamp(3) AS scheduled_at,
  NULL::timestamp(3) AS started_at,
  NULL::timestamp(3) AS completed_at,
  NULL::timestamp(3) AS created_at,
  NULL::timestamp(3) AS updated_at
FROM counts c
UNION ALL
SELECT
  j.source,
  j.id,
  j.type,
  j.status,
  j.claim_or_lock,
  j.claimed_at,
  j.scheduled_at,
  j.started_at,
  j.completed_at,
  j.created_at,
  j.updated_at
FROM jobs j;

ROLLBACK;
