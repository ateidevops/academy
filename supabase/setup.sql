-- Atei academy: full database setup for a new Supabase project.
-- Paste this whole file into the Supabase SQL editor and run it once.
-- It combines supabase/migrations/* plus the analytics function the app expects.
-- The sign-up trigger is named academy_* so it can live next to another app's
-- handle_new_user / on_auth_user_created in a shared project.

-- ===== 20260825071058_154413dc-03db-4531-ba96-a3611979e42c.sql =====
CREATE TABLE public.profiles (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.profiles TO authenticated;
GRANT ALL ON public.profiles TO service_role;
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.profiles FOR SELECT TO authenticated USING (auth.uid() = id);
CREATE POLICY "Users can insert their own profile" ON public.profiles FOR INSERT TO authenticated WITH CHECK (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id) WITH CHECK (auth.uid() = id);

CREATE OR REPLACE FUNCTION public.academy_handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url')
  ON CONFLICT (id) DO NOTHING;
  RETURN NEW;
END; $$;

CREATE TRIGGER on_auth_user_created_academy AFTER INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION public.academy_handle_new_user();

-- ===== 20260825071111_0bea716a-d356-4fdd-a6af-41b632be3d4a.sql =====
REVOKE EXECUTE ON FUNCTION public.academy_handle_new_user() FROM PUBLIC, anon, authenticated;

-- ===== 20260903183629_5581fd51-71ba-442e-a32b-2f1da824abe8.sql =====
CREATE TABLE public.user_state (
  user_id UUID NOT NULL REFERENCES auth.users ON DELETE CASCADE,
  key TEXT NOT NULL,
  value JSONB NOT NULL DEFAULT '{}'::jsonb,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, key)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.user_state TO authenticated;
GRANT ALL ON public.user_state TO service_role;
ALTER TABLE public.user_state ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users manage own state" ON public.user_state FOR ALL TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ===== 20260916073225_cfff93bc-6431-4479-b55d-6464ff936a3a.sql =====
CREATE TABLE public.page_views (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  path TEXT NOT NULL DEFAULT '/',
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT INSERT ON public.page_views TO anon;
GRANT SELECT ON public.page_views TO authenticated;
GRANT ALL ON public.page_views TO service_role;
ALTER TABLE public.page_views ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Anyone can record a page view" ON public.page_views FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Signed-in users can view page views" ON public.page_views FOR SELECT TO authenticated USING (true);

-- ===== 20261218200000_admin_roles_and_student_tracking.sql =====
-- Roles: admins can see every learner's course progress; everyone else is a student.
CREATE TYPE public.app_role AS ENUM ('admin', 'student');

CREATE TABLE public.user_roles (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role public.app_role NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, role)
);
GRANT SELECT ON public.user_roles TO authenticated;
GRANT ALL ON public.user_roles TO service_role;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- SECURITY DEFINER so policies can call it without recursing through user_roles' own RLS.
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
$$;
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;

CREATE POLICY "Users can view their own roles" ON public.user_roles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all roles" ON public.user_roles
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));
-- No insert/update/delete policies: roles are granted from the SQL editor (service role) only.

-- Store each learner's email on their profile so admins can tell students apart.
ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS email TEXT;

INSERT INTO public.profiles (id, full_name, avatar_url, email)
SELECT u.id, u.raw_user_meta_data->>'full_name', u.raw_user_meta_data->>'avatar_url', u.email
FROM auth.users u
ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;

CREATE OR REPLACE FUNCTION public.academy_handle_new_user()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.profiles (id, full_name, avatar_url, email)
  VALUES (NEW.id, NEW.raw_user_meta_data->>'full_name', NEW.raw_user_meta_data->>'avatar_url', NEW.email)
  ON CONFLICT (id) DO UPDATE SET email = EXCLUDED.email;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_handle_new_user() FROM PUBLIC, anon, authenticated;

-- Admin read access: every profile, and only the course progress and quiz history keys of user_state.
CREATE POLICY "Admins can view all profiles" ON public.profiles
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE POLICY "Admins can view learner course progress" ON public.user_state
  FOR SELECT TO authenticated
  USING (public.has_role(auth.uid(), 'admin') AND key IN ('cmo-kc-progress', 'cmo-quiz-history'));

-- To make someone an admin, run in the SQL editor:
--   INSERT INTO public.user_roles (user_id, role)
--   SELECT id, 'admin' FROM auth.users WHERE email = 'admin@example.com';


-- ===== Analytics: conversion stats for the admin dashboard (admins only) =====
DROP POLICY IF EXISTS "Signed-in users can view page views" ON public.page_views;
CREATE POLICY "Admins can view page views" ON public.page_views
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.get_conversion_stats()
RETURNS TABLE (
  total_views BIGINT, views_30d BIGINT, views_7d BIGINT,
  total_signups BIGINT, signups_30d BIGINT, signups_7d BIGINT
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Admins only';
  END IF;
  RETURN QUERY SELECT
    (SELECT count(*) FROM public.page_views),
    (SELECT count(*) FROM public.page_views WHERE created_at > now() - interval '30 days'),
    (SELECT count(*) FROM public.page_views WHERE created_at > now() - interval '7 days'),
    (SELECT count(*) FROM public.profiles),
    (SELECT count(*) FROM public.profiles WHERE created_at > now() - interval '30 days'),
    (SELECT count(*) FROM public.profiles WHERE created_at > now() - interval '7 days');
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_conversion_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_conversion_stats() TO authenticated;

-- ===== Make yourself an admin (edit the email, then run) =====
-- INSERT INTO public.user_roles (user_id, role)
-- SELECT id, 'admin' FROM auth.users WHERE email = 'you@example.com';
