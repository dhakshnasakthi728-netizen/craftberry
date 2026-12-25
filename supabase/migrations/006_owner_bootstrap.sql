-- ==============================================================================
-- CRAFTBERRY - Migration 006: Secure first-owner bootstrap (manual, privileged)
-- ==============================================================================
-- WHY THIS EXISTS
-- The original protect_profile_role() trigger (002_rls.sql) blocks any role
-- change unless public.is_owner() is true. In a fresh project there is no owner,
-- and Supabase SQL Editor sessions have no auth.uid() JWT, so the documented
-- "UPDATE public.profiles SET role='owner' ..." bootstrap fails with:
--   42501: Only the store owner can change account roles.
--
-- SECURITY MODEL (DO NOT WEAKEN)
-- - Trigger trg_protect_profile_role REMAINS ENABLED.
-- - RLS and table grants are NOT changed.
-- - Customers (PostgREST roles anon/authenticated) can NEVER self-promote.
-- - The bootstrap exception applies ONLY when:
--     (a) session_user is a privileged DB admin (postgres / supabase_admin),
--     (b) there is currently NO owner row, and
--     (c) the update is a role change that would otherwise be blocked.
-- - session_user is the real login role and is NOT changed by SECURITY DEFINER.
-- - After the first owner exists, this exception never activates.
--
-- RUN THIS MANUALLY in Supabase SQL Editor (privileged session). Do NOT run via
-- the app, and do NOT expose service-role keys.
--
-- IMPORTANT: Run STEPWISE (A -> B -> C -> D -> E). Do not rely on a single
-- all-or-nothing run if you cannot see intermediate errors. If the UPDATE fails,
-- the function replacement may have rolled back in the same transaction.
-- ==============================================================================

-- STEP A (read-only verification)
-- SELECT current_user, session_user;
-- SELECT id, email, role FROM public.profiles WHERE email = 'dhakshnasakthi728@gmail.com';
-- SELECT count(*) AS owner_count FROM public.profiles WHERE role = 'owner';
-- SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'trg_protect_profile_role';
-- Proceed only if: target profile exists, owner_count = 0, session_user is postgres/supabase_admin,
-- and trg_protect_profile_role is enabled.

-- STEP B (replace trigger function only; trigger remains enabled; no RLS/grant changes)
CREATE OR REPLACE FUNCTION public.protect_profile_role()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_owner_count integer;
BEGIN
  IF NEW.role IS DISTINCT FROM OLD.role AND NOT public.is_owner() THEN
    -- First-owner bootstrap ONLY:
    -- Allow only a privileged SQL Editor / DB-admin session when no owner exists.
    -- session_user is the real login role (not changed by SECURITY DEFINER).
    -- PostgREST customer sessions run as 'authenticated'/'anon' and cannot pass this.
    IF session_user IN ('postgres', 'supabase_admin') THEN
      SELECT count(*) INTO v_owner_count FROM public.profiles WHERE role = 'owner';
      IF v_owner_count = 0 THEN
        RETURN NEW;
      END IF;
    END IF;

    RAISE EXCEPTION 'Only the store owner can change account roles.'
      USING ERRCODE = '42501';
  END IF;
  RETURN NEW;
END;
$$;

-- STEP C (verify the live function was replaced BEFORE promoting)
-- SELECT pg_get_functiondef('public.protect_profile_role()'::regprocedure);
-- Confirm the function text contains "session_user" and "v_owner_count".
-- If it still contains the old body only, STOP and investigate (wrong project/schema/permissions/rollback).

-- STEP D (promote the first owner; privileged SQL Editor session only)
-- Defense-in-depth: only promote the intended account, and only while no owner exists.
UPDATE public.profiles
SET role = 'owner'
WHERE email = 'dhakshnasakthi728@gmail.com'
  AND role <> 'owner'
  AND NOT EXISTS (SELECT 1 FROM public.profiles WHERE role = 'owner');

-- STEP E (verify result)
-- SELECT id, email, role FROM public.profiles WHERE email = 'dhakshnasakthi728@gmail.com';
-- SELECT count(*) AS owner_count FROM public.profiles WHERE role = 'owner';
-- SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'trg_protect_profile_role';
--
-- STEP F (app/backend config, not SQL):
-- - Set backend env OWNER_EMAIL=dhakshnasakthi728@gmail.com (.env.local / Vercel backend env).
-- - Sign out and sign in again so the profile role refreshes in the app.
-- - Do NOT put OWNER_EMAIL or service-role keys in VITE_ variables.
