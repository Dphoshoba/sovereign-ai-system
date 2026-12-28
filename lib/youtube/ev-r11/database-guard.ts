/** Pre-run checks for the dedicated EV-R11 executor database role. */

import type { Query } from "../cloud-executor/queue-pass"

export async function assertExecutorDatabase(q: Query): Promise<void> {
  const columns = await q(
    `SELECT count(*)::int AS n FROM information_schema.columns
      WHERE table_schema='public' AND table_name='AiJob' AND column_name IN ('claimedBy','claimedAt')`,
    [],
  )
  if (columns.rows[0]?.n !== 2) throw new Error("database_schema_missing")

  const role = await q(
    `SELECT
       NOT r.rolsuper AND NOT r.rolbypassrls AND NOT r.rolcreaterole AND NOT r.rolcreatedb
       AND NOT has_table_privilege(current_user,'"AiJob"','DELETE,TRUNCATE')
       AND NOT has_table_privilege(current_user,'"YouTubePost"','DELETE,TRUNCATE,INSERT')
       AND NOT has_table_privilege(current_user,'"OperationalEvent"','UPDATE,DELETE,TRUNCATE')
       AND has_table_privilege(current_user,'"AiJob"','SELECT')
       AND has_table_privilege(current_user,'"AiJob"','INSERT')
       AND has_table_privilege(current_user,'"AiJob"','UPDATE')
       AND has_table_privilege(current_user,'"OperationalEvent"','INSERT')
       AND (SELECT relrowsecurity AND relowner <> r.oid FROM pg_class WHERE oid='"AiJob"'::regclass)
       AND EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='AiJob'
                   AND policyname='ev_r11_executor_update' AND current_user = ANY(roles))
       AND EXISTS (SELECT 1 FROM pg_policies WHERE schemaname='public' AND tablename='AiJob'
                   AND policyname='ev_r11_executor_insert' AND current_user = ANY(roles))
       AS safe
     FROM pg_roles r WHERE r.rolname=current_user`,
    [],
  )
  if (role.rows[0]?.safe !== true) throw new Error("database_role_rejected")
}

/**
 * Role and policy statements for a separately authorised activation.
 * This module never executes them.
 */
export const R11_DATABASE_ROLE_SQL = `
CREATE ROLE ev_r11_executor LOGIN NOSUPERUSER NOCREATEDB NOCREATEROLE NOINHERIT NOBYPASSRLS;
GRANT USAGE ON SCHEMA public TO ev_r11_executor;
GRANT SELECT, INSERT, UPDATE ON "AiJob" TO ev_r11_executor;
GRANT SELECT, UPDATE ON "YouTubePost" TO ev_r11_executor;
GRANT INSERT ON "OperationalEvent" TO ev_r11_executor;
ALTER TABLE "AiJob" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "YouTubePost" ENABLE ROW LEVEL SECURITY;
ALTER TABLE "OperationalEvent" ENABLE ROW LEVEL SECURITY;
CREATE POLICY ev_r11_executor_select ON "AiJob" FOR SELECT TO ev_r11_executor USING (true);
CREATE POLICY ev_r11_executor_update ON "AiJob" FOR UPDATE TO ev_r11_executor
  USING (type IN ('youtube-upload-long','youtube-upload-shorts') AND payload->>'executor'='EV-OPS-09')
  WITH CHECK (type IN ('youtube-upload-long','youtube-upload-shorts') AND payload->>'executor'='EV-OPS-09');
CREATE POLICY ev_r11_executor_insert ON "AiJob" FOR INSERT TO ev_r11_executor
  WITH CHECK (type='ev09-reservation' AND status='reserved' AND id LIKE 'ev09-%');
CREATE POLICY ev_r11_executor_post_select ON "YouTubePost" FOR SELECT TO ev_r11_executor USING (true);
CREATE POLICY ev_r11_executor_post_update ON "YouTubePost" FOR UPDATE TO ev_r11_executor USING (true) WITH CHECK (true);
CREATE POLICY ev_r11_executor_audit ON "OperationalEvent" FOR INSERT TO ev_r11_executor
  WITH CHECK (type='ev-r11.audit' AND source='ev-r11-executor');
`.trim()
