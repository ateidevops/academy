-- Super admins run the academy: they manage courses, certificates, accounts and who else is on the team.
-- Postgres can't use a new enum value in the transaction that adds it, so this is a file of its own.
ALTER TYPE public.app_role ADD VALUE IF NOT EXISTS 'super_admin';
