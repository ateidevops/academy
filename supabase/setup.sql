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

-- ===== 20261224180000_certificates.sql =====
-- Certificates of completion.
-- Learners cannot write to these tables. claim_certificate() checks their saved progress and issues the certificate,
-- and verify_certificate() lets anyone with a certificate number confirm that it is genuine.

CREATE TABLE public.certificate_catalog (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('course', 'program')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  -- What the learner has to finish. For the program, quiz is the number of questions in each week's quiz.
  terms INTEGER NOT NULL DEFAULT 0,
  cases INTEGER NOT NULL DEFAULT 0,
  quiz INTEGER NOT NULL DEFAULT 0
);
ALTER TABLE public.certificate_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.certificate_catalog FROM anon, authenticated;
GRANT ALL ON public.certificate_catalog TO service_role;

INSERT INTO public.certificate_catalog (id, kind, title, summary, terms, cases, quiz) VALUES
  ('program-12-week', 'program', 'Digital Marketing and Advertising Program', '12 weeks, 36 lessons and 12 practical projects', 0, 0, 5),
  ('fundamentals', 'course', 'Marketing Fundamentals', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('digital-marketing', 'course', 'Digital Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('social-media', 'course', 'Social Media Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('strategy-growth', 'course', 'Strategy & Growth', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('advanced', 'course', 'Advanced Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('brand-product', 'course', 'Brand & Product Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('sales-leadership', 'course', 'Sales & Account Management', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('growth-performance', 'course', 'Growth & Performance Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('analytics-crm', 'course', 'Analytics & CRM', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('business-dev', 'course', 'Business Development & Leadership', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('certifications', 'course', 'Certifications Roadmap (60-Day Plan)', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('market-research', 'course', 'Market Research', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('social-media-specialist', 'course', 'Social Media Marketing (Pro)', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('creative-strategy', 'course', 'Creative Strategy', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('influencer-marketing', 'course', 'Influencer Marketing', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('experiential-marketing', 'course', 'Experiential Marketing', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('marketing-pm', 'course', 'Marketing Project Management', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('brand-marketing', 'course', 'Brand Marketing', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('client-acquisition', 'course', 'Client Acquisition', 'Lesson, 15 flashcards, 3 case studies and an 8-question quiz', 15, 3, 8);

CREATE TABLE public.certificates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  catalog_id TEXT NOT NULL REFERENCES public.certificate_catalog(id),
  kind TEXT NOT NULL,
  -- Copied when issued, so later changes to a course do not rewrite old certificates.
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  UNIQUE (user_id, catalog_id)
);
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.certificates FROM anon, authenticated;
GRANT SELECT ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;

CREATE POLICY "Learners can view their own certificates" ON public.certificates
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all certificates" ON public.certificates
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- How many different items below _limit appear in a saved list such as [0, 2, 3].
CREATE OR REPLACE FUNCTION public.academy_count_done(_list JSONB, _limit INTEGER)
RETURNS INTEGER LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT count(DISTINCT e)::INTEGER
  FROM jsonb_array_elements(CASE WHEN jsonb_typeof(_list) = 'array' THEN _list ELSE '[]'::jsonb END) AS e
  WHERE jsonb_typeof(e) = 'number' AND e >= '0'::jsonb AND e < to_jsonb(_limit)
$$;
REVOKE EXECUTE ON FUNCTION public.academy_count_done(JSONB, INTEGER) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.claim_certificate(_catalog_id TEXT, _name TEXT)
RETURNS public.certificates
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  item public.certificate_catalog;
  cert public.certificates;
  saved JSONB;
  part JSONB;
  clean_name TEXT := btrim(regexp_replace(coalesce(_name, ''), '\s+', ' ', 'g'));
  finished BOOLEAN := true;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;

  SELECT * INTO item FROM public.certificate_catalog WHERE id = _catalog_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_COURSE';
  END IF;

  SELECT * INTO cert FROM public.certificates WHERE user_id = auth.uid() AND catalog_id = item.id;
  IF FOUND THEN
    RETURN cert;
  END IF;

  IF char_length(clean_name) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'INVALID_NAME';
  END IF;

  SELECT value INTO saved FROM public.user_state
  WHERE user_id = auth.uid() AND key = CASE item.kind WHEN 'program' THEN 'atei-program' ELSE 'cmo-kc-progress' END;

  IF item.kind = 'program' THEN
    FOR week IN 1..12 LOOP
      part := saved -> week::TEXT;
      finished := finished
        AND public.academy_count_done(part -> 'lessons', 3) = 3
        AND coalesce(part -> 'project' ->> 'link', '') ~* '^https?://'
        AND part -> 'project' ->> 'submittedAt' IS NOT NULL
        AND coalesce(jsonb_typeof(part -> 'quizBest') = 'number', false)
        AND coalesce((part ->> 'quizBest')::NUMERIC, 0) >= ceil(item.quiz * 0.8);
    END LOOP;
  ELSE
    part := saved -> item.id;
    finished := coalesce(part -> 'notesRead' = 'true'::jsonb, false)
      AND public.academy_count_done(part -> 'terms', item.terms) = item.terms
      AND public.academy_count_done(part -> 'cases', item.cases) = item.cases
      AND coalesce(jsonb_typeof(part -> 'quizBest') = 'number', false)
      AND coalesce((part ->> 'quizBest')::NUMERIC, 0) >= ceil(item.quiz * 0.8);
  END IF;

  IF finished IS NOT TRUE THEN
    RAISE EXCEPTION 'NOT_FINISHED';
  END IF;

  INSERT INTO public.certificates (code, user_id, catalog_id, kind, title, summary, recipient_name)
  VALUES (
    (SELECT 'ATEI-' || substr(h, 1, 4) || '-' || substr(h, 5, 4) || '-' || substr(h, 9, 4)
     FROM (SELECT upper(replace(gen_random_uuid()::TEXT, '-', '')) AS h) AS random_hex),
    auth.uid(), item.id, item.kind, item.title, item.summary, clean_name
  )
  ON CONFLICT (user_id, catalog_id) DO NOTHING;

  SELECT * INTO cert FROM public.certificates WHERE user_id = auth.uid() AND catalog_id = item.id;
  RETURN cert;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_certificate(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_certificate(TEXT, TEXT) TO authenticated;

-- Public lookup. Returns only what is printed on the certificate, never the learner's email or account id.
CREATE OR REPLACE FUNCTION public.verify_certificate(_code TEXT)
RETURNS TABLE (code TEXT, kind TEXT, title TEXT, summary TEXT, recipient_name TEXT, issued_at TIMESTAMPTZ, revoked BOOLEAN, is_owner BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.code, c.kind, c.title, c.summary, c.recipient_name, c.issued_at, c.revoked_at IS NOT NULL, coalesce(c.user_id = auth.uid(), false)
  FROM public.certificates AS c
  WHERE c.code = upper(btrim(_code))
$$;
REVOKE EXECUTE ON FUNCTION public.verify_certificate(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(TEXT) TO anon, authenticated;

-- To withdraw a certificate, run in the SQL editor:
--   UPDATE public.certificates SET revoked_at = now() WHERE code = 'ATEI-XXXX-XXXX-XXXX';

-- ===== Make yourself an admin (edit the email, then run) =====
-- INSERT INTO public.user_roles (user_id, role)
-- SELECT id, 'admin' FROM auth.users WHERE email = 'you@example.com';
