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
-- blocks cutover. observer_gate is CLEAR only when hold_rows = 0 and
-- evidence_rows = 0. Execution HOLD is a Director decision, not a
-- hardcoded SQL result. Until later authorised verification, operational
-- procedure stays HOLD; this wrapper can return CLEAR after that
-- verification when the function has no HOLD and no evidence.
--
-- Claim columns: missing, partial, or unreadable => HOLD claim_columns.
-- Status-based AiJob rows are evidence only, never a substitute clear.
-- RLS on without a SELECT/ALL policy TO ev_r11_observer => HOLD.
-- Restrictive SELECT/ALL HOLD only if the policy applies to
-- ev_r11_observer or PUBLIC. RLS off => visibility by grant; PUBLIC
-- grants unobserved until provisioning. Table-owner bypass does not apply
-- (SECURITY INVOKER, observer is not owner, NOBYPASSRLS).
-- Post-provision: SELECT from pg_locks as ev_r11_observer. Success =>
-- evaluate advisory 357062661911 and FOR UPDATE. Failure => HOLD.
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
--     and a live claim: claimedBy or claimedAt set, except terminal
--     statuses completed, failed, revoked, cancelled, canceled.
--     This matches the accepted owner inspection. An unknown
--     non-terminal status with a claim remains flagged. Claim columns
--     must exist AND be selectable. Do not flag queued rows with
--     scheduledAt after the 15-minute window.
--   Timestamp windows compare timestamp without time zone against
--     (now() AT TIME ZONE 'UTC') + 15 minutes, matching the accepted
--     inspection. Role, function, and this wrapper pin TimeZone to UTC.
--   SocialPost: status='publishing', or status='approved', or
--     status='scheduled' with scheduledFor in the window. This matches the
--     accepted owner-inspection predicate. approved does not require
--     scheduledFor. Resting review-required / published are not flagged.
--   Newsletter: status='partially-sent', or status='approved' with sentAt
--     null. This matches the accepted owner-inspection predicate. approved
--     unsent does not require scheduledFor. Resting review-required is not
--     flagged merely because scheduledFor is due.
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
--     Bigint form is objsubid = 1. Evaluated only if SELECT from pg_locks
--     succeeds; otherwise HOLD pg_locks_unreadable. Other sessions' query
--     text is not required.
-- =============================================================================

BEGIN READ ONLY;
-- Pin this review transaction even if a client overrode the role default.
SET LOCAL TIME ZONE 'UTC';

-- Identity. Do not continue if current_user is not ev_r11_observer or if
-- transaction_read_only is not on. TimeZone other than UTC is HOLD.
SELECT
  current_user AS current_user,
  session_user AS session_user,
  current_database() AS current_database,
  current_setting('transaction_read_only') AS transaction_read_only,
  current_setting('statement_timeout') AS statement_timeout,
  current_setting('TimeZone') AS timezone,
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
-- Post-provision pg_locks check — run as ev_r11_observer
-- -----------------------------------------------------------------------------
-- Ordinary roles can SELECT pg_locks. If this statement raises, stop: HOLD,
-- not a clear. Success means lock rows are visible; other sessions' query
-- text is not required. The function repeats this check and HOLDs only on
-- failure; on success it evaluates advisory 357062661911 and FOR UPDATE.

SELECT COUNT(*) AS pg_locks_select_ok
FROM pg_locks;

-- -----------------------------------------------------------------------------
-- Cutover wrapper — authorised review statement
-- -----------------------------------------------------------------------------
-- Any exception from this SELECT is HOLD, not a clear.
-- observer_gate is CLEAR only when hold_rows = 0 and evidence_rows = 0
-- (function returned zero rows and no HOLD). HOLD if hold_rows > 0.
-- UNSAFE if evidence_rows > 0. Do not treat a raw function call as the
-- gate; use this wrapper. Execution HOLD remains a Director procedure
-- until later authorised verification; this SQL does not hardcode HOLD.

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
  CASE
    WHEN c.hold_rows > 0 THEN 'HOLD'
    WHEN c.evidence_rows > 0 THEN 'UNSAFE'
    ELSE 'CLEAR'
  END AS id,
  'gate'::text AS type,
  CASE
    WHEN c.hold_rows > 0 THEN 'HOLD'
    WHEN c.evidence_rows > 0 THEN 'UNSAFE'
    ELSE 'CLEAR'
  END AS status,
  format(
    'hold_rows=%s evidence_rows=%s; any raise is HOLD; CLEAR only when both are zero after later authorised verification',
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
