# EV-R11 Gate A — Production observer provisioning package

Authority: David George, Director
Recorded: 30 December 2026, 19:29 ACDT.
Revised: 30 December 2026, 19:52 ACDT (remove hardcoded HOLD; pg_locks SELECT check; scoped restrictive RLS).
Revised: 30 December 2026, 20:53 ACDT (align SocialPost and Newsletter predicates with the accepted owner inspection). PR #43 remains the reviewed baseline at `0c9ef3e9`. This revision is separately reviewable and is not executed.
Revised: 30 December 2026, 21:40 ACDT (documentation only: align section 8 social and newsletter coverage with the corrected observer predicates, and record that the accepted Production inspection verified the claim columns and `AiJob_claimedBy_idx`). SQL files are unchanged. PR #44 remains the reviewed SQL baseline at `7029a7ec`. This revision is separately reviewable and is not executed.
Candidate: `49d9095b1ace8e6ce35619d4f3a84b2b2b137327` on `cursor/ev-r11-final-19ea`.
`main`: `7b81249cdc0e4b30766669c0818684415fc557d6`.
PR [#42](https://github.com/Dphoshoba/sovereign-ai-system/pull/42): open **draft**, unmerged (`merged: false`). Head SHA reconfirmed `49d9095b1ace8e6ce35619d4f3a84b2b2b137327`. This package does not modify PR #42 or that branch.
Production Supabase: `kqptdgbttfuqkzxzbazw`. Preview `emmzoeeaznhpwevqprkn` is not a stand-in.

**Director decision:** observer architecture **APPROVED IN PRINCIPLE**. **EXECUTION HOLD.**
This decision does **not** authorise execution.

**Classification:** Director-review design package. **NOT EXECUTED.** Independent review of this documentation is the next step.

Nothing in this package was applied. No SQL was run. No database was contacted. Preview credentials were not used. No credential, GitHub environment, secret, or role was created. Production permissions were not changed. PR #42 was not marked ready and was not merged. No deploy, promote, rollback, or cron invoke. YouTube executor, unattended staging, and `R11_LIVE_ACTIVATION` were not enabled. No secret value is printed here. Production crons were not paused (that would be a separate Director approval, **not granted now**).

Companion files in this documentation-only tree (SQL has no YAML frontmatter; store copies used for drafting include YAML attribution only):

- `docs/operations/ev-r11-observer/ev-r11-observer-provision.sql`
- `docs/operations/ev-r11-observer/ev-r11-observer-active-jobs.sql`
- `docs/operations/ev-r11-observer/ev-r11-observer-revoke.sql`

Each later action keeps its own approval. Approval of this package is not approval to execute the SQL, create the environment, merge Gate A, or deploy.

## What changed in this revision

Relative to the 19:50 ACDT package (commit `4f59a282`):

1. **No hardcoded HOLD.** `ev_r11_observer_active_jobs()` no longer always emits `pg_locks_visibility_unverified`. The wrapper no longer always emits `observer_gate HOLD/NOT_CLEAR`. After later authorised verification, the wrapper returns **CLEAR** only when `hold_rows = 0` and `evidence_rows = 0`. Execution HOLD remains a Director procedure until that verification — not a permanent SQL result.
2. **pg_locks.** Ordinary roles can `SELECT` `pg_locks`. Post-provision check as `ev_r11_observer`: `SELECT COUNT(*) FROM pg_locks` must succeed. Failure → HOLD `pg_locks_unreadable` and lock arms are not evaluated. Success → advisory `357062661911` and `FOR UPDATE` rows are evaluated. Other sessions’ query text is not required.
3. **Restrictive RLS.** HOLD only when a restrictive `SELECT`/`ALL` policy applies to `ev_r11_observer` or `PUBLIC`. A restrictive policy for another role does not force HOLD.
4. **Fail-closed kept.** Missing, partial, or unreadable claim columns → HOLD. RLS on without an observer `SELECT`/`ALL` policy → HOLD. RAISE → HOLD. Evidence rows block. Zero function rows with no HOLD is the only future SQL clear. No ENABLE/FORCE RLS. No `BYPASSRLS`.
5. **Cutover.** Safe interval can complete after verification when the wrapper is CLEAR, the rechecked `*/15` and unmeasured Vercel rule hold, and editor-auth plus daily pipeline are rechecked (or remain HOLD if those paths cannot be observed).

## 1. Publication job models (candidate `49d9095b`)

Reconfirmed from `git show 49d9095b:…` after fetching `origin/main` and `origin/cursor/ev-r11-final-19ea`. Production schema remains unobserved (see `m46-production-readonly-assessment.md`).

| Object | Where defined | Lock / claim | Status values used by publication paths |
| --- | --- | --- | --- |
| `Article` | `prisma/schema.prisma`; `scheduledFor` in `prisma/migrations/20260511125924_add_article_scheduling/migration.sql` | `SELECT "id" FROM "Article" WHERE "id" = $1 FOR UPDATE` in `lib/publishing/article-lifecycle.ts` (`lockArticleForGovernance`) | Prisma enum maps `review-required`. Runtime also uses `approved`, `scheduled`, `published`. `publishDueArticles` selects `status IN ('approved','scheduled')` with `scheduledFor <= now`. Publish writes `status = 'published'` and clears `scheduledFor`. |
| `AiJob` | `prisma/migrations/20260511233957_add_ai_jobs_queue/migration.sql`; candidate Prisma adds nullable `claimedBy`, `claimedAt`, `@@index([claimedBy])` | Claim columns used by YouTube executor (`lib/youtube/cloud-jobs/claim.ts`, `lib/youtube/cloud-executor/queue-pass.ts`). Website job runner (`app/api/ai/jobs/run/route.ts`) sets `status = 'running'` then `completed` / `failed` and does **not** set `claimedBy`. | Default `queued`. Runner: `running`, `completed`, `failed`. Executor SQL also uses `reserved` (insert policy in `database-guard.ts`) and `reconcile_required`. Types include `publish-scheduled`, `youtube-upload-long`, `youtube-upload-shorts`. |
| `AiScheduledOperation` | `prisma/migrations/20260512115904_add_ai_scheduled_operations/migration.sql` | None in repo SQL | Default `active`. `nextRunAt` / `lastRunAt`. |
| `OperationalEvent` | `prisma/migrations/20260515150235_add_operational_event_bus/migration.sql` | Channel claim ledger: type `channel_execution_claim`, `claimedAt` **inside** `payload` JSON (`lib/publishing/channel-execution-ledger.ts`). Outcome type `channel_execution_outcome`. | Default `new`. |
| `SocialPost` | Prisma model; **no** `CREATE TABLE` in `prisma/migrations` | `SELECT "id" FROM "SocialPost" WHERE "id" = $1 FOR UPDATE` in `lib/social/publish-twitter-post.ts` | `review-required`, `approved`, `published`, `publishing` (director checklist), `scheduled` (tests). |
| `Newsletter` | Prisma model; **no** `CREATE TABLE` in tracked migrations | None found | Default `review-required`. `scheduledFor`, `sentAt`. In-flight leftover: `partially-sent`. |
| `YouTubePost` | Prisma model; **no** `CREATE TABLE` in tracked migrations | `FOR UPDATE` in `lib/youtube/ev-r11/enqueue.ts` | Generate writes `status = 'review-required'`. Schedule-upload writes `uploadStatus = 'scheduled'` with `scheduledFor`. Completed local upload writes `uploadStatus = 'uploaded'`. Resting `review-required` / `uploaded` / `rendered` rows are not cutover-unsafe. |
| `PublishingQueue` | Prisma model; **no** `CREATE TABLE` in tracked migrations | Updated to `published` inside the article publish transaction (`article-lifecycle.ts`) | Default `pending`. Tests also use `scheduled`. |

Advisory lock: `R11_LOCK_ID = 357062661911` via `pg_try_advisory_lock` / `pg_advisory_unlock` in `lib/youtube/ev-r11/executor.ts` (YouTube executor; currently disabled on the candidate). Website `publish-scheduled` does not take this lock.

Scheduling path:

1. Vercel cron `*/15 * * * *` → `GET/POST /api/cron/publish-scheduled` → `publishDueArticles`.
2. Daily `0 0 * * *` → `/api/cron/run-pipeline` also calls `publishDueArticles` in-process after discovery.
3. Editor-auth `POST /api/ai/jobs/run` may run a queued `AiJob` of type `publish-scheduled` (YouTube upload types excluded from that runner on the candidate).

`vercel.json` on the candidate matches `main` (253 bytes; SHA-256 `7f52e34c114b7d70586e3f7b297698e07566b80b2a999e58f7dd6a114f22f01f`; crons unchanged).

## 2. HOLD rules (cutover gate)

These rules replace “zero rows from the function = safe to deploy”. Execution HOLD is a **Director decision**. The SQL does not hardcode an unconditional HOLD.

| Result | Meaning | After later authorised verification |
| --- | --- | --- |
| Function `RAISE EXCEPTION` | Missing required grants, missing required tables/columns, `pg_locks` SELECT failure that is not caught, or other execution failure | **HOLD** (never a clear) |
| Any function row with `source = 'HOLD'` | Claim columns missing/partial/unreadable; RLS on without observer SELECT/ALL; restrictive SELECT/ALL applying to observer or PUBLIC; `pg_locks` SELECT failed | **HOLD** |
| Any other function row | Unsafe publication / lock evidence | **Block** (`observer_gate` = `UNSAFE`) |
| Wrapper `observer_gate` | Dedicated status a reviewer can see | `CLEAR` only when `hold_rows = 0` and `evidence_rows = 0`; else `HOLD` or `UNSAFE` |
| Zero function rows and no HOLD | Table-backed predicates empty and pg_locks SELECT succeeded | The **only** future SQL clear (`observer_gate` = `CLEAR`) |

Until that later verification, **operational procedure stays HOLD**. A SQL `CLEAR` is not authority to cut over.

**Claim columns (AiJob).** If `claimedBy` or `claimedAt` is missing, only one of the two is present, or either exists but is not `SELECT`-able by `ev_r11_observer`, the function appends a HOLD row (`id = 'claim_columns'`, `status = 'HOLD'`). It still lists `running` / `queued`-due / `reserved` / `reconcile_required` as evidence. That status listing is **not** a substitute that can return a clear. Nested `has_column_privilege` runs only after `pg_attribute` shows the named column exists (AND is not assumed to short-circuit; `has_column_privilege` raises if the column is absent).

**RLS.** See §4.

**Locks.** `pg_locks` is readable by ordinary roles. Post-provision, as `ev_r11_observer`: `SELECT COUNT(*) FROM pg_locks` must succeed. If it fails, the function/wrapper HOLDs (`pg_locks_unreadable`) and does not evaluate lock arms. If it succeeds, advisory `357062661911` and `FOR UPDATE` row locks are evaluated. A non-superuser still cannot see other sessions’ query text; that is acceptable when lock rows themselves are visible.

**Review query.** Use the wrapper in `ev-r11-observer-active-jobs.sql`, including the `pg_locks` SELECT. A raise, a HOLD row, or a non-zero evidence row blocks cutover. `observer_gate` = `CLEAR` is the only SQL clear, and only after later authorised verification.

## 3. Unsafe Production cutover states

Any of the following makes a Production cutover **unsafe**. These remain the evidence predicates in `public.ev_r11_observer_active_jobs()`. A 19:15 ACDT cycle with `eligible: 0` is not proof of global inactivity (`gate-a-1915-cycle-evidence.md`).

| State | Why it is unsafe |
| --- | --- |
| `Article.status IN ('approved','scheduled')` and `scheduledFor` due or within the next 15 minutes | Next `publish-scheduled` invocation will claim (`FOR UPDATE`) and publish (`lib/publishing/publish-due-articles.ts`). |
| `AiJob.status = 'running'` | Job runner or executor holds the row. |
| `AiJob.status = 'queued'` and `scheduledAt` due or within the next 15 minutes | Matches `app/api/ai/jobs/run/route.ts` (`queued`, `scheduledAt <= now`, youtube upload types excluded there) and the YouTube worker/executor queued claim (`scheduledAt <= now`). Future queued rows outside the window are not flagged. |
| `AiJob.status IN ('reserved','reconcile_required')` | Executor reservation (`database-guard.ts`) / reconcile (`cloud-executor/queue-pass.ts`, `executor.ts`). |
| `AiJob.claimedBy` or `claimedAt` not null, and status not in `completed`, `failed`, `revoked`, `cancelled`, `canceled` | Live claim, matching the accepted owner inspection. A terminal status with leftover claim fields is not flagged. An unknown non-terminal status with a claim remains flagged. Observable only when **both** columns exist and are selectable. Otherwise HOLD, not a clear. |
| `SocialPost.status = 'publishing'` | In-flight social send (`lib/publishing/director-checklist.ts`). |
| `SocialPost.status = 'approved'`, or `status = 'scheduled'` with `scheduledFor` in the window | Matches the accepted owner-inspection predicate. `approved` is flagged even when `scheduledFor` is null or outside the window. The send path requires `approved` and does not read `scheduledFor`. Resting `review-required` / `published` are not flagged. |
| `Newsletter.status = 'partially-sent'`, or `status = 'approved'` with `sentAt` null | Matches the accepted owner-inspection predicate. An approved unsent newsletter is flagged even when `scheduledFor` is null or outside the window. Resting `review-required` is not flagged merely because `scheduledFor` is due. `partially-sent` must not be resent from this review. |
| `PublishingQueue.status IN ('pending','scheduled')` and `scheduledAt` in the window | Queue row the publish transaction updates. Pending without `scheduledAt` is not flagged. |
| `YouTubePost.uploadStatus = 'scheduled'` and `scheduledFor` due or within the next 15 minutes | Due scheduled upload (`app/api/youtube/schedule-upload/route.ts`). Candidate code does not clear `scheduledFor` after completion, so past `scheduledFor` with `uploadStatus = 'uploaded'` is **not** flagged (`src/lib/youtube/upload.local.ts`). Completed `shortsStatus`/`renderStatus` `rendered`/`uploaded` are **not** flagged. Resting `status = 'review-required'` is not flagged. |
| Open `channel_execution_claim` without a later `channel_execution_outcome` for the same `entityId` | Channel claim in progress (`claim_in_progress`). No age cutoff. `payload.claimedAt` is not granted. |
| Advisory lock key `357062661911` held or waiting (`locktype = advisory` AND `objsubid = 1`) | Bigint form of `pg_try_advisory_lock(357062661911)` (`R11_LOCK_ID` in `lib/youtube/ev-r11/executor.ts`). Evaluated when `SELECT` from `pg_locks` succeeds; otherwise HOLD `pg_locks_unreadable`. |
| `pg_locks` RowShare/Exclusive on `Article`, `AiJob`, `SocialPost`, `YouTubePost`, `Newsletter`, `PublishingQueue` | `FOR UPDATE` in flight. Same `pg_locks` SELECT rule. |
| `AiScheduledOperation.status = 'active'` and `nextRunAt` within 15 minutes | DB-scheduled op overlapping cutover. |

Identity and schema-presence SELECTs in `ev-r11-observer-active-jobs.sql` are metadata, not the gate. If an optional publication table is absent, that arm is omitted (nothing to observe). If such a table **exists** but a granted column is not selectable, the function raises — **HOLD**, not a clear. A `RETURN QUERY` type mismatch would also raise — **HOLD**. Every arm casts to `timestamp(3)`.

## 4. RLS rule

Verified from SQL text only. No Production connection. Review SQL does **not** `ENABLE ROW LEVEL SECURITY` and does **not** `FORCE ROW LEVEL SECURITY`.

**Function:** `SECURITY INVOKER`, so it runs as `current_user` (`ev_r11_observer`), not as the function owner. `ev_r11_observer` is `NOSUPERUSER` and `NOBYPASSRLS`. The function is **not** owned by `ev_r11_observer` (owner is the provisioning session user). Therefore **table-owner RLS bypass does not apply**. `FORCE RLS` is not set by this package; even if Production already has `relforcerowsecurity`, the observer still needs a policy.

For every table the function reads (`Article`, `AiJob`, `AiScheduledOperation`, `OperationalEvent`, and each of `SocialPost`, `Newsletter`, `YouTubePost`, `PublishingQueue` that exists):

| Catalog state | Function behaviour |
| --- | --- |
| `relrowsecurity = false` | Visibility is by **GRANT**. PUBLIC grants remain **unobserved until provisioning**. No ENABLE/FORCE. |
| `relrowsecurity = true` and no `SELECT`/`ALL` policy whose `roles` include `ev_r11_observer` | HOLD `rls_<table>` (PostgreSQL default-deny would otherwise return zero rows — a false clear). |
| `relrowsecurity = true` and a restrictive `SELECT`/`ALL` policy whose `roles` include `ev_r11_observer` or `public` | HOLD `rls_restrictive_<table>`. A restrictive policy for **another role** does not force HOLD. |
| `relrowsecurity = true` and a `SELECT`/`ALL` policy `TO ev_r11_observer` with `qual = 'true'` and no observer/PUBLIC restrictive SELECT/ALL | Observer can see granted columns. Provision script creates `USING (true)` **only if RLS is already on**. |

A `PUBLIC` policy is **not** accepted as the observer policy. Residual: a later `SECURITY DEFINER` change would reintroduce owner bypass risk; this SQL keeps `SECURITY INVOKER`.

## 5. Proposed role `ev_r11_observer`

Dedicated Production LOGIN role. Not `ev_r11_executor`. Not database owner. Not superuser.

| Attribute | Value (from SQL text) |
| --- | --- |
| Name | `ev_r11_observer` |
| LOGIN | yes |
| SUPERUSER | no (`NOSUPERUSER`) |
| CREATEDB | no |
| CREATEROLE | no |
| INHERIT | no (`NOINHERIT`) |
| BYPASSRLS | no (`NOBYPASSRLS`) |
| `default_transaction_read_only` | `on` |
| `statement_timeout` | `15s` |
| `lock_timeout` | `5s` |
| `idle_in_transaction_session_timeout` | `15s` |
| `timezone` | `UTC` |
| CONNECTION LIMIT | 2 |
| Password | Director sets out of band. Not in this package. |

`default_transaction_read_only` is USERSET in PostgreSQL. A session can flip it. **Grants**, not the GUC, are the write denial. The GUC is defense in depth.

## 6. Grants (least privilege)

`GRANT CONNECT` on database `postgres`. `GRANT USAGE` on schema `public`. `REVOKE CREATE` on `public`. No INSERT/UPDATE/DELETE/TRUNCATE/DDL.

Column-level SELECT only:

| Table | Columns granted | Explicitly excluded |
| --- | --- | --- |
| `"Article"` | `id`, `status`, `scheduledFor`, `publishedAt`, `createdAt`, `updatedAt` | `title`, `excerpt`, `content`, `featuredImage`, SEO fields, `approvedBy` |
| `"AiJob"` | `id`, `type`, `status`, `scheduledAt`, `startedAt`, `completedAt`, `createdAt`, `updatedAt`; plus `claimedBy`, `claimedAt` **only if both columns exist** | `payload`, `result`, `error` |
| `"AiScheduledOperation"` | `id`, `name`, `type`, `status`, `frequency`, `lastRunAt`, `nextRunAt`, `createdAt`, `updatedAt` | `payload` |
| `"OperationalEvent"` | `id`, `type`, `source`, `status`, `entityType`, `entityId`, `createdAt`, `updatedAt` | `payload`, `title`, `message` |
| `"SocialPost"` if present | `id`, `articleId`, `platform`, `status`, `publishedAt`, `scheduledFor`, `createdAt`, `updatedAt` | `content`, `externalId` |
| `"Newsletter"` if present | `id`, `articleId`, `status`, `sentAt`, `scheduledFor`, `createdAt`, `updatedAt` | `subject`, `previewText`, `content`, `approvedBy` |
| `"YouTubePost"` if present | `id`, `articleId`, `status`, `uploadStatus`, `shortsStatus`, `renderStatus`, `scheduledFor`, `createdAt`, `updatedAt` | titles, descriptions, scripts, URLs |
| `"PublishingQueue"` if present | `id`, `articleId`, `platform`, `contentType`, `status`, `scheduledAt`, `publishedAt`, `createdAt`, `updatedAt` | `payload` |
| `public.ev_r11_observer_active_jobs()` | `EXECUTE` only | No ownership. `REVOKE ALL … FROM PUBLIC`. |

No access to `ConnectorCredential`, `IdentitySession`, `OrganizationInvitation` (has `token`), `AudienceProfile`, `Subscriber`, `NewsletterSubscriber`, `ClientProfile`.

**RLS policies in provision SQL:** if a granted table already has `relrowsecurity`, the script adds `CREATE POLICY ev_r11_observer_select_<Table> FOR SELECT TO ev_r11_observer USING (true)`. That is a SELECT policy only. It does not ENABLE or FORCE RLS. Executor policies in `R11_DATABASE_ROLE_SQL` are not applied.

**PUBLIC grants:** `REVOKE ALL … FROM ev_r11_observer` does not remove grants made to `PUBLIC`. If Production has broad `PUBLIC` SELECT (unobserved), column grants cannot hide those tables. `default_transaction_read_only` plus missing write grants still block writes. Director should review `role_table_grants` for `PUBLIC` after provisioning.

Verification query is in the provision SQL footer. Use `has_column_privilege` on granted columns. Expect **false** for `Article.content` and `AiJob.payload`. Do not treat `has_table_privilege(..., 'SELECT')` as proof of column grants. Table-level INSERT/UPDATE/DELETE/TRUNCATE must stay false.

Do **not** decide whether `claimedBy` / `claimedAt` exist from observer `information_schema` (privilege-filtered). The provisioning role records presence in section 6c (`ev_r11_owner_claim_column_presence`, `pg_attribute`). If either is absent, or only one is present, the function HOLD row is required; do not treat a status-only AiJob listing as a clear.

The provision script creates `public.ev_r11_observer_active_jobs()` as `SECURITY INVOKER`, `VOLATILE` (reads `pg_locks` and `now()`), `search_path` locked to `pg_catalog, public`. `RETURNS TABLE` timestamp columns are `timestamp(3)`. `REVOKE ALL … FROM PUBLIC` then `GRANT EXECUTE` only to `ev_r11_observer`. The function is not owned by that role. Do not `ALTER FUNCTION … OWNER TO ev_r11_observer`.

## 7. SQL-text verification (no Production connection)

The following is read from the review SQL only. Nothing was executed.

### 7.1 Role attributes

`CREATE ROLE ev_r11_observer LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS CONNECTION LIMIT 2;`

`ALTER ROLE` sets `default_transaction_read_only = on`, `statement_timeout = '15s'`, `lock_timeout = '5s'`, `idle_in_transaction_session_timeout = '15s'`, and `timezone = 'UTC'`. Due-window predicates compare timestamp without time zone against `(now() AT TIME ZONE 'UTC') + interval '15 minutes'`, matching the accepted owner inspection. The function also sets `timezone = 'UTC'`. The review wrapper runs `SET LOCAL TIME ZONE 'UTC'`. A reported TimeZone other than UTC is HOLD. `timezone` is USERSET; the UTC comparison remains the predicate even if a session later changes the GUC.

No `PASSWORD` clause. Residual: a later `ALTER ROLE … PASSWORD` is out of band and must never land in git, chat, logs, or argv.

### 7.2 Function ownership, SECURITY INVOKER, search_path

`CREATE OR REPLACE FUNCTION public.ev_r11_observer_active_jobs() … LANGUAGE plpgsql VOLATILE SECURITY INVOKER SET search_path = pg_catalog, public SET timezone = 'UTC'`.

| Property | From SQL text | Residual risk |
| --- | --- | --- |
| Owner | Session user who runs provision (privileged role). No `ALTER OWNER TO ev_r11_observer`. | If the script is run as the wrong role, ownership follows that role. Forbidden to run as `ev_r11_observer`. |
| `SECURITY INVOKER` | Explicit. `prosecdef` must be false. | A later DEFINER rewrite would run as owner and could bypass RLS. |
| `search_path` | `pg_catalog, public` locked on the function | Unqualified `"AiJob"` resolves in `public` after `pg_catalog`. Catalog names are schema-qualified via `pg_catalog` first. |
| Volatility | `VOLATILE` | Correct for `now()` / `pg_locks`. |

### 7.3 EXECUTE grants

`REVOKE ALL ON FUNCTION public.ev_r11_observer_active_jobs() FROM PUBLIC;` then `GRANT EXECUTE … TO ev_r11_observer`.

PostgreSQL default is EXECUTE for PUBLIC on new functions; the REVOKE is required. Residual: default privileges (`ALTER DEFAULT PRIVILEGES`) on `public` are unobserved and could re-grant EXECUTE to PUBLIC later.

### 7.4 Column grants

Listed in §6. Required tables are granted unconditionally (they exist in tracked migrations). Optional tables use `IF to_regclass(...)`. Claim columns granted only when **both** exist in `pg_attribute`. Partial pair → no claim GRANT → function HOLD.

### 7.5 RLS policy conditions

`CREATE POLICY … FOR SELECT TO ev_r11_observer USING (true)` only inside `IF c.relrowsecurity`. No `ENABLE ROW LEVEL SECURITY`. No `FORCE ROW LEVEL SECURITY`. Policy names `ev_r11_observer_select_<relname>`. Residual: pre-existing restrictive policies are not dropped; the function HOLDs only when a restrictive `SELECT`/`ALL` applies to `ev_r11_observer` or `PUBLIC`.

### 7.6 Revoke order (`ev-r11-observer-revoke.sql`)

1. `DROP POLICY` for `policyname LIKE 'ev_r11_observer_select_%'` (observer policies only).
2. `DROP FUNCTION IF EXISTS public.ev_r11_observer_active_jobs()`.
3. `REVOKE ALL` tables / sequences / functions from `ev_r11_observer`.
4. `REVOKE USAGE` on schema `public`.
5. `REVOKE CONNECT` on database `postgres`.
6. `DROP ROLE IF EXISTS ev_r11_observer`.

Does not drop application tables. Does not disable RLS that was already on. Does not drop executor or other policies. Residual: `DROP ROLE` fails if the role still owns objects (it must not) or is still named in a policy this script did not drop. GitHub environment deletion is out of band and not in this SQL.

## 8. Read-only coverage of publication mechanisms

Reconfirmed on `49d9095b`. If a mechanism cannot be observed with the proposed grants, it is **HOLD**, not clear.

| Mechanism | Observable with proposed grants? | Gate |
| --- | --- | --- |
| Due / scheduled articles (`approved`/`scheduled` + `scheduledFor` in window) | Yes, if `Article` grants hold and RLS HOLD rule is satisfied | Evidence row, or HOLD on grant/RLS failure |
| `Article` `FOR UPDATE` (`lockArticleForGovernance`) | Via `pg_locks` after post-provision `SELECT` succeeds | Evidence row, or HOLD `pg_locks_unreadable` if that SELECT fails |
| AiJob `running` / `queued` due / `reserved` / `reconcile_required` | Yes (status columns) | Evidence row |
| AiJob live `claimedBy` / `claimedAt` | Only if **both** columns exist and are selectable | **HOLD** if missing, partial, or unreadable — never a clear |
| AiScheduledOperation due (`active` + `nextRunAt` in window) | Yes | Evidence row, or HOLD on grant/RLS |
| Open channel claims (`channel_execution_claim` without later outcome, same `entityId`) | Yes via `type` + `entityId` + timestamps. `payload.claimedAt` not granted | Evidence row; residual: no claim age from JSON |
| Social publishing (`publishing`; every `approved` row; `scheduled` with `scheduledFor` in the window) | Yes if `SocialPost` exists and grants hold; omitted if table absent. Matches section 3 and the corrected observer SQL. `approved` is flagged even when `scheduledFor` is null or outside the window. Resting `review-required` / `published` are not flagged. | Evidence, RAISE/HOLD if table exists without grants, or RLS HOLD |
| Newsletter sends (`partially-sent`; every `approved` row with `sentAt` null) | Same as SocialPost for `Newsletter`. An approved unsent newsletter is flagged even when `scheduledFor` is null or outside the window. Resting `review-required` is not flagged merely because `scheduledFor` is due. `partially-sent` remains flagged and must not be resent. | Same |
| Publishing queue due (`pending`/`scheduled` + `scheduledAt`) | Same for `PublishingQueue` | Same |
| YouTube scheduled uploads (`uploadStatus = 'scheduled'` + `scheduledFor`) | Same for `YouTubePost`. Resting uploaded/rendered not flagged | Same |
| YouTube `FOR UPDATE` on enqueue | Via `pg_locks` after post-provision `SELECT` succeeds | Evidence row, or HOLD `pg_locks_unreadable` |
| Advisory lock `357062661911` | Via `pg_locks` (`locktype = advisory`, `objsubid = 1`) after that SELECT succeeds | Evidence row, or HOLD `pg_locks_unreadable` |
| Vercel `*/15` `publish-scheduled` | Observed by rechecking schedule + due Article/AiJob rows | Interval rule in §10; do not invoke cron |
| Daily `0 0 * * *` `run-pipeline` | Not frozen. Recheck whether `00:00` UTC falls in the remaining window | **HOLD** if that path cannot be observed or falls inside the interval |
| Editor-auth `POST /api/ai/jobs/run` | Observed only as queued/running `AiJob` and `FOR UPDATE` locks. A POST after the query is not frozen | Recheck observer immediately before start; **HOLD** if AiJob/lock arms cannot be observed |

## 9. Repo gaps (not invented)

| Gap | Handling |
| --- | --- |
| Production claim columns verified. The Director-accepted inspection of `kqptdgbttfuqkzxzbazw` observed `AiJob.claimedBy`, `AiJob.claimedAt`, and `AiJob_claimedBy_idx`. | A claim-column migration is not required. The grant remains conditional so a partial pair is not granted. The function still HOLDs if either column is later missing, partial, or unreadable. Observer verification must not re-decide existence from `information_schema`. |
| Tracked migrations do not `CREATE` `SocialPost`, `Newsletter`, `YouTubePost`, `PublishingQueue`. Prisma and publication code name them. | `IF to_regclass(...)` grants. Function includes those arms when the table exists. If the table exists without selectable granted columns, RAISE (HOLD). |
| Tracked migrations do not create `claimedBy` / `claimedAt`. Candidate Prisma does. The accepted Production inspection observed both columns and `AiJob_claimedBy_idx`. | Do not migrate in this package. A later absence or partial pair remains HOLD, not a clear. |
| No executed Production RLS in repo SQL. Proposed ENABLE RLS was not run. Executor RLS SQL is review-only in code. | Observer policies only if RLS is already on. Function HOLDs if RLS is on without an observer SELECT policy. |
| `payload.claimedAt` for channel claims is not granted (JSON). | Open claims detected via `type` + `entityId` + missing outcome. |
| Other sessions’ `pg_stat_activity.query` is not visible to this role. | Acceptable. Lock rows themselves are used after `SELECT FROM pg_locks` succeeds. |
| Database owner / pooler username for this new role is not in the repo (owner pattern is `postgres.kqptdgbttfuqkzxzbazw`). | Connection procedure requires username to identify `ev_r11_observer` and project `kqptdgbttfuqkzxzbazw`. |

## 10. Bounded cutover procedure (not executed; not authorised)

Gate A merge and Production deploy remain unexecuted. Resume later, separately, only after observer verification **and** a new Director decision. This decision does not authorise that resume. Operational procedure stays HOLD until that later verification. The SQL can then return `CLEAR`; that is not by itself a cutover authorisation.

This package **does not prevent new publication work from starting**. There is no freeze switch in the proposed grants. Pausing Production crons is a **separate Director approval that is not granted now** and is **not proposed** here. Do **not** invoke cron. Do **not** enable YouTube.

The **verified safe interval** can complete after verification when **all** of the following hold at resume:

1. **Recheck** the next `*/15 * * * *` UTC minute from live Vercel cron config. Do not reuse any snapshot in this document (including the obsolete 19:30 ACDT figure from the prior package).
2. **Recheck editor-auth and daily pipeline, or remain HOLD** if those paths cannot be observed:
   - Editor-auth `POST /api/ai/jobs/run` is observed only as queued/running `AiJob` (including `publish-scheduled`) and `FOR UPDATE` locks. A POST after the query is not frozen. Re-run the wrapper immediately before start. If claim columns, RLS, or `pg_locks` make those arms unobservable, remain **HOLD**.
   - Daily `0 0 * * *` `run-pipeline` also calls `publishDueArticles`. If `00:00` UTC falls inside the remaining window, remain **HOLD** (or wait until the remaining window excludes it). Do not invoke that cron.
3. Run the wrapper in `ev-r11-observer-active-jobs.sql` as `ev_r11_observer` (`BEGIN READ ONLY` … `ROLLBACK`), including the `pg_locks` SELECT. **A raise, a HOLD row, `observer_gate` ≠ `CLEAR`, or a non-zero evidence row blocks cutover.** `observer_gate` = `CLEAR` only when the function returned zero rows and no HOLD. Do not treat a raw function call as the gate.
4. **Unmeasured Vercel duration rule.** CI production-build for candidate `49d9095b` was **2 minutes 52 seconds** (`07:38:59Z`–`07:41:51Z`). That is a **lower bound only**. **Vercel Production duration is unmeasured.** Do not start unless remaining time until the rechecked next `*/15` is **greater than 10 minutes**. If a later measured Production deploy duration exceeds 7 minutes, raise this floor to `measured + 3 minutes` before the next cron.
5. **Abort / rollback:** if the new Production deployment is not Ready by **T_cron − 3 minutes**, stop. If public aliases have not moved, leave the current Production pin. If aliases have moved, Director-approved rollback to the previously recorded Ready Production deployment (re-read at resume; historical preflight named GitHub deployment `8836980675` at `07a0faa0…` — re-verify, do not assume). Rollback does not undo database writes.
6. **Finish:** deployment Ready, wrapper still `CLEAR`, editor-auth/daily-pipeline recheck still satisfied, and the next `*/15` has not started. Then stop. Do not invoke cron.
7. YouTube executor stays disabled. `R11_LIVE_ACTIVATION.production` stays false. Unattended staging stays off.

**Residual:** editor-auth job runs and the daily pipeline are **not frozen**. The interval must recheck those paths as in step 2 or remain HOLD.

## 11. GitHub environment (proposed, not created)

Credential provisioning stays separate from this review package. No secret values.

Live read of `ev-r11-youtube-staging` (GET only, unchanged from the prior package):

| Setting | Observed 30 Dec 2026 19:29 ACDT |
| --- | --- |
| Required reviewer | `Dphoshoba` (id `197312853`) |
| `prevent_self_review` | **false** (self-review allowed) |
| `can_admins_bypass` | **false** |
| Branch policy | custom, exactly one branch: `cursor/ev-r11-preview-staging-19ea` |

This matches `lib/youtube/ev-r11/github-environment.ts`: Director both starts and approves, so self-review stays allowed.

`ev-r11-youtube-production` is still absent from the environment list. Do not create it here.

**Propose a new environment** `ev-r11-production-observer` (**not created**):

| Setting | Value | Notes |
| --- | --- | --- |
| Name | `ev-r11-production-observer` | Separate from YouTube staging and from the uncreated executor environment |
| Required reviewer | `Dphoshoba` | Same as staging |
| `prevent_self_review` | **off** (`false`) | Matches live staging and the repo inspector |
| Admin bypass | **off** | Matches staging |
| Deployment branches | **`main` only** | Assignment requirement; staging is restricted to a different branch |
| Secrets | Environment secrets only, never repository secrets, never logs, never argv | |
| Proposed secret name | `EV_R11_OBSERVER_DATABASE_URL` | Value never written in docs |
| Workflows | None in this package | Do not wire YouTube executor or unattended staging |

### Credential-binding procedure (Director; not executed; not authorised by this decision)

1. Create role with the approved SQL on `kqptdgbttfuqkzxzbazw` only. Set password out of band.
2. Build a URL. Do not paste it into chat. Suggested shape from existing Production observations: session pooler port **5432**, database **`postgres`**, **no query parameters**. Host class previously observed for Production: `aws-1-ap-southeast-2.pooler.supabase.com` (Preview used `aws-0-…`). Re-verify the host from the URL without printing it.
3. Username must identify role `ev_r11_observer` and project `kqptdgbttfuqkzxzbazw`. **Reject** any URL containing `emmzoeeaznhpwevqprkn`. **Reject** Preview env `EV_PREVIEW_DATABASE_URL`.
4. Store the URL only as environment secret `EV_R11_OBSERVER_DATABASE_URL` on `ev-r11-production-observer`.
5. On use: pinned CA (`certs/supabase-root-2021.crt` / skill TLS path). `SET default_transaction_read_only = on` (or `BEGIN READ ONLY`) **before** queries. The wrapper pins `TimeZone` to UTC. **Always `ROLLBACK`.** Never `COMMIT` application work. Confirm the wrapper reports `timezone = UTC`.
6. Confirm `current_user = ev_r11_observer` and run the verification query in the provision SQL, including `SELECT COUNT(*) FROM pg_locks` (must succeed; exception is HOLD), then the wrapper in `ev-r11-observer-active-jobs.sql`. Paste the section 6c owner-session booleans into that block; do not re-query `information_schema` for claim-column existence.

## 12. Gate B read-only schema assessment (not complete)

The same observer can run the metadata block already in `ev-r11-observer-active-jobs.sql`:

- Owner-session `pg_attribute` record of whether `AiJob.claimedBy` / `claimedAt` exist (provision SQL section 6c). Observer `information_schema.columns` is **not** existence proof.
- `pg_indexes` for `AiJob_claimedBy_idx` and related public indexes (observer-visible).
- `pg_class.relrowsecurity` / `relforcerowsecurity` on the granted tables.
- `pg_policies` for those tables.
- Table presence via `to_regclass`. Observer `information_schema` listings are grants-limited metadata only.
- `pg_proc` owner / `prosecdef` / `proconfig` for `ev_r11_observer_active_jobs()`.

This is **not** Gate B completion. It does not inspect executor grants, `ev_r11_executor` policies, storage, or YouTube OAuth. It does not authorise the additive claim migration. M46 remains **BLOCKED / NOT TESTED** until the Director provisions this role and runs the metadata query.

## 13. Residual risk (SQL text)

- PUBLIC grants unobserved until provisioning.
- `default_transaction_read_only` is USERSET.
- Other sessions’ query text is not visible; lock rows are used after `pg_locks` SELECT succeeds.
- Interval is not a freeze: editor-auth job runner and daily pipeline must be rechecked or the interval remains HOLD.
- Channel claim age lives in ungranted `payload` JSON.
- Production schema, RLS, and optional tables unobserved.
- Default privileges could restore PUBLIC EXECUTE.
- Future `SECURITY DEFINER` would change the RLS model.
- Pooler host/username must be re-verified without printing secrets.
- Vercel Production deploy duration unmeasured.

## 14. Minimum Director provisioning actions (all on hold)

Execute in this order **only after independent review and a later explicit approval of each step**. This agent has done none of them. **This decision does not authorise execution.**

| Step | Action | This package |
| --- | --- | --- |
| 1 | **Review exact SQL** (`ev-r11-observer-provision.sql`, `ev-r11-observer-active-jobs.sql`, `ev-r11-observer-revoke.sql`) | Waiting — independent review |
| 2 | **Approve SQL** | Not approved for execution |
| 3 | **Create role** `ev_r11_observer` on `kqptdgbttfuqkzxzbazw` only; set password out of band | Not executed |
| 4 | **Store secret** `EV_R11_OBSERVER_DATABASE_URL` as an environment secret | Not stored |
| 5 | **Create environment** `ev-r11-production-observer` with the protection table in §11 | Not created |
| 6 | **Verify read-only** using the provision SQL verification block (`has_column_privilege`; `SELECT COUNT(*) FROM pg_locks` must succeed) and the active-jobs wrapper, then `ROLLBACK` | Not run |
| 7 | **Later Gate A resume** — new decision after verification. Safe interval may complete when: wrapper `observer_gate` = `CLEAR` (no HOLD rows, no evidence rows), rechecked next `*/15` and unmeasured Vercel rule hold, and editor-auth plus daily pipeline are rechecked (or remain HOLD if those paths cannot be observed). PR #42 stays draft at `49d9095b` until that resume. | **Unexecuted.** |

Revoke path: `ev-r11-observer-revoke.sql` (drops function before the role), then delete the environment secret or the environment.

## 15. Non-execution statement

This package is documentation. The Director approved the observer architecture **in principle** and placed **execution on HOLD**. It does not authorise and did not perform: SQL execution, database connection, credential creation, GitHub environment creation, secret writes, Production permission changes, Production cron pause, PR #42 ready conversion or merge, Vercel Production deploy/promote/rollback, cron invocation, YouTube executor enablement, unattended staging, or `R11_LIVE_ACTIVATION`. Preview credentials were not used. Secrets were not printed. SHA `49d9095b1ace8e6ce35619d4f3a84b2b2b137327` was not changed.
