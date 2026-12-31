-- Store copies under the Project store include YAML attribution frontmatter.
-- This repository copy is documentation only. STATUS: NOT EXECUTED.

-- =============================================================================
-- EV-R11 Production observer role — rollback / revoke
-- STATUS: NOT EXECUTED
-- Architecture: APPROVED IN PRINCIPLE. Execution: HOLD.
-- This decision does not authorise execution.
-- Omit store YAML frontmatter if later executing after a separate Director approval.
-- =============================================================================
-- Reverses ev-r11-observer-provision.sql on Production project
-- kqptdgbttfuqkzxzbazw only. Does not drop application tables or policies
-- that this package did not create. Does not ENABLE or FORCE RLS. Does not
-- DISABLE RLS that was already on.
--
-- Preview project emmzoeeaznhpwevqprkn must not be targeted.
-- Do not run until the Director authorises rollback of ev_r11_observer.
--
-- Revoke order (from SQL text):
--   1. DROP POLICY ev_r11_observer_select_* only
--   2. DROP FUNCTION public.ev_r11_observer_active_jobs()
--   3. REVOKE ALL tables / sequences / functions from the role
--   4. REVOKE USAGE on schema public
--   5. REVOKE CONNECT on database postgres
--   6. DROP ROLE
-- Residual: DROP ROLE fails if the role still owns objects (it must not)
-- or is still named in a policy this script did not drop. The function is
-- owned by the provisioning role, not ev_r11_observer, so DROP FUNCTION
-- must run as that privileged role.
-- =============================================================================

BEGIN;

-- Drop observer SELECT policies created by the provision script (name prefix
-- ev_r11_observer_select_). Leave executor or other policies untouched.

DO $$
DECLARE
  r record;
BEGIN
  FOR r IN
    SELECT schemaname, tablename, policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND policyname LIKE 'ev_r11_observer_select_%'
  LOOP
    EXECUTE format(
      'DROP POLICY IF EXISTS %I ON %I',
      r.policyname,
      r.tablename
    );
  END LOOP;
END $$;

-- Drop the observer function before dropping the role.
-- Owned by the provisioning role, not ev_r11_observer.
DROP FUNCTION IF EXISTS public.ev_r11_observer_active_jobs();

REVOKE ALL ON ALL TABLES IN SCHEMA public FROM ev_r11_observer;
REVOKE ALL ON ALL SEQUENCES IN SCHEMA public FROM ev_r11_observer;
REVOKE ALL ON ALL FUNCTIONS IN SCHEMA public FROM ev_r11_observer;
REVOKE USAGE ON SCHEMA public FROM ev_r11_observer;
REVOKE CONNECT ON DATABASE postgres FROM ev_r11_observer;

-- Drop the role only after grants, policies, and the function are gone.
-- FAILS if the role still owns objects (it must not).

DROP ROLE IF EXISTS ev_r11_observer;

COMMIT;

-- After revoke, Director: delete GitHub environment secret
-- EV_R11_OBSERVER_DATABASE_URL from ev-r11-production-observer if that
-- environment was created. Deleting the environment is sufficient.
-- This file does not delete GitHub environments.
--
-- End of review-only revoke script. NOT EXECUTED.
