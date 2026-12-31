-- Store copies under the Project store include YAML attribution frontmatter.
-- This repository copy is documentation only. STATUS: NOT EXECUTED.

-- =============================================================================
-- EV-R11 Production observer role — REVIEW ONLY
-- STATUS: NOT EXECUTED
-- Architecture: APPROVED IN PRINCIPLE. Execution: HOLD.
-- This decision does not authorise execution.
-- Omit store YAML frontmatter if later executing after a separate Director approval.
-- =============================================================================
-- This file was not run. Do not execute it from an agent session.
-- Director review required. Execution is a later, separately authorised step
-- on Production Supabase project kqptdgbttfuqkzxzbazw only.
--
-- Forbidden targets:
--   Preview project emmzoeeaznhpwevqprkn must never receive this role.
--   EV_PREVIEW_DATABASE_URL must never be used.
--
-- Run as a privileged Production role that can CREATE ROLE / GRANT / CREATE
-- FUNCTION. Do not run as ev_r11_observer.
--
-- Role: ev_r11_observer
-- Purpose: permanent least-privilege read-only Production observability for
-- Gate A job inactivity and a later Gate B metadata inspection.
--
-- Names below are taken from prisma/schema.prisma and tracked SQL migrations
-- on candidate 49d9095b1ace8e6ce35619d4f3a84b2b2b137327. Objects that exist
-- in Prisma but not in prisma/migrations are granted only when present
-- (IF EXISTS). Missing Production objects are not invented.
--
-- This script:
--   * does not ENABLE ROW LEVEL SECURITY (that would change other roles)
--   * does not FORCE ROW LEVEL SECURITY
--   * does not GRANT INSERT/UPDATE/DELETE/TRUNCATE/DDL
--   * does not GRANT credential, token, session, secret, email, or body columns
--   * does not set a password (Director supplies that out of band)
--   * does not ALTER FUNCTION OWNER TO ev_r11_observer
--
-- Database name postgres and schema public are documented in
-- docs/security/SUPABASE_SECURITY_ASSESSMENT.md and src/lib/preview-postgres.ts.
-- =============================================================================

-- Stop if this session is not the intended Production database.
-- Director: confirm current_database() = 'postgres' and the connection URL
-- identifies kqptdgbttfuqkzxzbazw and does not identify emmzoeeaznhpwevqprkn
-- BEFORE running any statement below. Do not continue on mismatch.

BEGIN;

-- -----------------------------------------------------------------------------
-- 1. Role
-- -----------------------------------------------------------------------------
-- LOGIN: dedicated connection role.
-- NOSUPERUSER / NOCREATEDB / NOCREATEROLE / NOBYPASSRLS: least privilege.
-- NOINHERIT: do not inherit grants from other group roles (matches
-- lib/youtube/ev-r11/database-guard.ts R11_DATABASE_ROLE_SQL for ev_r11_executor).
-- CONNECTION LIMIT 2: one observer session plus one spare.
-- Password is NOT set here. Director: ALTER ROLE ev_r11_observer PASSWORD '...'
-- out of band. Never put the password in this file, chat, logs, argv, or git.

CREATE ROLE ev_r11_observer
  LOGIN
  NOSUPERUSER
  NOCREATEDB
  NOCREATEROLE
  NOINHERIT
  NOBYPASSRLS
  CONNECTION LIMIT 2;

ALTER ROLE ev_r11_observer SET default_transaction_read_only = on;
ALTER ROLE ev_r11_observer SET statement_timeout = '15s';
ALTER ROLE ev_r11_observer SET lock_timeout = '5s';
ALTER ROLE ev_r11_observer SET idle_in_transaction_session_timeout = '15s';
-- Production timestamp columns are timestamp without time zone storing UTC.
-- Pin the observer session so a non-UTC client cannot shift due windows.
ALTER ROLE ev_r11_observer SET timezone = 'UTC';

-- -----------------------------------------------------------------------------
-- 2. CONNECT and schema USAGE only
-- -----------------------------------------------------------------------------
GRANT CONNECT ON DATABASE postgres TO ev_r11_observer;
GRANT USAGE ON SCHEMA public TO ev_r11_observer;

-- Do not grant CREATE on schema public.
REVOKE CREATE ON SCHEMA public FROM ev_r11_observer;

-- Strip any default or inherited table/sequence/function grants on this role
-- (does not revoke grants made to PUBLIC; see package note on PUBLIC).
REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ev_r11_observer;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM ev_r11_observer;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM ev_r11_observer;

-- -----------------------------------------------------------------------------
-- 3. Column-level SELECT on publication job tables
-- -----------------------------------------------------------------------------
-- Helper: grant listed columns only when the table and every named column exist.
-- Unknown Production extras are not granted. Absent objects are skipped, not invented.

-- Article (prisma/schema.prisma model Article; scheduledFor from
-- prisma/migrations/20260511125924_add_article_scheduling/migration.sql).
-- Excluded: title, slug, excerpt, content, featuredImage, seo*, approvedBy,
-- editorial JSON, quality/seo scores.
GRANT SELECT ("id", "status", "scheduledFor", "publishedAt", "createdAt", "updatedAt")
  ON "Article" TO ev_r11_observer;

-- AiJob (prisma/migrations/20260511233957_add_ai_jobs_queue/migration.sql).
-- Excluded: payload, result, error (may hold executor or provider material).
GRANT SELECT (
  "id",
  "type",
  "status",
  "scheduledAt",
  "startedAt",
  "completedAt",
  "createdAt",
  "updatedAt"
) ON "AiJob" TO ev_r11_observer;

-- claimedBy / claimedAt exist on candidate Prisma (model AiJob) and in
-- lib/youtube/cloud-staging/aijob-claim-migration-sql.ts. They are NOT in
-- tracked prisma/migrations. Director-accepted Production inspection
-- observed both columns and AiJob_claimedBy_idx present. A claim-column
-- migration is not required. The grant remains conditional so a partial
-- pair is not granted.
-- Grant only if both columns exist (pg_attribute nested IF; same catalog as
-- section 6c). A partial pair is not granted. The function HOLDs unless both
-- exist and are selectable. The plain AiJob status arm is evidence only and
-- must not be treated as a clear. Index AiJob_claimedBy_idx is not granted
-- as a privilege; it is inspected via pg_indexes in the metadata query.
DO $$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedBy'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) THEN
    IF EXISTS (
      SELECT 1
      FROM pg_attribute a
      JOIN pg_class c ON c.oid = a.attrelid
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relname = 'AiJob'
        AND a.attname = 'claimedAt'
        AND a.attnum > 0
        AND NOT a.attisdropped
    ) THEN
      EXECUTE 'GRANT SELECT ("claimedBy", "claimedAt") ON "AiJob" TO ev_r11_observer';
    END IF;
  END IF;
END $$;

-- AiScheduledOperation (prisma/migrations/20260512115904_add_ai_scheduled_operations/migration.sql).
-- Excluded: payload.
GRANT SELECT (
  "id",
  "name",
  "type",
  "status",
  "frequency",
  "lastRunAt",
  "nextRunAt",
  "createdAt",
  "updatedAt"
) ON "AiScheduledOperation" TO ev_r11_observer;

-- OperationalEvent (prisma/migrations/20260515150235_add_operational_event_bus/migration.sql).
-- Channel claims store claimedAt inside payload JSON
-- (lib/publishing/channel-execution-ledger.ts). payload is NOT granted.
-- Observer uses type, source, status, entityType, entityId, timestamps.
GRANT SELECT (
  "id",
  "type",
  "source",
  "status",
  "entityType",
  "entityId",
  "createdAt",
  "updatedAt"
) ON "OperationalEvent" TO ev_r11_observer;

-- -----------------------------------------------------------------------------
-- 4. Prisma-named publication tables not created by tracked migrations
-- -----------------------------------------------------------------------------
-- SocialPost, Newsletter, YouTubePost, PublishingQueue are in
-- prisma/schema.prisma on the candidate and are used by
-- lib/publishing/publish-due-articles.ts / article-lifecycle.ts /
-- lib/social/publish-twitter-post.ts / lib/youtube/ev-r11/enqueue.ts.
-- No CREATE TABLE for these four appears under prisma/migrations.
-- Grant only when the table exists. Do not invent columns.

DO $$
BEGIN
  -- SocialPost. Excluded: content, externalId.
  IF to_regclass('public."SocialPost"') IS NOT NULL THEN
    EXECUTE $g$
      GRANT SELECT ("id", "articleId", "platform", "status", "publishedAt", "scheduledFor", "createdAt", "updatedAt")
      ON "SocialPost" TO ev_r11_observer
    $g$;
  END IF;

  -- Newsletter. Excluded: subject, previewText, content, approvedBy.
  IF to_regclass('public."Newsletter"') IS NOT NULL THEN
    EXECUTE $g$
      GRANT SELECT ("id", "articleId", "status", "sentAt", "scheduledFor", "createdAt", "updatedAt")
      ON "Newsletter" TO ev_r11_observer
    $g$;
  END IF;

  -- YouTubePost. Excluded: title, description, scripts, URLs, captions, tags.
  IF to_regclass('public."YouTubePost"') IS NOT NULL THEN
    EXECUTE $g$
      GRANT SELECT (
        "id",
        "articleId",
        "status",
        "uploadStatus",
        "shortsStatus",
        "renderStatus",
        "scheduledFor",
        "createdAt",
        "updatedAt"
      ) ON "YouTubePost" TO ev_r11_observer
    $g$;
  END IF;

  -- PublishingQueue. Excluded: payload.
  IF to_regclass('public."PublishingQueue"') IS NOT NULL THEN
    EXECUTE $g$
      GRANT SELECT (
        "id",
        "articleId",
        "platform",
        "contentType",
        "status",
        "scheduledAt",
        "publishedAt",
        "createdAt",
        "updatedAt"
      ) ON "PublishingQueue" TO ev_r11_observer
    $g$;
  END IF;
END $$;

-- -----------------------------------------------------------------------------
-- 5. Explicit denials (credential / session / token / email / body)
-- -----------------------------------------------------------------------------
-- These REVOKEs are belt-and-braces. The role should have no grants on them.
-- Tables named from prisma/schema.prisma. Skip silently if absent.

DO $$
DECLARE
  denied text;
BEGIN
  FOREACH denied IN ARRAY ARRAY[
    'ConnectorCredential',
    'IdentitySession',
    'OrganizationInvitation',
    'AudienceProfile',
    'Subscriber',
    'NewsletterSubscriber',
    'ClientProfile'
  ]
  LOOP
    IF to_regclass(format('public.%I', denied)) IS NOT NULL THEN
      EXECUTE format('REVOKE ALL ON TABLE %I FROM ev_r11_observer', denied);
    END IF;
  END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- 6. Applicable RLS — SELECT policies only, and only if RLS is already on
-- -----------------------------------------------------------------------------
-- Production RLS is unobserved (M46). Proposed ENABLE RLS in
-- docs/security/proposed/20261030_deny_public_api_roles.sql was not executed
-- here. Executor policies in lib/youtube/ev-r11/database-guard.ts
-- (R11_DATABASE_ROLE_SQL) are for ev_r11_executor and were not applied here.
--
-- If a granted table already has relrowsecurity, a role without a policy is
-- denied (zero rows — a false clear). Create observer SELECT policies in that
-- case only. USING (true) so granted columns are visible.
-- Do not ENABLE RLS. Do not FORCE RLS. Do not add INSERT/UPDATE policies.
-- Table-owner bypass does not apply to the function: SECURITY INVOKER,
-- ev_r11_observer is not the table owner and is NOBYPASSRLS.

DO $$
DECLARE
  r record;
  policy_name text;
BEGIN
  FOR r IN
    SELECT c.relname
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relkind = 'r'
      AND c.relrowsecurity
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
  LOOP
    policy_name := 'ev_r11_observer_select_' || r.relname;
    IF NOT EXISTS (
      SELECT 1
      FROM pg_policies
      WHERE schemaname = 'public'
        AND tablename = r.relname
        AND policyname = policy_name
    ) THEN
      EXECUTE format(
        'CREATE POLICY %I ON %I FOR SELECT TO ev_r11_observer USING (true)',
        policy_name,
        r.relname
      );
    END IF;
  END LOOP;
END $$;

-- -----------------------------------------------------------------------------
-- 6b. Read-only active-jobs function (SECURITY INVOKER)
-- -----------------------------------------------------------------------------
-- Runs with the caller's privileges. GRANT EXECUTE only to ev_r11_observer.
-- Owner remains the provisioning session user. Do not ALTER OWNER TO
-- ev_r11_observer (that would risk owner RLS bypass if someone later set
-- SECURITY DEFINER).
--
-- Operational procedure: any RAISE is HOLD, never a clear. Prefer visible
-- HOLD rows so a reviewer can see the reason without mistaking an empty
-- set for a clear.
--
-- Claim columns: both must exist in pg_attribute and both must be selectable.
-- Missing, partial, or unreadable => HOLD row. Nested IF before
-- has_column_privilege (AND does not short-circuit; has_column_privilege
-- raises if the column is absent). The status-based AiJob listing is
-- additional evidence only; it is not a substitute that can return a clear.
--
-- RLS: for every table this function reads, if relrowsecurity then require a
-- SELECT/ALL policy TO ev_r11_observer. PUBLIC-only policies are not enough.
-- Restrictive SELECT/ALL policies HOLD only when they apply to ev_r11_observer
-- or PUBLIC. A restrictive policy for another role does not force HOLD.
-- If RLS is off, visibility is by grant; PUBLIC grants remain unobserved
-- until provisioning.
--
-- pg_locks: readable by ordinary roles. Do not hardcode lock visibility as
-- unverified. At runtime, SELECT from pg_locks as the invoker. If that
-- SELECT fails, emit HOLD pg_locks_unreadable and skip lock unions. If it
-- succeeds, evaluate advisory 357062661911 and FOR UPDATE row locks.
-- Non-superuser cannot see other sessions' query text; that is acceptable
-- when lock rows themselves are visible. Execution HOLD is a Director
-- decision, not a permanent SQL row.
--
-- RETURN QUERY columns are timestamp(3). Optional publication tables are
-- included only when present; if a table exists but a required column is
-- not selectable, RAISE so a missing grant cannot return a false-clear.

CREATE OR REPLACE FUNCTION public.ev_r11_observer_active_jobs()
RETURNS TABLE (
  source text,
  id text,
  type text,
  status text,
  claim_or_lock text,
  claimed_at timestamp(3),
  scheduled_at timestamp(3),
  started_at timestamp(3),
  completed_at timestamp(3),
  created_at timestamp(3),
  updated_at timestamp(3)
)
LANGUAGE plpgsql
VOLATILE
SECURITY INVOKER
SET search_path = pg_catalog, public
SET timezone = 'UTC'
AS $func$
DECLARE
  sql text;
  has_claim boolean := false;
  claim_by_exists boolean := false;
  claim_at_exists boolean := false;
  rel regclass;
  r record;
  has_observer_select boolean;
  has_restrictive boolean;
  hold_reason text;
  locks_readable boolean := false;
BEGIN
  sql := $empty$
    SELECT
      NULL::text AS source,
      NULL::text AS id,
      NULL::text AS type,
      NULL::text AS status,
      NULL::text AS claim_or_lock,
      NULL::timestamp(3) AS claimed_at,
      NULL::timestamp(3) AS scheduled_at,
      NULL::timestamp(3) AS started_at,
      NULL::timestamp(3) AS completed_at,
      NULL::timestamp(3) AS created_at,
      NULL::timestamp(3) AS updated_at
    WHERE false
  $empty$;

  -- pg_locks is readable by ordinary roles. HOLD only if this SELECT fails.
  BEGIN
    PERFORM 1 FROM pg_catalog.pg_locks LIMIT 1;
    locks_readable := true;
  EXCEPTION
    WHEN insufficient_privilege THEN
      locks_readable := false;
    WHEN OTHERS THEN
      locks_readable := false;
  END;

  rel := to_regclass('public."AiJob"');
  IF rel IS NULL
     OR NOT (
       has_column_privilege(current_user, rel, 'id', 'SELECT')
       AND has_column_privilege(current_user, rel, 'type', 'SELECT')
       AND has_column_privilege(current_user, rel, 'status', 'SELECT')
       AND has_column_privilege(current_user, rel, 'scheduledAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'startedAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'completedAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
     )
  THEN
    RAISE EXCEPTION 'ev_r11_observer missing SELECT on required AiJob columns';
  END IF;

  -- Existence from pg_catalog, not information_schema (privilege-filtered).
  SELECT EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedBy'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) INTO claim_by_exists;
  SELECT EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedAt'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) INTO claim_at_exists;

  IF claim_by_exists THEN
    IF claim_at_exists THEN
      IF has_column_privilege(current_user, rel, 'claimedBy', 'SELECT') THEN
        IF has_column_privilege(current_user, rel, 'claimedAt', 'SELECT') THEN
          has_claim := true;
        ELSE
          hold_reason := 'AiJob.claimedAt exists but is not SELECT-able — claims unobservable';
        END IF;
      ELSE
        hold_reason := 'AiJob.claimedBy exists but is not SELECT-able — claims unobservable';
      END IF;
    ELSE
      hold_reason := 'AiJob.claimedAt absent, claimedBy present — incomplete pair';
    END IF;
  ELSE
    IF claim_at_exists THEN
      hold_reason := 'AiJob.claimedBy absent, claimedAt present — incomplete pair';
    ELSE
      hold_reason := 'AiJob.claimedBy and claimedAt are absent — claims unobservable';
    END IF;
  END IF;

  IF NOT has_claim THEN
    sql := sql || format($hold_claim$
      UNION ALL
      SELECT 'HOLD'::text, 'claim_columns'::text, 'UNKNOWN'::text, 'HOLD'::text,
             %L::text,
             NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
             NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3)
    $hold_claim$, hold_reason);
  END IF;

  -- RLS: table-owner bypass does not apply (SECURITY INVOKER, observer is
  -- not owner, NOBYPASSRLS). If RLS is on without an observer SELECT policy,
  -- PostgreSQL default-deny would return zero rows — a false clear.
  FOR r IN
    SELECT c.relname, c.relrowsecurity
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
  LOOP
    IF NOT r.relrowsecurity THEN
      CONTINUE;
    END IF;
    SELECT EXISTS (
      SELECT 1
      FROM pg_policies p
      WHERE p.schemaname = 'public'
        AND p.tablename = r.relname
        AND p.cmd IN ('SELECT', 'ALL')
        AND 'ev_r11_observer' = ANY (p.roles)
    ) INTO has_observer_select;
    -- Restrictive HOLD only when the policy applies to ev_r11_observer or
    -- PUBLIC. A restrictive policy for another role does not force HOLD.
    SELECT EXISTS (
      SELECT 1
      FROM pg_policies p
      WHERE p.schemaname = 'public'
        AND p.tablename = r.relname
        AND p.permissive = 'RESTRICTIVE'
        AND p.cmd IN ('SELECT', 'ALL')
        AND (
          'ev_r11_observer' = ANY (p.roles)
          OR 'public' = ANY (p.roles)
        )
    ) INTO has_restrictive;
    IF NOT has_observer_select THEN
      sql := sql || format($hold_rls$
        UNION ALL
        SELECT 'HOLD'::text, %L::text, 'UNKNOWN'::text, 'HOLD'::text,
               %L::text,
               NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
               NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3)
      $hold_rls$,
        'rls_' || r.relname,
        'relrowsecurity on ' || r.relname || ' without SELECT/ALL policy TO ev_r11_observer — rows would be hidden'
      );
    END IF;
    IF has_restrictive THEN
      sql := sql || format($hold_rls_r$
        UNION ALL
        SELECT 'HOLD'::text, %L::text, 'UNKNOWN'::text, 'HOLD'::text,
               %L::text,
               NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
               NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3)
      $hold_rls_r$,
        'rls_restrictive_' || r.relname,
        'restrictive SELECT/ALL RLS policy on ' || r.relname || ' applies to ev_r11_observer or PUBLIC'
      );
    END IF;
  END LOOP;

  IF has_claim THEN
    sql := sql || $aijob_claim$
      UNION ALL
      SELECT 'AiJob'::text, j.id, j.type, j.status, j."claimedBy",
             CAST(j."claimedAt" AS timestamp(3)),
             CAST(j."scheduledAt" AS timestamp(3)),
             CAST(j."startedAt" AS timestamp(3)),
             CAST(j."completedAt" AS timestamp(3)),
             CAST(j."createdAt" AS timestamp(3)),
             CAST(j."updatedAt" AS timestamp(3))
      FROM "AiJob" j
      WHERE j.status IN ('running', 'reserved', 'reconcile_required')
         OR (j.status = 'queued' AND j."scheduledAt" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes'))
         OR (
           (j."claimedBy" IS NOT NULL OR j."claimedAt" IS NOT NULL)
           AND j.status NOT IN ('completed', 'failed', 'revoked', 'cancelled', 'canceled')
         )
    $aijob_claim$;
  ELSE
    -- Status-based evidence only. HOLD claim_columns is already in the
    -- result, so this arm cannot be mistaken for a clear.
    sql := sql || $aijob_status$
      UNION ALL
      SELECT 'AiJob'::text, j.id, j.type, j.status, NULL::text, NULL::timestamp(3),
             CAST(j."scheduledAt" AS timestamp(3)),
             CAST(j."startedAt" AS timestamp(3)),
             CAST(j."completedAt" AS timestamp(3)),
             CAST(j."createdAt" AS timestamp(3)),
             CAST(j."updatedAt" AS timestamp(3))
      FROM "AiJob" j
      WHERE j.status IN ('running', 'reserved', 'reconcile_required')
         OR (j.status = 'queued' AND j."scheduledAt" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes'))
    $aijob_status$;
  END IF;

  rel := to_regclass('public."Article"');
  IF rel IS NULL
     OR NOT (
       has_column_privilege(current_user, rel, 'id', 'SELECT')
       AND has_column_privilege(current_user, rel, 'status', 'SELECT')
       AND has_column_privilege(current_user, rel, 'scheduledFor', 'SELECT')
       AND has_column_privilege(current_user, rel, 'publishedAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
     )
  THEN
    RAISE EXCEPTION 'ev_r11_observer missing SELECT on required Article columns';
  END IF;
  sql := sql || $article$
    UNION ALL
    SELECT 'Article'::text, a.id, NULL::text, a.status, NULL::text, NULL::timestamp(3),
           CAST(a."scheduledFor" AS timestamp(3)), NULL::timestamp(3),
           CAST(a."publishedAt" AS timestamp(3)),
           CAST(a."createdAt" AS timestamp(3)),
           CAST(a."updatedAt" AS timestamp(3))
    FROM "Article" a
    WHERE a.status IN ('approved', 'scheduled')
      AND a."scheduledFor" IS NOT NULL
      AND a."scheduledFor" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes')
  $article$;

  rel := to_regclass('public."AiScheduledOperation"');
  IF rel IS NULL
     OR NOT (
       has_column_privilege(current_user, rel, 'id', 'SELECT')
       AND has_column_privilege(current_user, rel, 'name', 'SELECT')
       AND has_column_privilege(current_user, rel, 'type', 'SELECT')
       AND has_column_privilege(current_user, rel, 'status', 'SELECT')
       AND has_column_privilege(current_user, rel, 'lastRunAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'nextRunAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
     )
  THEN
    RAISE EXCEPTION 'ev_r11_observer missing SELECT on required AiScheduledOperation columns';
  END IF;
  sql := sql || $sched$
    UNION ALL
    SELECT 'AiScheduledOperation'::text, o.id, o.type, o.status, o.name, NULL::timestamp(3),
           CAST(o."nextRunAt" AS timestamp(3)),
           CAST(o."lastRunAt" AS timestamp(3)),
           NULL::timestamp(3),
           CAST(o."createdAt" AS timestamp(3)),
           CAST(o."updatedAt" AS timestamp(3))
    FROM "AiScheduledOperation" o
    WHERE o.status = 'active'
      AND o."nextRunAt" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes')
  $sched$;

  rel := to_regclass('public."OperationalEvent"');
  IF rel IS NULL
     OR NOT (
       has_column_privilege(current_user, rel, 'id', 'SELECT')
       AND has_column_privilege(current_user, rel, 'type', 'SELECT')
       AND has_column_privilege(current_user, rel, 'status', 'SELECT')
       AND has_column_privilege(current_user, rel, 'entityId', 'SELECT')
       AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
       AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
     )
  THEN
    RAISE EXCEPTION 'ev_r11_observer missing SELECT on required OperationalEvent columns';
  END IF;
  sql := sql || $opev$
    UNION ALL
    SELECT 'OperationalEvent'::text, e.id, e.type, e.status, e."entityId", NULL::timestamp(3),
           NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
           CAST(e."createdAt" AS timestamp(3)),
           CAST(e."updatedAt" AS timestamp(3))
    FROM "OperationalEvent" e
    WHERE e.type = 'channel_execution_claim'
      AND NOT EXISTS (
        SELECT 1
        FROM "OperationalEvent" outc
        WHERE outc.type = 'channel_execution_outcome'
          AND outc."entityId" IS NOT DISTINCT FROM e."entityId"
          AND outc."createdAt" >= e."createdAt"
      )
  $opev$;

  rel := to_regclass('public."SocialPost"');
  IF rel IS NOT NULL THEN
    IF NOT (
      has_column_privilege(current_user, rel, 'id', 'SELECT')
      AND has_column_privilege(current_user, rel, 'articleId', 'SELECT')
      AND has_column_privilege(current_user, rel, 'platform', 'SELECT')
      AND has_column_privilege(current_user, rel, 'status', 'SELECT')
      AND has_column_privilege(current_user, rel, 'publishedAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'scheduledFor', 'SELECT')
      AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
    ) THEN
      RAISE EXCEPTION 'ev_r11_observer missing SELECT on existing SocialPost columns';
    END IF;
    sql := sql || $social$
      UNION ALL
      SELECT 'SocialPost'::text, s.id, s.platform, s.status, s."articleId", NULL::timestamp(3),
             CAST(s."scheduledFor" AS timestamp(3)), NULL::timestamp(3),
             CAST(s."publishedAt" AS timestamp(3)),
             CAST(s."createdAt" AS timestamp(3)),
             CAST(s."updatedAt" AS timestamp(3))
      FROM "SocialPost" s
      WHERE s.status = 'publishing'
         OR s.status = 'approved'
         OR (
           s.status = 'scheduled'
           AND s."scheduledFor" IS NOT NULL
           AND s."scheduledFor" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes')
         )
    $social$;
  END IF;

  rel := to_regclass('public."Newsletter"');
  IF rel IS NOT NULL THEN
    IF NOT (
      has_column_privilege(current_user, rel, 'id', 'SELECT')
      AND has_column_privilege(current_user, rel, 'articleId', 'SELECT')
      AND has_column_privilege(current_user, rel, 'status', 'SELECT')
      AND has_column_privilege(current_user, rel, 'sentAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'scheduledFor', 'SELECT')
      AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
    ) THEN
      RAISE EXCEPTION 'ev_r11_observer missing SELECT on existing Newsletter columns';
    END IF;
    sql := sql || $news$
      UNION ALL
      SELECT 'Newsletter'::text, n.id, NULL::text, n.status, n."articleId", NULL::timestamp(3),
             CAST(n."scheduledFor" AS timestamp(3)), NULL::timestamp(3),
             CAST(n."sentAt" AS timestamp(3)),
             CAST(n."createdAt" AS timestamp(3)),
             CAST(n."updatedAt" AS timestamp(3))
      FROM "Newsletter" n
      WHERE n.status = 'partially-sent'
         OR (
           n.status = 'approved'
           AND n."sentAt" IS NULL
         )
    $news$;
  END IF;

  rel := to_regclass('public."YouTubePost"');
  IF rel IS NOT NULL THEN
    IF NOT (
      has_column_privilege(current_user, rel, 'id', 'SELECT')
      AND has_column_privilege(current_user, rel, 'articleId', 'SELECT')
      AND has_column_privilege(current_user, rel, 'status', 'SELECT')
      AND has_column_privilege(current_user, rel, 'uploadStatus', 'SELECT')
      AND has_column_privilege(current_user, rel, 'scheduledFor', 'SELECT')
      AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
    ) THEN
      RAISE EXCEPTION 'ev_r11_observer missing SELECT on existing YouTubePost columns';
    END IF;
    -- Due/in-flight only. Candidate 49d9095b writes uploadStatus='scheduled'
    -- with scheduledFor (app/api/youtube/schedule-upload/route.ts) and does
    -- not clear scheduledFor after completion. Do not flag leftover
    -- scheduledFor on uploadStatus='uploaded' (src/lib/youtube/upload.local.ts)
    -- or completed shortsStatus/renderStatus 'rendered'/'uploaded'.
    sql := sql || $yt$
      UNION ALL
      SELECT 'YouTubePost'::text, y.id, y."uploadStatus", y.status, y."articleId",
             NULL::timestamp(3), CAST(y."scheduledFor" AS timestamp(3)),
             NULL::timestamp(3), NULL::timestamp(3),
             CAST(y."createdAt" AS timestamp(3)),
             CAST(y."updatedAt" AS timestamp(3))
      FROM "YouTubePost" y
      WHERE y."uploadStatus" = 'scheduled'
        AND y."scheduledFor" IS NOT NULL
        AND y."scheduledFor" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes')
    $yt$;
  END IF;

  rel := to_regclass('public."PublishingQueue"');
  IF rel IS NOT NULL THEN
    IF NOT (
      has_column_privilege(current_user, rel, 'id', 'SELECT')
      AND has_column_privilege(current_user, rel, 'articleId', 'SELECT')
      AND has_column_privilege(current_user, rel, 'platform', 'SELECT')
      AND has_column_privilege(current_user, rel, 'status', 'SELECT')
      AND has_column_privilege(current_user, rel, 'scheduledAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'publishedAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'createdAt', 'SELECT')
      AND has_column_privilege(current_user, rel, 'updatedAt', 'SELECT')
    ) THEN
      RAISE EXCEPTION 'ev_r11_observer missing SELECT on existing PublishingQueue columns';
    END IF;
    sql := sql || $queue$
      UNION ALL
      SELECT 'PublishingQueue'::text, q.id, q.platform, q.status, q."articleId",
             NULL::timestamp(3), CAST(q."scheduledAt" AS timestamp(3)),
             NULL::timestamp(3), CAST(q."publishedAt" AS timestamp(3)),
             CAST(q."createdAt" AS timestamp(3)),
             CAST(q."updatedAt" AS timestamp(3))
      FROM "PublishingQueue" q
      WHERE q.status IN ('pending', 'scheduled')
        AND q."scheduledAt" IS NOT NULL
        AND q."scheduledAt" <= ((now() AT TIME ZONE 'UTC') + interval '15 minutes')
    $queue$;
  END IF;

  IF NOT locks_readable THEN
    sql := sql || $hold_locks$
      UNION ALL
      SELECT 'HOLD'::text, 'pg_locks_unreadable'::text, 'UNKNOWN'::text,
             'HOLD'::text,
             'SELECT from pg_locks failed for ev_r11_observer; advisory 357062661911 and FOR UPDATE not evaluated'::text,
             NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
             NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3)
    $hold_locks$;
  ELSE
    sql := sql || $locks$
      UNION ALL
      SELECT 'pg_locks_advisory'::text, NULL::text, 'R11_LOCK_ID'::text,
             CASE WHEN l.granted THEN 'held' ELSE 'waiting' END, l.pid::text,
             NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
             NULL::timestamp(3), NULL::timestamp(3)
      FROM pg_locks l
      WHERE l.locktype = 'advisory'
        AND l.objsubid = 1
        AND ((l.classid::bigint << 32) + l.objid::bigint) = 357062661911::bigint
      UNION ALL
      SELECT 'pg_locks_row'::text, NULL::text, c.relname, l.mode, l.pid::text,
             NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3), NULL::timestamp(3),
             NULL::timestamp(3), NULL::timestamp(3)
      FROM pg_locks l
      JOIN pg_class c ON c.oid = l.relation
      JOIN pg_namespace n ON n.oid = c.relnamespace
      WHERE n.nspname = 'public'
        AND c.relname IN (
          'Article', 'AiJob', 'SocialPost', 'YouTubePost', 'PublishingQueue', 'Newsletter'
        )
        AND l.mode IN (
          'RowShareLock', 'RowExclusiveLock', 'ShareRowExclusiveLock',
          'ExclusiveLock', 'AccessExclusiveLock'
        )
    $locks$;
  END IF;

  RETURN QUERY EXECUTE sql;
END;
$func$;

-- Function owner is the provisioning session user, not ev_r11_observer.
-- Do not: ALTER FUNCTION public.ev_r11_observer_active_jobs() OWNER TO ev_r11_observer;

REVOKE ALL ON FUNCTION public.ev_r11_observer_active_jobs() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.ev_r11_observer_active_jobs() TO ev_r11_observer;

-- -----------------------------------------------------------------------------
-- 6c. Owner-session claim-column presence (provisioning role)
-- -----------------------------------------------------------------------------
-- Run before switching to ev_r11_observer. Catalog presence, not grants.
-- Record claimed_by_exists and claimed_at_exists. The observer session must
-- not re-decide existence from information_schema (privilege-filtered).
-- If either is false, or only one is true, the function emits HOLD
-- claim_columns. A status-only AiJob listing is not a clear.

SELECT
  'ev_r11_owner_claim_column_presence'::text AS check_name,
  EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedBy'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) AS claimed_by_exists,
  EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedAt'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) AS claimed_at_exists;

SELECT
  p.proname,
  pg_get_userbyid(p.proowner) AS function_owner,
  p.prosecdef AS security_definer_must_be_false,
  p.proconfig AS proconfig_must_lock_search_path
FROM pg_proc p
JOIN pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public'
  AND p.proname = 'ev_r11_observer_active_jobs';

DO $$
DECLARE
  claimed_by_exists boolean;
  claimed_at_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedBy'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) INTO claimed_by_exists;
  SELECT EXISTS (
    SELECT 1
    FROM pg_attribute a
    JOIN pg_class c ON c.oid = a.attrelid
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'AiJob'
      AND a.attname = 'claimedAt'
      AND a.attnum > 0
      AND NOT a.attisdropped
  ) INTO claimed_at_exists;
  RAISE NOTICE 'ev_r11_owner_claim_column_presence claimed_by_exists=% claimed_at_exists=%',
    claimed_by_exists, claimed_at_exists;
END $$;

COMMIT;

-- =============================================================================
-- 7. Verification query — Director runs AFTER provisioning, as ev_r11_observer
-- =============================================================================
-- NOT EXECUTED by this agent. Connect as ev_r11_observer to
-- kqptdgbttfuqkzxzbazw only. Always ROLLBACK.
-- Any RAISE is HOLD. After later authorised verification the wrapper may
-- return CLEAR only when hold_rows = 0 and evidence_rows = 0. Until that
-- verification, operational procedure stays HOLD; the SQL does not hardcode
-- an unconditional HOLD. Post-provision: SELECT from pg_locks must succeed
-- as ev_r11_observer (see ev-r11-observer-active-jobs.sql).
--
-- Column-level SELECT grants do not imply has_table_privilege(..., 'SELECT').
-- Verify granted columns with has_column_privilege. Expect true on granted
-- columns, false on Article.content and AiJob.payload (and other excluded
-- columns). Table-level INSERT/UPDATE/DELETE/TRUNCATE must stay false.
--
-- Claim columns: use the owner-session record from section 6c. Do not
-- decide claimedBy/claimedAt existence from information_schema as
-- ev_r11_observer. Call has_column_privilege on those names only when
-- the owner check found the named column. Missing, partial, or unreadable
-- => HOLD, never a clear.
--
-- Expected:
--   * current_user = ev_r11_observer
--   * rolsuper, rolbypassrls, rolcreatedb, rolcreaterole all false
--   * default_transaction_read_only = on
--   * has_column_privilege SELECT true on granted columns
--   * has_column_privilege SELECT false on Article.content and AiJob.payload
--   * has_table_privilege INSERT/UPDATE/DELETE/TRUNCATE false
--   * UPDATE fails with permission denied even after SET read_write
--   * prosecdef = false; function_owner is not ev_r11_observer
--   * EXECUTE true for ev_r11_observer, false for PUBLIC
--
-- BEGIN;
-- SET TRANSACTION READ ONLY;
--
-- SELECT current_user, session_user, current_database(),
--        current_setting('transaction_read_only') AS txn_read_only,
--        current_setting('statement_timeout') AS statement_timeout,
--        current_setting('default_transaction_read_only') AS default_ro;
--
-- SELECT r.rolname, r.rolsuper, r.rolbypassrls, r.rolcreatedb, r.rolcreaterole,
--        r.rolcanlogin, r.rolinherit, r.rolconnlimit
-- FROM pg_roles r
-- WHERE r.rolname = current_user;
--
-- SELECT p.proname, pg_get_userbyid(p.proowner) AS function_owner,
--        p.prosecdef AS security_definer_must_be_false, p.proconfig
-- FROM pg_proc p
-- JOIN pg_namespace n ON n.oid = p.pronamespace
-- WHERE n.nspname = 'public' AND p.proname = 'ev_r11_observer_active_jobs';
--
-- SELECT c.relname,
--        has_table_privilege(current_user, c.oid, 'INSERT') AS ins,
--        has_table_privilege(current_user, c.oid, 'UPDATE') AS upd,
--        has_table_privilege(current_user, c.oid, 'DELETE') AS del,
--        has_table_privilege(current_user, c.oid, 'TRUNCATE') AS trn
-- FROM pg_class c
-- JOIN pg_namespace n ON n.oid = c.relnamespace
-- WHERE n.nspname = 'public'
--   AND c.relname IN (
--     'Article','AiJob','AiScheduledOperation','OperationalEvent',
--     'SocialPost','Newsletter','YouTubePost','PublishingQueue',
--     'ConnectorCredential','IdentitySession','OrganizationInvitation'
--   );
--
-- WITH owner_claim_presence(claimed_by_exists, claimed_at_exists) AS (
--   VALUES (false, false)
-- )
-- SELECT
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'id', 'SELECT') AS article_id,
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'status', 'SELECT') AS article_status,
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'scheduledFor', 'SELECT') AS article_scheduled_for,
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'publishedAt', 'SELECT') AS article_published_at,
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'createdAt', 'SELECT') AS article_created_at,
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'updatedAt', 'SELECT') AS article_updated_at,
--   has_column_privilege(current_user, to_regclass('public."Article"'), 'content', 'SELECT') AS article_content_must_be_false,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'id', 'SELECT') AS aijob_id,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'type', 'SELECT') AS aijob_type,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'status', 'SELECT') AS aijob_status,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'scheduledAt', 'SELECT') AS aijob_scheduled_at,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'startedAt', 'SELECT') AS aijob_started_at,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'completedAt', 'SELECT') AS aijob_completed_at,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'createdAt', 'SELECT') AS aijob_created_at,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'updatedAt', 'SELECT') AS aijob_updated_at,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'payload', 'SELECT') AS aijob_payload_must_be_false,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'result', 'SELECT') AS aijob_result_must_be_false,
--   has_column_privilege(current_user, to_regclass('public."AiJob"'), 'error', 'SELECT') AS aijob_error_must_be_false,
--   CASE WHEN p.claimed_by_exists THEN
--     has_column_privilege(current_user, to_regclass('public."AiJob"'), 'claimedBy', 'SELECT')
--   END AS aijob_claimed_by_if_present,
--   CASE WHEN p.claimed_at_exists THEN
--     has_column_privilege(current_user, to_regclass('public."AiJob"'), 'claimedAt', 'SELECT')
--   END AS aijob_claimed_at_if_present
-- FROM owner_claim_presence p;
--
-- WITH need(table_name, column_name) AS (
--   VALUES
--     ('SocialPost','id'),('SocialPost','articleId'),('SocialPost','platform'),
--     ('SocialPost','status'),('SocialPost','publishedAt'),('SocialPost','scheduledFor'),
--     ('SocialPost','createdAt'),('SocialPost','updatedAt'),
--     ('Newsletter','id'),('Newsletter','articleId'),('Newsletter','status'),
--     ('Newsletter','sentAt'),('Newsletter','scheduledFor'),
--     ('Newsletter','createdAt'),('Newsletter','updatedAt'),
--     ('YouTubePost','id'),('YouTubePost','articleId'),('YouTubePost','status'),
--     ('YouTubePost','uploadStatus'),('YouTubePost','shortsStatus'),
--     ('YouTubePost','renderStatus'),('YouTubePost','scheduledFor'),
--     ('YouTubePost','createdAt'),('YouTubePost','updatedAt'),
--     ('PublishingQueue','id'),('PublishingQueue','articleId'),
--     ('PublishingQueue','platform'),('PublishingQueue','contentType'),
--     ('PublishingQueue','status'),('PublishingQueue','scheduledAt'),
--     ('PublishingQueue','publishedAt'),('PublishingQueue','createdAt'),
--     ('PublishingQueue','updatedAt')
-- )
-- SELECT n.table_name, n.column_name
-- FROM need n
-- WHERE to_regclass(format('%I.%I', 'public', n.table_name)) IS NOT NULL
--   AND NOT has_column_privilege(
--     current_user,
--     to_regclass(format('%I.%I', 'public', n.table_name)),
--     n.column_name,
--     'SELECT'
--   );
-- -- Expect zero rows. Non-zero = FAIL verification (HOLD, not a clear).
--
-- SELECT has_function_privilege(
--          current_user,
--          'public.ev_r11_observer_active_jobs()',
--          'EXECUTE'
--        ) AS can_execute_active_jobs_must_be_true;
--
-- SELECT has_function_privilege(
--          'public',
--          'public.ev_r11_observer_active_jobs()',
--          'EXECUTE'
--        ) AS public_execute_must_be_false;
--
-- -- Post-provision as ev_r11_observer: SELECT from pg_locks must succeed.
-- -- Exception is HOLD. If it succeeds, the function evaluates advisory
-- -- 357062661911 and FOR UPDATE. Query text of other sessions is not required.
-- SELECT COUNT(*) AS pg_locks_select_ok FROM pg_locks;
--
-- -- Then run ev-r11-observer-active-jobs.sql wrapper (always ROLLBACK).
-- -- Prove writes fail even if the session GUC is flipped (USERSET):
-- SET default_transaction_read_only = off;
-- UPDATE "AiJob" SET "status" = "status" WHERE false;
-- -- expect: permission denied for table AiJob
--
-- ROLLBACK;

-- End of review-only provision script. NOT EXECUTED.
