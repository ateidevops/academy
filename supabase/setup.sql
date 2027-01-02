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
CREATE TYPE public.app_role AS ENUM ('admin', 'student', 'super_admin');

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
  ('client-acquisition', 'course', 'Client Acquisition', 'Lesson, 15 flashcards, 3 case studies and a 8-question quiz', 15, 3, 8);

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

-- ===== 20261227210100_super_admin_tools.sql =====
-- What each role can do:
--   admin        reads learners, their progress, certificates and visitor numbers.
--   super_admin  does all of that, and also edits courses, withdraws certificates, suspends accounts and picks the team.
-- Every change goes through one of the admin_* functions below. They check the caller's role and write to admin_activity.

-- A super admin passes every check for the admin role, so the existing admin policies cover both.
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role public.app_role)
RETURNS BOOLEAN
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = _user_id AND (role = _role OR (_role = 'admin' AND role = 'super_admin'))
  )
$$;

-- Row-level security already blocks these. Roles change only through admin_set_role() below.
REVOKE INSERT, UPDATE, DELETE ON public.user_roles FROM anon, authenticated;

-- Learners could write any address into their own profile row. Only the sign-up trigger sets it now.
REVOKE INSERT, UPDATE ON public.profiles FROM authenticated;
GRANT INSERT (id, full_name, avatar_url), UPDATE (full_name, avatar_url, updated_at) ON public.profiles TO authenticated;

-- ===== Activity log =====
CREATE TABLE public.admin_activity (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  -- Copied, so the log still makes sense after an account is deleted.
  actor_email TEXT NOT NULL,
  action TEXT NOT NULL,
  subject TEXT NOT NULL,
  detail TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX admin_activity_created_at ON public.admin_activity (created_at DESC);
ALTER TABLE public.admin_activity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.admin_activity FROM anon, authenticated;
GRANT SELECT ON public.admin_activity TO authenticated;
GRANT ALL ON public.admin_activity TO service_role;
CREATE POLICY "Super admins can view activity" ON public.admin_activity
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

CREATE OR REPLACE FUNCTION public.academy_require_super_admin()
RETURNS VOID LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'super_admin') THEN
    RAISE EXCEPTION 'SUPER_ADMINS_ONLY';
  END IF;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_require_super_admin() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.academy_log(_action TEXT, _subject TEXT, _detail TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  INSERT INTO public.admin_activity (actor_id, actor_email, action, subject, detail)
  SELECT u.id, coalesce(u.email, 'unknown'), _action, _subject, _detail FROM auth.users AS u WHERE u.id = auth.uid()
$$;
REVOKE EXECUTE ON FUNCTION public.academy_log(TEXT, TEXT, TEXT) FROM PUBLIC, anon, authenticated;

-- ===== 12-week program: how many weeks are finished, by the same rule as claim_certificate() =====
CREATE OR REPLACE FUNCTION public.academy_weeks_done(_saved JSONB, _quiz INTEGER)
RETURNS INTEGER LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT count(*)::INTEGER
  FROM (SELECT _saved -> w::TEXT AS part FROM generate_series(1, 12) AS w) AS weeks
  WHERE public.academy_count_done(part -> 'lessons', 3) = 3
    AND coalesce(part -> 'project' ->> 'link', '') ~* '^https?://'
    AND part -> 'project' ->> 'submittedAt' IS NOT NULL
    AND CASE WHEN jsonb_typeof(part -> 'quizBest') = 'number' THEN (part ->> 'quizBest')::NUMERIC >= ceil(_quiz * 0.8) ELSE false END
$$;
REVOKE EXECUTE ON FUNCTION public.academy_weeks_done(JSONB, INTEGER) FROM PUBLIC, anon, authenticated;

-- ===== People =====
-- One JSON list, because the API cuts tables off at 1,000 rows. Addresses come from the sign-in records, not from
-- profiles, and project links and notes stay private: only the number of finished weeks is returned.
CREATE OR REPLACE FUNCTION public.admin_list_people()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  week_quiz INTEGER := (SELECT quiz FROM public.certificate_catalog WHERE id = 'program-12-week');
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMINS_ONLY';
  END IF;
  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', u.id,
      'name', coalesce(btrim(p.full_name), ''),
      'email', coalesce(u.email, ''),
      'joined', u.created_at,
      'confirmed', u.email_confirmed_at IS NOT NULL,
      'suspended', coalesce(u.banned_until > now(), false),
      'role', CASE
        WHEN EXISTS (SELECT 1 FROM public.user_roles AS r WHERE r.user_id = u.id AND r.role = 'super_admin') THEN 'super_admin'
        WHEN EXISTS (SELECT 1 FROM public.user_roles AS r WHERE r.user_id = u.id AND r.role = 'admin') THEN 'admin'
        ELSE 'student' END,
      'lastActive', (SELECT max(s.updated_at) FROM public.user_state AS s WHERE s.user_id = u.id),
      'progress', (SELECT s.value FROM public.user_state AS s WHERE s.user_id = u.id AND s.key = 'cmo-kc-progress'),
      'quizzes', (SELECT s.value FROM public.user_state AS s WHERE s.user_id = u.id AND s.key = 'cmo-quiz-history'),
      'programWeeks', coalesce((SELECT public.academy_weeks_done(s.value, week_quiz) FROM public.user_state AS s WHERE s.user_id = u.id AND s.key = 'atei-program'), 0)
    ) ORDER BY u.created_at DESC), '[]'::jsonb)
    FROM auth.users AS u
    LEFT JOIN public.profiles AS p ON p.id = u.id
  );
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_list_people() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_list_people() TO authenticated;

-- 'student' takes a person off the team.
CREATE OR REPLACE FUNCTION public.admin_set_role(_user_id UUID, _role public.app_role)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person RECORD;
BEGIN
  -- One change at a time, so two super admins can't remove each other at the same moment.
  LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;
  PERFORM public.academy_require_super_admin();

  SELECT email, email_confirmed_at, banned_until INTO person FROM auth.users WHERE id = _user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_PERSON';
  END IF;
  IF _role <> 'student' AND person.email_confirmed_at IS NULL THEN
    RAISE EXCEPTION 'EMAIL_NOT_CONFIRMED';
  END IF;
  IF _role <> 'student' AND coalesce(person.banned_until > now(), false) THEN
    RAISE EXCEPTION 'SUSPENDED';
  END IF;
  IF _role <> 'super_admin' AND public.has_role(_user_id, 'super_admin')
    AND NOT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'super_admin' AND user_id <> _user_id) THEN
    RAISE EXCEPTION 'LAST_SUPER_ADMIN';
  END IF;

  DELETE FROM public.user_roles WHERE user_id = _user_id;
  IF _role <> 'student' THEN
    INSERT INTO public.user_roles (user_id, role) VALUES (_user_id, _role);
  END IF;
  PERFORM public.academy_log('role', coalesce(person.email, _user_id::TEXT), _role::TEXT);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_role(UUID, public.app_role) TO authenticated;

-- Uses Supabase's own ban, which blocks sign-in. Ending the sessions signs the person out within an hour.
CREATE OR REPLACE FUNCTION public.admin_set_suspended(_user_id UUID, _suspended BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person_email TEXT;
BEGIN
  LOCK TABLE public.user_roles IN SHARE ROW EXCLUSIVE MODE;
  PERFORM public.academy_require_super_admin();

  SELECT coalesce(email, id::TEXT) INTO person_email FROM auth.users WHERE id = _user_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_PERSON';
  END IF;
  IF _suspended AND public.has_role(_user_id, 'admin') THEN
    RAISE EXCEPTION 'TEAM_MEMBER';
  END IF;

  -- A date far ahead, because the sign-in service can't read 'infinity'.
  UPDATE auth.users SET banned_until = CASE WHEN _suspended THEN now() + interval '100 years' END WHERE id = _user_id;
  IF _suspended THEN
    DELETE FROM auth.sessions WHERE user_id = _user_id;
  END IF;
  PERFORM public.academy_log(CASE WHEN _suspended THEN 'suspend' ELSE 'unsuspend' END, person_email);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_suspended(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_suspended(UUID, BOOLEAN) TO authenticated;

-- ===== Courses =====
-- The built-in courses ship with the site. A row here replaces one, hides one, or adds a new one, for every visitor.
CREATE TABLE public.academy_courses (
  id TEXT PRIMARY KEY CHECK (id ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(id) <= 60),
  -- NULL means the built-in content is used.
  content JSONB,
  hidden BOOLEAN NOT NULL DEFAULT false,
  is_custom BOOLEAN NOT NULL,
  -- The certificate_catalog row of a built-in course before its first edit, so a reset can put it back.
  original JSONB,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (content IS NOT NULL OR NOT is_custom)
);
ALTER TABLE public.academy_courses ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_courses FROM anon, authenticated;
GRANT SELECT ON public.academy_courses TO anon, authenticated;
GRANT ALL ON public.academy_courses TO service_role;
CREATE POLICY "Anyone can read published courses" ON public.academy_courses
  FOR SELECT TO anon, authenticated USING (NOT (hidden AND is_custom));
CREATE POLICY "Super admins can read every course" ON public.academy_courses
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

-- The line printed on the certificate, in the same words as the built-in courses.
CREATE OR REPLACE FUNCTION public.academy_course_summary(_terms INTEGER, _cases INTEGER, _quiz INTEGER)
RETURNS TEXT LANGUAGE plpgsql IMMUTABLE SET search_path = public AS $$
DECLARE
  parts TEXT[] := ARRAY['Lesson'];
BEGIN
  IF _terms > 0 THEN parts := parts || (_terms || CASE _terms WHEN 1 THEN ' flashcard' ELSE ' flashcards' END); END IF;
  IF _cases > 0 THEN parts := parts || (_cases || CASE _cases WHEN 1 THEN ' case study' ELSE ' case studies' END); END IF;
  IF _quiz > 0 THEN parts := parts || (CASE WHEN _quiz IN (8, 11, 18) OR _quiz BETWEEN 80 AND 89 THEN 'an ' ELSE 'a ' END || _quiz || '-question quiz'); END IF;
  IF cardinality(parts) = 1 THEN
    RETURN parts[1];
  END IF;
  RETURN array_to_string(parts[1:cardinality(parts) - 1], ', ') || ' and ' || parts[cardinality(parts)];
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_course_summary(INTEGER, INTEGER, INTEGER) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.admin_save_course(_id TEXT, _content JSONB)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  known public.certificate_catalog;
  saved public.academy_courses;
  course_title TEXT := btrim(coalesce(_content ->> 'title', ''));
  term_count INTEGER;
  case_count INTEGER;
  quiz_count INTEGER;
BEGIN
  PERFORM public.academy_require_super_admin();
  IF jsonb_typeof(_content) IS DISTINCT FROM 'object'
    OR char_length(course_title) NOT BETWEEN 1 AND 120
    OR jsonb_typeof(_content -> 'description') IS DISTINCT FROM 'string'
    OR jsonb_typeof(_content -> 'notes') IS DISTINCT FROM 'string'
    OR btrim(_content ->> 'notes') = ''
    OR jsonb_typeof(_content -> 'terms') IS DISTINCT FROM 'array'
    OR jsonb_typeof(_content -> 'caseStudies') IS DISTINCT FROM 'array'
    OR jsonb_typeof(_content -> 'quiz') IS DISTINCT FROM 'array'
    OR octet_length(_content::TEXT) > 1000000 THEN
    RAISE EXCEPTION 'INVALID_COURSE';
  END IF;
  term_count := jsonb_array_length(_content -> 'terms');
  case_count := jsonb_array_length(_content -> 'caseStudies');
  quiz_count := jsonb_array_length(_content -> 'quiz');

  SELECT * INTO known FROM public.certificate_catalog WHERE id = _id FOR UPDATE;
  IF known.kind = 'program' THEN
    RAISE EXCEPTION 'INVALID_COURSE';
  END IF;
  SELECT * INTO saved FROM public.academy_courses WHERE id = _id FOR UPDATE;

  INSERT INTO public.academy_courses (id, content, is_custom, original)
  VALUES (_id, _content || jsonb_build_object('id', _id, 'title', course_title), known.id IS NULL, CASE WHEN known.id IS NOT NULL THEN to_jsonb(known) END)
  ON CONFLICT (id) DO UPDATE SET
    content = EXCLUDED.content,
    -- Kept from the first edit. After a reset the catalog row is the built-in one again.
    original = CASE WHEN academy_courses.is_custom THEN NULL WHEN academy_courses.content IS NULL THEN EXCLUDED.original ELSE academy_courses.original END,
    updated_at = now();

  -- claim_certificate() checks progress against these numbers, so they follow the course.
  INSERT INTO public.certificate_catalog (id, kind, title, summary, terms, cases, quiz)
  VALUES (_id, 'course', course_title, public.academy_course_summary(term_count, case_count, quiz_count), term_count, case_count, quiz_count)
  ON CONFLICT (id) DO UPDATE SET
    title = EXCLUDED.title, summary = EXCLUDED.summary, terms = EXCLUDED.terms, cases = EXCLUDED.cases, quiz = EXCLUDED.quiz;

  PERFORM public.academy_log(CASE WHEN known.id IS NULL THEN 'course_create' ELSE 'course_edit' END, course_title);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_save_course(TEXT, JSONB) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_save_course(TEXT, JSONB) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_set_course_hidden(_id TEXT, _hidden BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  course_title TEXT;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT title INTO course_title FROM public.certificate_catalog WHERE id = _id AND kind = 'course';
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_COURSE';
  END IF;
  INSERT INTO public.academy_courses (id, hidden, is_custom) VALUES (_id, _hidden, false)
  ON CONFLICT (id) DO UPDATE SET hidden = EXCLUDED.hidden, updated_at = now();
  PERFORM public.academy_log(CASE WHEN _hidden THEN 'course_hide' ELSE 'course_show' END, course_title);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_course_hidden(TEXT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_course_hidden(TEXT, BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_reset_course(_id TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  saved public.academy_courses;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT * INTO saved FROM public.academy_courses WHERE id = _id AND NOT is_custom AND content IS NOT NULL FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_COURSE';
  END IF;
  UPDATE public.certificate_catalog AS c
  SET title = o.title, summary = o.summary, terms = o.terms, cases = o.cases, quiz = o.quiz
  FROM jsonb_populate_record(NULL::public.certificate_catalog, saved.original) AS o
  WHERE c.id = _id;
  UPDATE public.academy_courses SET content = NULL, original = NULL, updated_at = now() WHERE id = _id;
  PERFORM public.academy_log('course_reset', saved.original ->> 'title');
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_reset_course(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_reset_course(TEXT) TO authenticated;

-- ===== Certificates =====
CREATE OR REPLACE FUNCTION public.admin_set_certificate_withdrawn(_code TEXT, _withdrawn BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  cert public.certificates;
BEGIN
  PERFORM public.academy_require_super_admin();
  UPDATE public.certificates SET revoked_at = CASE WHEN _withdrawn THEN coalesce(revoked_at, now()) END
  WHERE code = _code RETURNING * INTO cert;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_CERTIFICATE';
  END IF;
  PERFORM public.academy_log(CASE WHEN _withdrawn THEN 'certificate_withdraw' ELSE 'certificate_restore' END, cert.code, cert.recipient_name || ', ' || cert.title);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_certificate_withdrawn(TEXT, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_certificate_withdrawn(TEXT, BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_rename_certificate(_code TEXT, _name TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  cert public.certificates;
  clean_name TEXT := btrim(regexp_replace(coalesce(_name, ''), '\s+', ' ', 'g'));
BEGIN
  PERFORM public.academy_require_super_admin();
  IF char_length(clean_name) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'INVALID_NAME';
  END IF;
  SELECT * INTO cert FROM public.certificates WHERE code = _code FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_CERTIFICATE';
  END IF;
  UPDATE public.certificates SET recipient_name = clean_name WHERE code = _code;
  PERFORM public.academy_log('certificate_rename', cert.code, cert.recipient_name || ' to ' || clean_name);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_rename_certificate(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_rename_certificate(TEXT, TEXT) TO authenticated;

-- ===== 20261227223000_four_new_courses.sql =====
-- Certificates for four new library courses. It only adds rows, and leaves a row alone if a super admin already made one with the same id.
INSERT INTO public.certificate_catalog (id, kind, title, summary, terms, cases, quiz) VALUES
  ('technical-seo', 'course', 'Technical SEO', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10),
  ('ecommerce-retail-ads', 'course', 'E-commerce & Retail Ads', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10),
  ('programmatic-advertising', 'course', 'Programmatic Advertising', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10),
  ('google-analytics-4', 'course', 'Google Analytics 4 (GA4)', 'Lesson, 15 flashcards, 3 case studies and a 10-question quiz', 15, 3, 10)
ON CONFLICT (id) DO NOTHING;

-- ===== 20261227230000_entry_certifications.sql =====
-- Entry certifications: learners list the outside certificates they hold, send the list in, and a super admin approves it.
-- Learners can only read these tables. Every change goes through a function below, so nobody can approve themselves.

-- The certifications that count, with the rules from the Atei Devops Certification Curriculum 2026.
-- src/lib/certifications.ts has the same rows with the links and descriptions.
CREATE TABLE public.entry_catalog (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  categories TEXT[] NOT NULL,
  core BOOLEAN NOT NULL
);
ALTER TABLE public.entry_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_catalog FROM anon, authenticated;
GRANT ALL ON public.entry_catalog TO service_role;

INSERT INTO public.entry_catalog (id, name, categories, core) VALUES
  ('google-ads-search', 'Google Ads Search Certification', '{A1}', true),
  ('google-ads-measurement', 'Google Ads Measurement Certification', '{A1}', false),
  ('microsoft-search', 'Microsoft Advertising Search Certification', '{A1}', false),
  ('semrush-ppc', 'Semrush PPC Fundamentals Certification', '{A1}', false),
  ('hubspot-digital-advertising', 'HubSpot Digital Advertising Certification', '{A1}', false),
  ('meta-ai-marketers', 'Meta Blueprint - AI for Marketers', '{A2}', true),
  ('tiktok-ads', 'TikTok Ads Fundamentals', '{A2}', false),
  ('x-ads', 'X (Twitter) Ads Academy Certification', '{A2}', false),
  ('linkedin-marketing-labs', 'LinkedIn Marketing Labs Certification', '{A2}', false),
  ('pinterest-academy', 'Pinterest Academy Certification', '{A2}', false),
  ('google-ads-display', 'Google Ads Display Certification', '{A3}', false),
  ('google-ads-video', 'Google Ads Video Certification', '{A3}', false),
  ('microsoft-display', 'Microsoft Advertising Native & Display Certification', '{A3}', false),
  ('ttd-programmatic', 'The Trade Desk Edge Academy - Programmatic Principles', '{A3}', false),
  ('ttd-foundations', 'The Trade Desk Edge Academy - Marketing Foundations', '{A3}', false),
  ('google-ads-shopping', 'Google Ads Shopping Ads Certification', '{A4}', false),
  ('microsoft-retail', 'Microsoft Advertising Retail (Shopping) Certification', '{A4}', false),
  ('amazon-ads', 'Amazon Ads Certification', '{A4}', false),
  ('amazon-dsp', 'Amazon DSP Certification', '{A4}', false),
  ('tiktok-shop', 'TikTok Shop Ads Academy', '{A4}', false),
  ('google-analytics-4', 'Google Analytics 4 (GA4) Certification', '{A5}', true),
  ('simplilearn-cro', 'Simplilearn SkillUp - Conversion Rate Optimization (CRO)', '{A5}', false),
  ('google-ads-apps', 'Google Ads Apps Certification', '{A5}', false),
  ('semrush-ai-visibility', 'Semrush AI Visibility Essentials Certification', '{A5,B5}', false),
  ('hubspot-marketing-hub', 'HubSpot Marketing Hub Software Certification', '{A5}', false),
  ('klaviyo-email', 'Klaviyo Email Marketing Certification', '{A6}', false),
  ('klaviyo-sms', 'Klaviyo SMS Marketing Certification', '{A6}', false),
  ('salesforce-marketing-cloud', 'Salesforce Trailhead - Marketing Cloud Basics Badge', '{A6}', false),
  ('constant-contact-email', 'Constant Contact Academy - Email Marketing Course', '{A6}', false),
  ('meta-community', 'Meta Blueprint - Community Management Fundamentals', '{A6}', false),
  ('semrush-seo-fundamentals', 'Semrush SEO Fundamentals Certification', '{B1}', true),
  ('hubspot-seo', 'HubSpot SEO Certification', '{B1}', false),
  ('yoast-seo-beginners', 'Yoast SEO for Beginners', '{B1}', false),
  ('emarketing-seo', 'eMarketing Institute SEO Certified Professional', '{B1}', false),
  ('google-digital-garage', 'Google Digital Garage - Fundamentals of Digital Marketing', '{B1}', false),
  ('semrush-technical-seo', 'Technical SEO Course with Bastian Grimm', '{B2}', true),
  ('semrush-on-page', 'On-Page and Technical SEO Course', '{B2}', false),
  ('semrush-seo-toolkit', 'Semrush SEO Toolkit Certification', '{B2}', false),
  ('yoast-structured-data', 'Yoast Academy - Structured Data for Beginners', '{B2}', false),
  ('wordpress-seo', 'WordPress.com - Intro to SEO', '{B2}', false),
  ('semrush-brian-dean', 'SEO Content Marketing Course with Brian Dean', '{B3}', false),
  ('semrush-content-marketing', 'Semrush Content Marketing Certification', '{B3}', false),
  ('ahrefs-blogging', 'Ahrefs Blogging for Business Course', '{B3}', false),
  ('emarketing-content', 'eMarketing Institute Content Marketing Certified Professional', '{B3}', false),
  ('hubspot-content-marketing', 'HubSpot Content Marketing Certification', '{B3}', true),
  ('ahrefs-seo-beginners', 'Ahrefs SEO Course for Beginners', '{B4}', false),
  ('yoast-plugin', 'Yoast SEO for WordPress Plugin Training', '{B4}', false),
  ('yoast-wordpress', 'Yoast Academy - WordPress for Beginners', '{B4}', false),
  ('yoast-block-editor', 'Yoast Academy - Block Editor Training', '{B4}', false),
  ('se-ranking-basics', 'SE Ranking Academy - SEO Basics', '{B4}', false),
  ('semrush-local-seo', 'Semrush Local SEO Essentials Certification', '{B5}', false),
  ('ibm-digital-marketing', 'IBM SkillsBuild - Digital Marketing Fundamentals', '{B5}', false),
  ('emarketing-dmcp', 'eMarketing Institute Digital Marketing Certified Professional (DMCP)', '{B5}', false),
  ('hubspot-inbound-marketing', 'HubSpot Inbound Marketing Certification', '{B5}', false);

-- A learner's own list. Private to them until they send it in.
CREATE TABLE public.learner_certifications (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  certification_id TEXT NOT NULL REFERENCES public.entry_catalog(id),
  earned_on DATE NOT NULL,
  proof_url TEXT NOT NULL CHECK (char_length(proof_url) <= 1000 AND proof_url ~* '^https?://[^[:space:]/]+[.][^[:space:]]+$'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, certification_id)
);
ALTER TABLE public.learner_certifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.learner_certifications FROM anon, authenticated;
GRANT SELECT ON public.learner_certifications TO authenticated;
GRANT ALL ON public.learner_certifications TO service_role;
CREATE POLICY "Learners can view their own certifications" ON public.learner_certifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- One application per learner. items is a copy of the list as it was sent, so what gets approved is what was checked.
CREATE TABLE public.entry_applications (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  applicant_name TEXT NOT NULL,
  linkedin_url TEXT NOT NULL,
  items JSONB NOT NULL,
  -- submitted: waiting for a review. pending: sent back, with a note on what is missing.
  status TEXT NOT NULL CHECK (status IN ('submitted', 'approved', 'pending')),
  -- Goes up with every submission. A review names the version it looked at.
  version INTEGER NOT NULL DEFAULT 1,
  note TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  -- Set while the learner is Atei Devops Ready. It stays while an updated list waits for its review.
  approved_at TIMESTAMPTZ
);
ALTER TABLE public.entry_applications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_applications FROM anon, authenticated;
GRANT SELECT ON public.entry_applications TO authenticated;
GRANT ALL ON public.entry_applications TO service_role;
CREATE POLICY "Learners can view their own application" ON public.entry_applications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all applications" ON public.entry_applications
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.save_my_certification(_certification_id TEXT, _earned_on DATE, _proof_url TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  link TEXT := btrim(coalesce(_proof_url, ''));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.entry_catalog WHERE id = _certification_id) THEN
    RAISE EXCEPTION 'UNKNOWN_CERTIFICATION';
  END IF;
  -- The date may already be tomorrow where the learner is.
  IF _earned_on IS NULL OR _earned_on < DATE '2005-01-01' OR _earned_on > (now() AT TIME ZONE 'UTC' + interval '14 hours')::DATE THEN
    RAISE EXCEPTION 'INVALID_DATE';
  END IF;
  IF char_length(link) > 1000 OR link !~* '^https?://[^[:space:]/]+[.][^[:space:]]+$' THEN
    RAISE EXCEPTION 'INVALID_LINK';
  END IF;
  INSERT INTO public.learner_certifications (user_id, certification_id, earned_on, proof_url)
  VALUES (auth.uid(), _certification_id, _earned_on, link)
  ON CONFLICT (user_id, certification_id) DO UPDATE SET earned_on = EXCLUDED.earned_on, proof_url = EXCLUDED.proof_url, updated_at = now();
END; $$;
REVOKE EXECUTE ON FUNCTION public.save_my_certification(TEXT, DATE, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_my_certification(TEXT, DATE, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.remove_my_certification(_certification_id TEXT)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.learner_certifications WHERE user_id = auth.uid() AND certification_id = _certification_id
$$;
REVOKE EXECUTE ON FUNCTION public.remove_my_certification(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_my_certification(TEXT) TO authenticated;

-- Checks the entry rules, then copies the learner's list into their application.
CREATE OR REPLACE FUNCTION public.submit_entry_application(_name TEXT, _linkedin_url TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  clean_name TEXT := btrim(regexp_replace(coalesce(_name, ''), '\s+', ' ', 'g'));
  link TEXT := btrim(coalesce(_linkedin_url, ''));
  list JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF char_length(clean_name) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'INVALID_NAME';
  END IF;
  IF char_length(link) > 300 OR link !~* '^https?://([a-z0-9-]+[.])*linkedin[.]com/[^[:space:]]+$' THEN
    RAISE EXCEPTION 'INVALID_LINKEDIN';
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object('certification_id', m.certification_id, 'earned_on', m.earned_on, 'proof_url', m.proof_url) ORDER BY m.certification_id), '[]'::jsonb)
  INTO list FROM public.learner_certifications AS m WHERE m.user_id = auth.uid();

  -- The rules are checked on the copy, because the list itself can change in the meantime.
  IF jsonb_array_length(list) < 15
    OR EXISTS (SELECT 1 FROM public.entry_catalog AS c WHERE c.core AND NOT list @> jsonb_build_array(jsonb_build_object('certification_id', c.id)))
    OR EXISTS (
      SELECT unnest(categories) FROM public.entry_catalog
      EXCEPT
      SELECT unnest(c.categories) FROM public.entry_catalog AS c WHERE list @> jsonb_build_array(jsonb_build_object('certification_id', c.id))
    ) THEN
    RAISE EXCEPTION 'RULES_NOT_MET';
  END IF;

  INSERT INTO public.entry_applications AS a (user_id, applicant_name, linkedin_url, items, status)
  VALUES (auth.uid(), clean_name, link, list, 'submitted')
  ON CONFLICT (user_id) DO UPDATE SET
    applicant_name = EXCLUDED.applicant_name, linkedin_url = EXCLUDED.linkedin_url, items = EXCLUDED.items,
    status = 'submitted', version = a.version + 1, note = NULL, submitted_at = now(), reviewed_at = NULL;
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_entry_application(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_entry_application(TEXT, TEXT) TO authenticated;

-- Approves a list, or marks it pending with a note for the learner. An approval can be taken back the same way.
CREATE OR REPLACE FUNCTION public.admin_review_entry(_user_id UUID, _version INTEGER, _approve BOOLEAN, _note TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  entry public.entry_applications;
  clean_note TEXT := btrim(coalesce(_note, ''));
BEGIN
  PERFORM public.academy_require_super_admin();
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'OWN_APPLICATION';
  END IF;
  SELECT * INTO entry FROM public.entry_applications WHERE user_id = _user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_APPLICATION';
  END IF;
  IF entry.version IS DISTINCT FROM _version THEN
    RAISE EXCEPTION 'APPLICATION_CHANGED';
  END IF;
  IF _approve IS NULL OR char_length(clean_note) > 1000 OR (NOT _approve AND clean_note = '') THEN
    RAISE EXCEPTION 'INVALID_NOTE';
  END IF;
  UPDATE public.entry_applications SET
    status = CASE WHEN _approve THEN 'approved' ELSE 'pending' END,
    note = CASE WHEN NOT _approve THEN clean_note END,
    reviewed_at = now(),
    approved_at = CASE WHEN _approve THEN now() END
  WHERE user_id = _user_id;
  PERFORM public.academy_log(CASE WHEN _approve THEN 'entry_approve' ELSE 'entry_pending' END, coalesce((SELECT email FROM auth.users WHERE id = _user_id), entry.applicant_name));
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_review_entry(UUID, INTEGER, BOOLEAN, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_entry(UUID, INTEGER, BOOLEAN, TEXT) TO authenticated;

-- ===== 20261227234500_entry_invitations.sql =====
-- The entry certifications are by invitation: a super admin assigns them to a learner who wants to join Atei Devops.
-- Everyone else can't add to a list or send one in. Admins can always open the pages.
CREATE TABLE public.entry_invitations (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.entry_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_invitations FROM anon, authenticated;
GRANT SELECT ON public.entry_invitations TO authenticated;
GRANT ALL ON public.entry_invitations TO service_role;
CREATE POLICY "Learners can view their own invitation" ON public.entry_invitations
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all invitations" ON public.entry_invitations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Checked on every write to a list, whichever function makes it.
CREATE OR REPLACE FUNCTION public.academy_check_entry_invitation()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Only the learner's own writes. A review by a super admin and the SQL editor pass.
  IF NEW.user_id = auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.entry_invitations WHERE user_id = NEW.user_id)
    AND NOT public.has_role(NEW.user_id, 'admin') THEN
    RAISE EXCEPTION 'NOT_INVITED';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_check_entry_invitation() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER learner_certifications_invited BEFORE INSERT OR UPDATE ON public.learner_certifications
  FOR EACH ROW EXECUTE FUNCTION public.academy_check_entry_invitation();
CREATE TRIGGER entry_applications_invited BEFORE INSERT OR UPDATE ON public.entry_applications
  FOR EACH ROW EXECUTE FUNCTION public.academy_check_entry_invitation();

-- Taking the invitation back keeps the learner's list, so it returns if they are invited again.
CREATE OR REPLACE FUNCTION public.admin_set_entry_invitation(_user_id UUID, _invited BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person_email TEXT;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT coalesce(email, id::TEXT) INTO person_email FROM auth.users WHERE id = _user_id;
  IF NOT FOUND OR _invited IS NULL THEN
    RAISE EXCEPTION 'UNKNOWN_PERSON';
  END IF;
  IF _invited THEN
    INSERT INTO public.entry_invitations (user_id) VALUES (_user_id) ON CONFLICT (user_id) DO NOTHING;
  ELSE
    DELETE FROM public.entry_invitations WHERE user_id = _user_id;
  END IF;
  IF FOUND THEN
    PERFORM public.academy_log(CASE WHEN _invited THEN 'entry_invite' ELSE 'entry_uninvite' END, person_email);
  END IF;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_entry_invitation(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_entry_invitation(UUID, BOOLEAN) TO authenticated;

-- What happens after an approval: Approved, Interview, Small test task, Offer, Joined. A super admin moves each person.
-- Someone who isn't taken on gets the stage 'closed'. src/lib/stages.ts has the same stages with their wording.
CREATE TABLE public.entry_stages (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stage TEXT NOT NULL DEFAULT 'approved' CHECK (stage IN ('approved', 'interview', 'test', 'offer', 'joined', 'closed')),
  offer_type TEXT CHECK (offer_type IN ('staff', 'intern', 'freelance')),
  -- A message to the learner, such as the interview time.
  note TEXT CHECK (char_length(note) <= 1000),
  -- Goes up with every change. A change names the version it started from, and an email the version it was about.
  version INTEGER NOT NULL DEFAULT 1,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  emailed_version INTEGER,
  CHECK ((stage IN ('offer', 'joined')) = (offer_type IS NOT NULL))
);
ALTER TABLE public.entry_stages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_stages FROM anon, authenticated;
GRANT SELECT ON public.entry_stages TO authenticated;
GRANT ALL ON public.entry_stages TO service_role;
CREATE POLICY "Learners can view their own stage" ON public.entry_stages
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all stages" ON public.entry_stages
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- An approval starts the first stage. If it was taken back and given again, a later stage stays as it was.
CREATE OR REPLACE FUNCTION public.academy_start_entry_stage()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.entry_stages AS s (user_id) VALUES (NEW.user_id)
  ON CONFLICT (user_id) DO UPDATE SET version = s.version + 1, changed_at = now() WHERE s.stage = 'approved';
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_start_entry_stage() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER entry_applications_stage AFTER UPDATE ON public.entry_applications
  FOR EACH ROW WHEN (OLD.approved_at IS NULL AND NEW.approved_at IS NOT NULL) EXECUTE FUNCTION public.academy_start_entry_stage();

INSERT INTO public.entry_stages (user_id, changed_at)
SELECT user_id, approved_at FROM public.entry_applications WHERE approved_at IS NOT NULL;

-- Any stage can follow any other, so a mistake can be put right.
CREATE OR REPLACE FUNCTION public.admin_set_entry_stage(_user_id UUID, _version INTEGER, _stage TEXT, _offer_type TEXT DEFAULT NULL, _note TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  current_version INTEGER;
  clean_note TEXT := nullif(btrim(coalesce(_note, '')), '');
BEGIN
  PERFORM public.academy_require_super_admin();
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'OWN_APPLICATION';
  END IF;
  SELECT version INTO current_version FROM public.entry_stages WHERE user_id = _user_id FOR UPDATE;
  IF NOT FOUND OR NOT EXISTS (SELECT 1 FROM public.entry_applications WHERE user_id = _user_id AND approved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'NOT_APPROVED';
  END IF;
  IF current_version IS DISTINCT FROM _version THEN
    RAISE EXCEPTION 'STAGE_CHANGED';
  END IF;
  IF _stage IS NULL OR _stage NOT IN ('approved', 'interview', 'test', 'offer', 'joined', 'closed') THEN
    RAISE EXCEPTION 'INVALID_STAGE';
  END IF;
  IF _stage IN ('offer', 'joined') AND (_offer_type IS NULL OR _offer_type NOT IN ('staff', 'intern', 'freelance')) THEN
    RAISE EXCEPTION 'INVALID_OFFER';
  END IF;
  IF char_length(clean_note) > 1000 THEN
    RAISE EXCEPTION 'INVALID_NOTE';
  END IF;
  UPDATE public.entry_stages SET
    stage = _stage,
    offer_type = CASE WHEN _stage IN ('offer', 'joined') THEN _offer_type END,
    note = clean_note,
    version = version + 1,
    changed_at = now()
  WHERE user_id = _user_id;
  PERFORM public.academy_log('entry_stage', (SELECT coalesce(email, id::TEXT) FROM auth.users WHERE id = _user_id), _stage);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_entry_stage(UUID, INTEGER, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_entry_stage(UUID, INTEGER, TEXT, TEXT, TEXT) TO authenticated;

-- What api/stage-email.ts needs to write the email. It calls this with the super admin's own sign-in.
CREATE OR REPLACE FUNCTION public.admin_entry_stage_email(_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result JSONB;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT jsonb_build_object(
    'to', u.email, 'name', a.applicant_name, 'stage', s.stage, 'offer_type', s.offer_type, 'note', s.note, 'version', s.version,
    'reply_to', (SELECT email FROM auth.users WHERE id = auth.uid())
  ) INTO result
  FROM public.entry_stages AS s
  JOIN public.entry_applications AS a ON a.user_id = s.user_id AND a.approved_at IS NOT NULL
  JOIN auth.users AS u ON u.id = s.user_id
  WHERE s.user_id = _user_id AND u.email IS NOT NULL;
  IF result IS NULL THEN
    RAISE EXCEPTION 'NOT_APPROVED';
  END IF;
  IF EXISTS (SELECT 1 FROM public.entry_stages WHERE user_id = _user_id AND emailed_version = version) THEN
    RAISE EXCEPTION 'ALREADY_SENT';
  END IF;
  RETURN result;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_entry_stage_email(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_entry_stage_email(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_entry_stage_emailed(_user_id UUID, _version INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.academy_require_super_admin();
  UPDATE public.entry_stages SET emailed_version = _version WHERE user_id = _user_id AND version >= _version AND coalesce(emailed_version, 0) < _version;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_entry_stage_emailed(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_entry_stage_emailed(UUID, INTEGER) TO authenticated;

-- ===== 20261228001500_learner_emails.sql =====
-- The welcome email and the weekly reminder. The functions in api/ send them. Every function here that isn't about the
-- caller's own setting is for the service role only.
CREATE TABLE public.learner_emails (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  weekly_reminder BOOLEAN NOT NULL DEFAULT true,
  -- In the "stop these reminders" link, so it works without signing in.
  stop_token UUID NOT NULL DEFAULT gen_random_uuid() UNIQUE,
  welcomed_at TIMESTAMPTZ,
  -- The Monday of the last week a reminder was sent for.
  reminded_week DATE
);
ALTER TABLE public.learner_emails ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.learner_emails FROM anon, authenticated;
GRANT SELECT (user_id, weekly_reminder) ON public.learner_emails TO authenticated;
GRANT ALL ON public.learner_emails TO service_role;
CREATE POLICY "Learners can view their own email settings" ON public.learner_emails
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- People who already have an account don't get a welcome email now.
INSERT INTO public.learner_emails (user_id, welcomed_at)
SELECT id, now() FROM auth.users WHERE email_confirmed_at IS NOT NULL;

-- A learner without a row gets reminders.
CREATE OR REPLACE FUNCTION public.set_weekly_reminder(_on BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  INSERT INTO public.learner_emails (user_id, weekly_reminder) VALUES (auth.uid(), _on)
  ON CONFLICT (user_id) DO UPDATE SET weekly_reminder = EXCLUDED.weekly_reminder;
END; $$;
REVOKE EXECUTE ON FUNCTION public.set_weekly_reminder(BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_weekly_reminder(BOOLEAN) TO authenticated;

CREATE OR REPLACE FUNCTION public.stop_weekly_reminder(_token UUID)
RETURNS BOOLEAN LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.learner_emails SET weekly_reminder = false WHERE stop_token = _token;
  RETURN FOUND;
END; $$;
REVOKE EXECUTE ON FUNCTION public.stop_weekly_reminder(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.stop_weekly_reminder(UUID) TO service_role;

-- The name on the learner's profile, or the one they signed up with, as in useLearnerName().
CREATE OR REPLACE FUNCTION public.academy_learner_name(_user_id UUID)
RETURNS TEXT LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT coalesce(
    nullif(btrim((SELECT value ->> 'displayName' FROM public.user_state WHERE user_id = _user_id AND key = 'cmo-profile')), ''),
    nullif(btrim((SELECT raw_user_meta_data ->> 'full_name' FROM auth.users WHERE id = _user_id)), ''),
    '')
$$;
REVOKE EXECUTE ON FUNCTION public.academy_learner_name(UUID) FROM PUBLIC, anon, authenticated;

-- Marks the welcome email as sent and returns who it goes to, or NULL when there is nothing to send.
-- Marking first means that two open tabs can't send it twice. A late welcome is worse than none, so it has a week.
CREATE OR REPLACE FUNCTION public.claim_welcome_email(_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person RECORD;
BEGIN
  SELECT email, email_confirmed_at INTO person FROM auth.users
  WHERE id = _user_id AND email IS NOT NULL AND email_confirmed_at > now() - interval '7 days' AND NOT coalesce(banned_until > now(), false);
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.learner_emails AS e (user_id, welcomed_at) VALUES (_user_id, now())
  ON CONFLICT (user_id) DO UPDATE SET welcomed_at = now() WHERE e.welcomed_at IS NULL;
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  RETURN jsonb_build_object('to', person.email, 'name', public.academy_learner_name(_user_id));
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_welcome_email(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_welcome_email(UUID) TO service_role;

-- For when the email service refused the email, so the next visit tries again.
CREATE OR REPLACE FUNCTION public.release_welcome_email(_user_id UUID)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.learner_emails SET welcomed_at = NULL WHERE user_id = _user_id
$$;
REVOKE EXECUTE ON FUNCTION public.release_welcome_email(UUID) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_welcome_email(UUID) TO service_role;

-- Marks up to _limit learners as reminded for this week and returns them. A week runs from Monday to Sunday in Nairobi.
-- It returns nobody outside Friday to Sunday, 8:00 to 20:00, so calling api/weekly-reminder at another time does nothing.
CREATE OR REPLACE FUNCTION public.claim_weekly_reminders(_limit INTEGER)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  local_now TIMESTAMP := now() AT TIME ZONE 'Africa/Nairobi';
  this_week DATE := date_trunc('week', local_now)::DATE;
  week_start TIMESTAMPTZ := this_week::TIMESTAMP AT TIME ZONE 'Africa/Nairobi';
  week_quiz INTEGER := (SELECT quiz FROM public.certificate_catalog WHERE id = 'program-12-week');
  result JSONB;
BEGIN
  IF extract(isodow FROM local_now) < 5 OR extract(hour FROM local_now) NOT BETWEEN 8 AND 19 THEN
    RETURN '[]'::jsonb;
  END IF;
  WITH due AS (
    SELECT u.id FROM auth.users AS u
    LEFT JOIN public.learner_emails AS e ON e.user_id = u.id
    WHERE u.email IS NOT NULL
      -- Someone who joined this week just had the welcome email.
      AND u.email_confirmed_at < week_start
      AND NOT coalesce(u.banned_until > now(), false)
      AND coalesce(e.weekly_reminder, true)
      AND e.reminded_week IS DISTINCT FROM this_week
      AND NOT EXISTS (
        SELECT 1 FROM public.user_state AS s
        WHERE s.user_id = u.id AND s.updated_at >= week_start AND s.key IN ('atei-program', 'cmo-kc-progress', 'cmo-kc-time', 'cmo-quiz-history')
      )
    ORDER BY e.reminded_week NULLS FIRST, u.created_at
    LIMIT _limit
  ), claimed AS (
    INSERT INTO public.learner_emails AS e (user_id, reminded_week) SELECT id, this_week FROM due
    ON CONFLICT (user_id) DO UPDATE SET reminded_week = EXCLUDED.reminded_week
      WHERE e.weekly_reminder AND e.reminded_week IS DISTINCT FROM EXCLUDED.reminded_week
    RETURNING e.user_id, e.stop_token
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object(
    'id', c.user_id,
    'to', u.email,
    'name', public.academy_learner_name(c.user_id),
    'stop_token', c.stop_token,
    'weeks_done', public.academy_weeks_done((SELECT value FROM public.user_state WHERE user_id = c.user_id AND key = 'atei-program'), week_quiz),
    -- The unfinished library course they started last.
    'course', (
      SELECT jsonb_build_object('id', k.id, 'title', k.title)
      FROM public.user_state AS s
      CROSS JOIN LATERAL jsonb_each(CASE WHEN jsonb_typeof(s.value) = 'object' THEN s.value ELSE '{}'::jsonb END) AS p
      JOIN public.certificate_catalog AS k ON k.id = p.key AND k.kind = 'course'
      WHERE s.user_id = c.user_id AND s.key = 'cmo-kc-progress'
        AND p.value ->> 'startedAt' IS NOT NULL AND p.value ->> 'completedAt' IS NULL
        AND NOT EXISTS (SELECT 1 FROM public.academy_courses AS a WHERE a.id = k.id AND a.hidden)
      ORDER BY p.value ->> 'startedAt' DESC LIMIT 1
    )
  )), '[]'::jsonb) INTO result
  FROM claimed AS c JOIN auth.users AS u ON u.id = c.user_id;
  RETURN result;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_weekly_reminders(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_weekly_reminders(INTEGER) TO service_role;

-- For when the email service refused the emails, so the next day's run tries again.
CREATE OR REPLACE FUNCTION public.release_weekly_reminders(_user_ids UUID[])
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.learner_emails SET reminded_week = NULL WHERE user_id = ANY (_user_ids)
$$;
REVOKE EXECUTE ON FUNCTION public.release_weekly_reminders(UUID[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_weekly_reminders(UUID[]) TO service_role;

-- ===== 20261228090000_project_reviews.sql =====
-- The projects of the 12-week program, as learners sent them in, and what the academy decided about each one.
-- The program certificate is issued only when all 12 are approved. Learners write through submit_project(), and
-- only a super admin decides, through admin_review_project().
CREATE TABLE public.project_reviews (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week INTEGER NOT NULL CHECK (week BETWEEN 1 AND 12),
  -- A copy, so that an approval belongs to the link that was looked at.
  link TEXT NOT NULL CHECK (link ~* '^https?://[^\s]+$' AND char_length(link) <= 2000),
  notes TEXT NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'changes', 'approved')),
  -- Kept when the learner sends the project again, so the reviewer can see what they asked for.
  feedback TEXT CHECK (char_length(feedback) <= 2000),
  reviewed_at TIMESTAMPTZ,
  -- Goes up with every change. A review names the version it looked at, and an email the version it was about.
  version INTEGER NOT NULL DEFAULT 1,
  emailed_version INTEGER,
  PRIMARY KEY (user_id, week),
  CHECK ((status = 'waiting') = (reviewed_at IS NULL))
);
ALTER TABLE public.project_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.project_reviews FROM anon, authenticated;
GRANT SELECT ON public.project_reviews TO authenticated;
GRANT ALL ON public.project_reviews TO service_role;
CREATE POLICY "Learners can view their own project reviews" ON public.project_reviews
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all project reviews" ON public.project_reviews
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Projects handed in before reviews existed join the queue. The saved date is the learner's own text, so it isn't used.
INSERT INTO public.project_reviews (user_id, week, link, notes, submitted_at)
SELECT s.user_id, w, btrim(s.value -> w::TEXT -> 'project' ->> 'link'), left(coalesce(s.value -> w::TEXT -> 'project' ->> 'notes', ''), 2000), s.updated_at
FROM public.user_state AS s CROSS JOIN generate_series(1, 12) AS w
WHERE s.key = 'atei-program'
  AND s.value -> w::TEXT -> 'project' ->> 'submittedAt' IS NOT NULL
  AND btrim(s.value -> w::TEXT -> 'project' ->> 'link') ~* '^https?://[^\s]+$'
  AND char_length(btrim(s.value -> w::TEXT -> 'project' ->> 'link')) <= 2000;

CREATE OR REPLACE FUNCTION public.submit_project(_week INTEGER, _link TEXT, _notes TEXT DEFAULT '')
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  clean_link TEXT := btrim(coalesce(_link, ''));
  clean_notes TEXT := btrim(coalesce(_notes, ''));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF _week IS NULL OR _week NOT BETWEEN 1 AND 12 THEN
    RAISE EXCEPTION 'UNKNOWN_WEEK';
  END IF;
  IF clean_link !~* '^https?://[^\s]+$' OR char_length(clean_link) > 2000 THEN
    RAISE EXCEPTION 'INVALID_LINK';
  END IF;
  IF char_length(clean_notes) > 2000 THEN
    RAISE EXCEPTION 'INVALID_NOTES';
  END IF;
  INSERT INTO public.project_reviews AS r (user_id, week, link, notes) VALUES (auth.uid(), _week, clean_link, clean_notes)
  ON CONFLICT (user_id, week) DO UPDATE SET
    link = EXCLUDED.link,
    notes = EXCLUDED.notes,
    -- Editing a project that is still waiting keeps its place in the queue.
    submitted_at = CASE WHEN r.status = 'waiting' THEN r.submitted_at ELSE now() END,
    status = 'waiting',
    reviewed_at = NULL,
    version = r.version + 1
  -- An approved project stays approved until its link changes.
  WHERE NOT (r.status = 'approved' AND r.link = EXCLUDED.link);
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_project(INTEGER, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_project(INTEGER, TEXT, TEXT) TO authenticated;

-- A decision can be changed later. That doesn't withdraw a certificate that was already issued.
CREATE OR REPLACE FUNCTION public.admin_review_project(_user_id UUID, _week INTEGER, _version INTEGER, _approve BOOLEAN, _feedback TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  current_version INTEGER;
  clean_feedback TEXT := nullif(btrim(coalesce(_feedback, '')), '');
BEGIN
  PERFORM public.academy_require_super_admin();
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'OWN_PROJECT';
  END IF;
  SELECT version INTO current_version FROM public.project_reviews WHERE user_id = _user_id AND week = _week FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_PROJECT';
  END IF;
  IF current_version IS DISTINCT FROM _version THEN
    RAISE EXCEPTION 'PROJECT_CHANGED';
  END IF;
  IF _approve IS NULL OR char_length(clean_feedback) > 2000 OR (NOT _approve AND clean_feedback IS NULL) THEN
    RAISE EXCEPTION 'INVALID_FEEDBACK';
  END IF;
  UPDATE public.project_reviews SET
    status = CASE WHEN _approve THEN 'approved' ELSE 'changes' END,
    feedback = clean_feedback,
    reviewed_at = now(),
    version = version + 1
  WHERE user_id = _user_id AND week = _week;
  PERFORM public.academy_log(CASE WHEN _approve THEN 'project_approve' ELSE 'project_changes' END, (SELECT coalesce(email, id::TEXT) FROM auth.users WHERE id = _user_id), _week::TEXT);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_review_project(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_project(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) TO authenticated;

-- What api/review-email.ts needs to write the email. It calls this with the super admin's own sign-in.
CREATE OR REPLACE FUNCTION public.admin_project_review_email(_user_id UUID, _week INTEGER)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  review public.project_reviews;
  address TEXT;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT * INTO review FROM public.project_reviews WHERE user_id = _user_id AND week = _week AND status <> 'waiting';
  SELECT email INTO address FROM auth.users WHERE id = review.user_id;
  IF address IS NULL THEN
    RAISE EXCEPTION 'NOT_REVIEWED';
  END IF;
  IF review.emailed_version = review.version THEN
    RAISE EXCEPTION 'ALREADY_SENT';
  END IF;
  RETURN jsonb_build_object(
    'to', address, 'name', public.academy_learner_name(_user_id), 'week', review.week, 'approved', review.status = 'approved',
    'feedback', review.feedback, 'version', review.version,
    'approved_count', (SELECT count(*) FROM public.project_reviews WHERE user_id = _user_id AND status = 'approved')
  );
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_project_review_email(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_project_review_email(UUID, INTEGER) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_project_review_emailed(_user_id UUID, _week INTEGER, _version INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.academy_require_super_admin();
  UPDATE public.project_reviews SET emailed_version = _version
  WHERE user_id = _user_id AND week = _week AND version >= _version AND coalesce(emailed_version, 0) < _version;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_project_review_emailed(UUID, INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_project_review_emailed(UUID, INTEGER, INTEGER) TO authenticated;

-- ===== The program certificate =====
-- Printed on certificates issued from now on. Earlier ones keep their own copy of the old line.
UPDATE public.certificate_catalog SET summary = '12 weeks, 36 lessons and 12 projects reviewed by the academy' WHERE id = 'program-12-week';

-- The same as before, except that the program asks for 12 approved projects instead of 12 saved links.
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
  IF item.kind = 'program' AND (SELECT count(*) FROM public.project_reviews WHERE user_id = auth.uid() AND status = 'approved') < 12 THEN
    RAISE EXCEPTION 'NOT_REVIEWED';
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

-- ===== 20261228120000_public_profiles.sql =====
-- Shareable profiles at /u/<slug>. A profile is private until the learner turns sharing on.
CREATE TABLE public.public_profiles (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  slug TEXT NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$' AND char_length(slug) BETWEEN 3 AND 60),
  shared BOOLEAN NOT NULL DEFAULT false,
  -- Weeks of the approved projects the learner chose to show. A project approved later stays off until they add it.
  projects INTEGER[] NOT NULL DEFAULT '{}'
);
ALTER TABLE public.public_profiles ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.public_profiles FROM anon, authenticated;
GRANT SELECT ON public.public_profiles TO authenticated;
GRANT ALL ON public.public_profiles TO service_role;
CREATE POLICY "Learners can view their own sharing settings" ON public.public_profiles
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.save_public_profile(_shared BOOLEAN, _slug TEXT, _projects INTEGER[])
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  chosen INTEGER[] := (SELECT coalesce(array_agg(DISTINCT w ORDER BY w), '{}') FROM unnest(_projects) AS w WHERE w BETWEEN 1 AND 12);
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF _slug IS NULL OR _slug !~ '^[a-z0-9]+(-[a-z0-9]+)*$' OR char_length(_slug) NOT BETWEEN 3 AND 60 THEN
    RAISE EXCEPTION 'INVALID_SLUG';
  END IF;
  IF _shared AND public.academy_learner_name(auth.uid()) = '' THEN
    RAISE EXCEPTION 'NAME_REQUIRED';
  END IF;
  INSERT INTO public.public_profiles (user_id, slug, shared, projects) VALUES (auth.uid(), _slug, coalesce(_shared, false), chosen)
  ON CONFLICT (user_id) DO UPDATE SET slug = EXCLUDED.slug, shared = EXCLUDED.shared, projects = EXCLUDED.projects;
EXCEPTION WHEN unique_violation THEN
  RAISE EXCEPTION 'SLUG_TAKEN';
END; $$;
REVOKE EXECUTE ON FUNCTION public.save_public_profile(BOOLEAN, TEXT, INTEGER[]) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_public_profile(BOOLEAN, TEXT, INTEGER[]) TO authenticated;

-- What anyone with the link sees, or NULL when there is no such profile, it isn't shared or the account is suspended.
-- Never returns the learner's email, account id, project notes or feedback.
CREATE OR REPLACE FUNCTION public.public_profile(_slug TEXT)
RETURNS JSONB LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT jsonb_build_object(
    'name', left(public.academy_learner_name(p.user_id), 80),
    'headline', left(coalesce(btrim(s.value ->> 'headline'), ''), 100),
    'bio', left(coalesce(btrim(s.value ->> 'bio'), ''), 600),
    'linkedin', left(coalesce(btrim(s.value ->> 'linkedin'), ''), 300),
    'is_owner', coalesce(p.user_id = auth.uid(), false),
    'certificates', (
      SELECT coalesce(jsonb_agg(jsonb_build_object('code', c.code, 'kind', c.kind, 'title', c.title, 'issued_at', c.issued_at)
        ORDER BY c.kind = 'program' DESC, c.issued_at DESC), '[]'::jsonb)
      FROM public.certificates AS c WHERE c.user_id = p.user_id AND c.revoked_at IS NULL
    ),
    'projects', (
      SELECT coalesce(jsonb_agg(jsonb_build_object('week', r.week, 'link', r.link) ORDER BY r.week), '[]'::jsonb)
      FROM public.project_reviews AS r WHERE r.user_id = p.user_id AND r.status = 'approved' AND r.week = ANY (p.projects)
    )
  )
  FROM public.public_profiles AS p
  JOIN auth.users AS u ON u.id = p.user_id AND NOT coalesce(u.banned_until > now(), false)
  LEFT JOIN public.user_state AS s ON s.user_id = p.user_id AND s.key = 'cmo-profile'
  WHERE p.slug = lower(btrim(_slug)) AND p.shared
$$;
REVOKE EXECUTE ON FUNCTION public.public_profile(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.public_profile(TEXT) TO anon, authenticated;

-- ===== 20261230090000_first_lesson_steps.sql =====
-- Counts how far visitors get through the four questions and the free first lesson, for Admin > Overview.
-- A visit is a random number from the visitor's browser. Nothing here says who they are.
CREATE TABLE public.trial_steps (
  visit UUID NOT NULL,
  step TEXT NOT NULL CHECK (step IN ('opened', 'goal', 'level', 'topic', 'time', 'lesson', 'finished', 'joined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (visit, step)
);
CREATE INDEX trial_steps_created_at ON public.trial_steps (created_at);
ALTER TABLE public.trial_steps ENABLE ROW LEVEL SECURITY;
-- No policies: the table is only reached through the two functions below.
REVOKE ALL ON public.trial_steps FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.trial_steps TO service_role;

CREATE OR REPLACE FUNCTION public.record_trial_step(_visit UUID, _step TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _visit IS NULL OR _step IS NULL OR _step NOT IN ('opened', 'goal', 'level', 'topic', 'time', 'lesson', 'finished', 'joined') THEN
    RETURN;
  END IF;
  -- Every later step belongs to a visit that was opened. Members who answer the questions are never counted as opened.
  IF _step <> 'opened' AND NOT EXISTS (SELECT 1 FROM trial_steps WHERE visit = _visit AND step = 'opened') THEN
    RETURN;
  END IF;
  -- Anyone can call this, so a flood stops here instead of filling the database.
  IF (SELECT count(*) FROM (SELECT 1 FROM trial_steps WHERE created_at > now() - interval '1 hour' LIMIT 5000) AS recent) >= 5000 THEN
    RETURN;
  END IF;
  INSERT INTO trial_steps (visit, step) VALUES (_visit, _step) ON CONFLICT DO NOTHING;
END; $$;
REVOKE EXECUTE ON FUNCTION public.record_trial_step(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_trial_step(UUID, TEXT) TO anon, authenticated;

-- How many of the visitors who began in the last 30 days reached each step.
CREATE OR REPLACE FUNCTION public.get_trial_funnel()
RETURNS TABLE (step TEXT, people BIGINT) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can see these numbers.' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT t.step, count(*) FROM trial_steps AS t
    WHERE t.visit IN (SELECT o.visit FROM trial_steps AS o WHERE o.step = 'opened' AND o.created_at > now() - interval '30 days')
    GROUP BY t.step;
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_trial_funnel() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_trial_funnel() TO authenticated;

-- ===== 20261230110000_confirm_reminder.sql =====
-- One reminder to people who signed up but never confirmed their email address. api/confirm-reminder.ts sends it.
ALTER TABLE public.learner_emails ADD COLUMN confirm_reminded_at TIMESTAMPTZ;

-- Marks up to _limit people as reminded and returns them. Marking first means that nobody can get it twice.
-- It returns nobody outside 8:00 to 20:00 in Nairobi, so calling api/confirm-reminder at night does nothing.
CREATE OR REPLACE FUNCTION public.claim_confirm_reminders(_limit INTEGER)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result JSONB;
BEGIN
  IF extract(hour FROM now() AT TIME ZONE 'Africa/Nairobi') NOT BETWEEN 8 AND 19 THEN
    RETURN '[]'::jsonb;
  END IF;
  WITH due AS (
    SELECT u.id FROM auth.users AS u
    LEFT JOIN public.learner_emails AS e ON e.user_id = u.id
    WHERE u.email IS NOT NULL
      AND u.email_confirmed_at IS NULL
      -- After a month, a reminder would only surprise them.
      AND u.created_at BETWEEN now() - interval '30 days' AND now() - interval '24 hours'
      -- Someone who asked for a new code in the last hour is busy confirming.
      AND NOT coalesce(u.confirmation_sent_at > now() - interval '1 hour', false)
      AND NOT coalesce(u.banned_until > now(), false)
      AND e.confirm_reminded_at IS NULL
    ORDER BY u.created_at
    LIMIT _limit
  ), claimed AS (
    INSERT INTO public.learner_emails AS e (user_id, confirm_reminded_at) SELECT id, now() FROM due
    ON CONFLICT (user_id) DO UPDATE SET confirm_reminded_at = EXCLUDED.confirm_reminded_at WHERE e.confirm_reminded_at IS NULL
    RETURNING e.user_id
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.user_id, 'to', u.email, 'name', public.academy_learner_name(c.user_id))), '[]'::jsonb) INTO result
  FROM claimed AS c JOIN auth.users AS u ON u.id = c.user_id;
  RETURN result;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_confirm_reminders(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_confirm_reminders(INTEGER) TO service_role;

-- For when the email service refused the emails, so the next day's run tries again.
CREATE OR REPLACE FUNCTION public.release_confirm_reminders(_user_ids UUID[])
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.learner_emails SET confirm_reminded_at = NULL WHERE user_id = ANY (_user_ids)
$$;
REVOKE EXECUTE ON FUNCTION public.release_confirm_reminders(UUID[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_confirm_reminders(UUID[]) TO service_role;

-- ===== 20261230120000_admin_reminded.sql =====
-- Admin > Learners shows who was reminded to confirm their email address. Only 'reminded' is new here.
CREATE OR REPLACE FUNCTION public.admin_list_people()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  week_quiz INTEGER := (SELECT quiz FROM public.certificate_catalog WHERE id = 'program-12-week');
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMINS_ONLY';
  END IF;
  RETURN (
    SELECT coalesce(jsonb_agg(jsonb_build_object(
      'id', u.id,
      'name', coalesce(btrim(p.full_name), ''),
      'email', coalesce(u.email, ''),
      'joined', u.created_at,
      'confirmed', u.email_confirmed_at IS NOT NULL,
      'reminded', (SELECT e.confirm_reminded_at FROM public.learner_emails AS e WHERE e.user_id = u.id),
      'suspended', coalesce(u.banned_until > now(), false),
      'role', CASE
        WHEN EXISTS (SELECT 1 FROM public.user_roles AS r WHERE r.user_id = u.id AND r.role = 'super_admin') THEN 'super_admin'
        WHEN EXISTS (SELECT 1 FROM public.user_roles AS r WHERE r.user_id = u.id AND r.role = 'admin') THEN 'admin'
        ELSE 'student' END,
      'lastActive', (SELECT max(s.updated_at) FROM public.user_state AS s WHERE s.user_id = u.id),
      'progress', (SELECT s.value FROM public.user_state AS s WHERE s.user_id = u.id AND s.key = 'cmo-kc-progress'),
      'quizzes', (SELECT s.value FROM public.user_state AS s WHERE s.user_id = u.id AND s.key = 'cmo-quiz-history'),
      'programWeeks', coalesce((SELECT public.academy_weeks_done(s.value, week_quiz) FROM public.user_state AS s WHERE s.user_id = u.id AND s.key = 'atei-program'), 0)
    ) ORDER BY u.created_at DESC), '[]'::jsonb)
    FROM auth.users AS u
    LEFT JOIN public.profiles AS p ON p.id = u.id
  );
END; $$;

-- ===== 20261230130000_backups.sql =====
-- A copy of everything that would be lost with the database, for the download button in Admin.
-- src/lib/backup.ts turns it into a file that puts it all back.
-- Passwords are left out, even in their scrambled form. Visitor counts are left out too: page_views and trial_steps.
-- A new table that holds people's data has to be added here and in src/lib/backup.ts. A test checks the second.
CREATE OR REPLACE FUNCTION public.academy_backup_data()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result JSONB;
  name TEXT;
  part JSONB;
BEGIN
  SELECT jsonb_build_object('accounts', coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'email', email, 'email_confirmed_at', email_confirmed_at, 'raw_app_meta_data', raw_app_meta_data, 'raw_user_meta_data', raw_user_meta_data,
    'created_at', created_at, 'last_sign_in_at', last_sign_in_at, 'banned_until', banned_until) ORDER BY created_at), '[]'::jsonb))
  INTO result FROM auth.users;
  FOREACH name IN ARRAY ARRAY['profiles', 'user_roles', 'user_state', 'certificate_catalog', 'certificates', 'academy_courses', 'entry_invitations',
    'learner_certifications', 'entry_applications', 'entry_stages', 'project_reviews', 'public_profiles', 'learner_emails', 'admin_activity'] LOOP
    EXECUTE format('SELECT coalesce(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) FROM public.%I AS t', name) INTO part;
    result := result || jsonb_build_object(name, part);
  END LOOP;
  RETURN result;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_backup_data() FROM PUBLIC, anon, authenticated;

-- Every download is in the activity log, which is also how Admin knows when the last one was.
CREATE OR REPLACE FUNCTION public.admin_backup()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.academy_require_super_admin();
  PERFORM public.academy_log('backup', 'learner data');
  RETURN public.academy_backup_data();
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_backup() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_backup() TO authenticated;

-- ===== 20261231100000_delete_my_account.sql =====
-- My profile > Delete my account. api/delete-account.ts emails a code, checks it, then deletes the sign-in record.
-- Everything saved for a learner points at that record, so the database deletes it at the same moment.

-- Codes on their way. Nobody but the server can read them, and even the server keeps only a scrambled copy.
CREATE TABLE public.account_deletion_codes (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- How many codes went out in the 24 hours from day_start.
  sends INTEGER NOT NULL DEFAULT 1,
  day_start TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.account_deletion_codes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_deletion_codes FROM anon, authenticated;
GRANT ALL ON public.account_deletion_codes TO service_role;

-- Saves a new code and says where to send it. At most one a minute and five a day, because sign-up codes share the email limit.
CREATE OR REPLACE FUNCTION public.claim_deletion_code(_user_id UUID, _code_hash TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person RECORD;
  last public.account_deletion_codes%ROWTYPE;
BEGIN
  -- The lock makes two presses of the button wait for each other.
  SELECT u.email, coalesce(btrim(p.full_name), '') AS name INTO person
  FROM auth.users AS u LEFT JOIN public.profiles AS p ON p.id = u.id WHERE u.id = _user_id AND u.email IS NOT NULL FOR UPDATE OF u;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'UNKNOWN_PERSON');
  END IF;
  IF public.has_role(_user_id, 'super_admin') THEN
    RETURN jsonb_build_object('error', 'SUPER_ADMIN');
  END IF;
  SELECT * INTO last FROM public.account_deletion_codes WHERE user_id = _user_id;
  IF last.sent_at > now() - interval '55 seconds' THEN
    RETURN jsonb_build_object('error', 'WAIT');
  END IF;
  IF last.day_start > now() - interval '24 hours' AND last.sends >= 5 THEN
    RETURN jsonb_build_object('error', 'TOO_MANY');
  END IF;
  INSERT INTO public.account_deletion_codes AS c (user_id, code_hash) VALUES (_user_id, _code_hash)
  ON CONFLICT (user_id) DO UPDATE SET
    code_hash = EXCLUDED.code_hash,
    attempts = 0,
    sent_at = now(),
    sends = CASE WHEN c.day_start > now() - interval '24 hours' THEN c.sends + 1 ELSE 1 END,
    day_start = CASE WHEN c.day_start > now() - interval '24 hours' THEN c.day_start ELSE now() END;
  RETURN jsonb_build_object('to', person.email, 'name', person.name);
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_deletion_code(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_deletion_code(UUID, TEXT) TO service_role;

-- A code works for 15 minutes and five tries. NULL means that this one is right.
CREATE OR REPLACE FUNCTION public.check_deletion_code(_user_id UUID, _code_hash TEXT)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  saved TEXT;
BEGIN
  IF public.has_role(_user_id, 'super_admin') THEN
    RETURN 'SUPER_ADMIN';
  END IF;
  UPDATE public.account_deletion_codes SET attempts = attempts + 1
  WHERE user_id = _user_id AND attempts < 5 AND sent_at > now() - interval '15 minutes'
  RETURNING code_hash INTO saved;
  IF saved IS NULL THEN
    RETURN 'CODE_EXPIRED';
  END IF;
  RETURN CASE WHEN saved = _code_hash THEN NULL ELSE 'WRONG_CODE' END;
END; $$;
REVOKE EXECUTE ON FUNCTION public.check_deletion_code(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_deletion_code(UUID, TEXT) TO service_role;

-- The activity log keeps what the team did, but not whom it was about. This also runs when an account is deleted in the
-- Supabase dashboard. It has to run before the delete, while the certificates are still there.
CREATE OR REPLACE FUNCTION public.academy_forget_in_log()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.admin_activity SET subject = 'Deleted account'
  WHERE lower(subject) IN (lower(OLD.email), OLD.id::TEXT);
  UPDATE public.admin_activity AS a SET detail = 'Deleted account'
  FROM public.certificates AS c WHERE c.user_id = OLD.id AND a.subject = c.code;
  RETURN OLD;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_forget_in_log() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_deleted_academy BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.academy_forget_in_log();

-- ===== 20270102150000_new_year_email.sql =====
-- The new year email of 2027, once to each learner. api/new-year-email.ts sends it. Nothing here sends anything by itself.
ALTER TABLE public.learner_emails ADD COLUMN new_year_2027_at TIMESTAMPTZ;

-- Marks up to _limit learners a day as sent and returns them. Marking first means that nobody can get it twice.
-- It leaves out people who turned emails off, never confirmed their address or are suspended, and the academy's own team.
-- It returns nobody outside 8:00 to 20:00 in Nairobi, or after January 15, when a new year email would only look late.
CREATE OR REPLACE FUNCTION public.claim_new_year_emails(_limit INTEGER)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  local_now TIMESTAMP := now() AT TIME ZONE 'Africa/Nairobi';
  result JSONB;
BEGIN
  IF local_now::DATE NOT BETWEEN '2027-01-02' AND '2027-01-15' OR extract(hour FROM local_now) NOT BETWEEN 8 AND 19 THEN
    RETURN '[]'::jsonb;
  END IF;
  -- One call at a time, so two calls together can't go over the day's limit.
  PERFORM pg_advisory_xact_lock(hashtext('claim_new_year_emails'));
  WITH due AS (
    SELECT u.id FROM auth.users AS u
    LEFT JOIN public.learner_emails AS e ON e.user_id = u.id
    WHERE u.email IS NOT NULL
      AND u.email_confirmed_at IS NOT NULL
      AND NOT coalesce(u.banned_until > now(), false)
      AND coalesce(e.weekly_reminder, true)
      AND e.new_year_2027_at IS NULL
      AND NOT EXISTS (SELECT 1 FROM public.user_roles AS r WHERE r.user_id = u.id AND r.role IN ('admin', 'super_admin'))
    ORDER BY u.created_at
    LIMIT greatest(_limit - (SELECT count(*) FROM public.learner_emails WHERE new_year_2027_at > now() - interval '24 hours'), 0)
  ), claimed AS (
    INSERT INTO public.learner_emails AS e (user_id, new_year_2027_at) SELECT id, now() FROM due
    ON CONFLICT (user_id) DO UPDATE SET new_year_2027_at = EXCLUDED.new_year_2027_at WHERE e.weekly_reminder AND e.new_year_2027_at IS NULL
    RETURNING e.user_id, e.stop_token
  )
  SELECT coalesce(jsonb_agg(jsonb_build_object('id', c.user_id, 'to', u.email, 'stop_token', c.stop_token)), '[]'::jsonb) INTO result
  FROM claimed AS c JOIN auth.users AS u ON u.id = c.user_id;
  RETURN result;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_new_year_emails(INTEGER) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_new_year_emails(INTEGER) TO service_role;

-- For when the email service refused the emails, so the next call tries again.
CREATE OR REPLACE FUNCTION public.release_new_year_emails(_user_ids UUID[])
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.learner_emails SET new_year_2027_at = NULL WHERE user_id = ANY (_user_ids)
$$;
REVOKE EXECUTE ON FUNCTION public.release_new_year_emails(UUID[]) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.release_new_year_emails(UUID[]) TO service_role;

-- ===== 20270102210000_leaderboard.sql =====
-- The leaderboard at /app/leaderboard. Nobody is on it until they join it themselves.
CREATE TABLE public.leaderboard_members (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  joined_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.leaderboard_members ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.leaderboard_members FROM anon, authenticated;
GRANT ALL ON public.leaderboard_members TO service_role;

-- "Amina Wanjiru Otieno" is shown as "Amina O.". If someone typed their email address as their name, only the part before the @ is used.
CREATE OR REPLACE FUNCTION public.academy_short_name(_name TEXT)
RETURNS TEXT LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN cardinality(w) > 1 THEN left(w[1], 30) || ' ' || upper(left(w[cardinality(w)], 1)) || '.' ELSE left(coalesce(w[1], ''), 30) END
  FROM regexp_split_to_array(btrim(split_part(coalesce(_name, ''), '@', 1)), '\s+') AS w
$$;
REVOKE EXECUTE ON FUNCTION public.academy_short_name(TEXT) FROM PUBLIC, anon, authenticated;

-- Whether the best score saved for a quiz reaches the pass mark of 80%, as in claim_certificate().
CREATE OR REPLACE FUNCTION public.academy_quiz_passed(_part JSONB, _questions INTEGER)
RETURNS BOOLEAN LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT CASE WHEN jsonb_typeof(_part -> 'quizBest') = 'number' THEN (_part ->> 'quizBest')::NUMERIC >= ceil(_questions * 0.8) ELSE false END
$$;
REVOKE EXECUTE ON FUNCTION public.academy_quiz_passed(JSONB, INTEGER) FROM PUBLIC, anon, authenticated;

-- What one learner has done, and the points for it. The page explains the same points, see src/lib/leaderboard.ts.
CREATE OR REPLACE FUNCTION public.academy_points(_user_id UUID)
RETURNS TABLE (lessons INTEGER, quizzes INTEGER, courses INTEGER, projects INTEGER, points INTEGER)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
#variable_conflict use_column
BEGIN
  -- In plpgsql the plan is kept between calls, which matters because leaderboard() calls this once for each person.
  RETURN QUERY WITH course AS (
    SELECT
      coalesce(part -> 'notesRead' = 'true'::jsonb, false) AS read,
      public.academy_quiz_passed(part, k.quiz) AS passed,
      public.academy_count_done(part -> 'terms', k.terms) = k.terms AND public.academy_count_done(part -> 'cases', k.cases) = k.cases AS practised
    FROM public.user_state AS s
    CROSS JOIN public.certificate_catalog AS k
    CROSS JOIN LATERAL (SELECT s.value -> k.id AS part) AS p
    WHERE s.user_id = _user_id AND s.key = 'cmo-kc-progress' AND k.kind = 'course'
  ), week AS (
    SELECT public.academy_count_done(part -> 'lessons', 3) AS read, public.academy_quiz_passed(part, k.quiz) AS passed
    FROM public.user_state AS s
    JOIN public.certificate_catalog AS k ON k.id = 'program-12-week'
    CROSS JOIN generate_series(1, 12) AS w
    CROSS JOIN LATERAL (SELECT s.value -> w::TEXT AS part) AS p
    WHERE s.user_id = _user_id AND s.key = 'atei-program'
  ), done AS (
    SELECT
      (SELECT count(*) FROM course WHERE read)::INTEGER + (SELECT coalesce(sum(read), 0) FROM week)::INTEGER AS lessons,
      (SELECT count(*) FROM course WHERE passed)::INTEGER + (SELECT count(*) FROM week WHERE passed)::INTEGER AS quizzes,
      (SELECT count(*) FROM course WHERE read AND passed AND practised)::INTEGER AS courses,
      (SELECT count(*) FROM public.project_reviews WHERE user_id = _user_id AND status = 'approved')::INTEGER AS projects
  )
  SELECT d.lessons, d.quizzes, d.courses, d.projects, 10 * d.lessons + 20 * d.quizzes + 50 * d.courses + 100 * d.projects FROM done AS d;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_points(UUID) FROM PUBLIC, anon, authenticated;

-- What a signed-in learner sees: their own points, and the first 50 people who joined, plus themselves when they are further down.
-- Equal points share a place. The academy's team and suspended accounts are never listed.
-- It returns no account ids, email addresses or full names of others.
CREATE OR REPLACE FUNCTION public.leaderboard()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  RETURN (
    WITH listed AS (
      SELECT m.user_id, public.academy_short_name(public.academy_learner_name(m.user_id)) AS name, p.points, p.courses, p.projects
      FROM public.leaderboard_members AS m
      JOIN auth.users AS u ON u.id = m.user_id AND u.email_confirmed_at IS NOT NULL AND NOT coalesce(u.banned_until > now(), false)
      CROSS JOIN LATERAL public.academy_points(m.user_id) AS p
      WHERE NOT EXISTS (SELECT 1 FROM public.user_roles AS r WHERE r.user_id = m.user_id AND r.role IN ('admin', 'super_admin'))
    ), ranked AS (
      SELECT *, rank() OVER (ORDER BY points DESC) AS place, row_number() OVER (ORDER BY points DESC, lower(name), user_id) AS line
      FROM listed WHERE name <> ''
    )
    SELECT jsonb_build_object(
      'joined', EXISTS (SELECT 1 FROM public.leaderboard_members WHERE user_id = auth.uid()),
      'team', EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')),
      'name', public.academy_short_name(public.academy_learner_name(auth.uid())),
      'mine', (SELECT to_jsonb(p) FROM public.academy_points(auth.uid()) AS p),
      'total', (SELECT count(*) FROM ranked),
      'rows', (
        SELECT coalesce(jsonb_agg(jsonb_build_object(
          'place', place, 'name', name, 'points', points, 'courses', courses, 'projects', projects, 'me', user_id = auth.uid()) ORDER BY line), '[]'::jsonb)
        FROM ranked WHERE line <= 50 OR user_id = auth.uid()
      )
    )
  );
END; $$;
REVOKE EXECUTE ON FUNCTION public.leaderboard() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.leaderboard() TO authenticated;

CREATE OR REPLACE FUNCTION public.set_leaderboard(_on BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF _on IS NOT TRUE THEN
    DELETE FROM public.leaderboard_members WHERE user_id = auth.uid();
    RETURN;
  END IF;
  IF EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = auth.uid() AND role IN ('admin', 'super_admin')) THEN
    RAISE EXCEPTION 'TEAM_NOT_RANKED';
  END IF;
  IF public.academy_short_name(public.academy_learner_name(auth.uid())) = '' THEN
    RAISE EXCEPTION 'NAME_REQUIRED';
  END IF;
  INSERT INTO public.leaderboard_members (user_id) VALUES (auth.uid()) ON CONFLICT DO NOTHING;
END; $$;
REVOKE EXECUTE ON FUNCTION public.set_leaderboard(BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.set_leaderboard(BOOLEAN) TO authenticated;

-- The same as before, with leaderboard_members added to the backup.
CREATE OR REPLACE FUNCTION public.academy_backup_data()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result JSONB;
  name TEXT;
  part JSONB;
BEGIN
  SELECT jsonb_build_object('accounts', coalesce(jsonb_agg(jsonb_build_object(
    'id', id, 'email', email, 'email_confirmed_at', email_confirmed_at, 'raw_app_meta_data', raw_app_meta_data, 'raw_user_meta_data', raw_user_meta_data,
    'created_at', created_at, 'last_sign_in_at', last_sign_in_at, 'banned_until', banned_until) ORDER BY created_at), '[]'::jsonb))
  INTO result FROM auth.users;
  FOREACH name IN ARRAY ARRAY['profiles', 'user_roles', 'user_state', 'certificate_catalog', 'certificates', 'academy_courses', 'entry_invitations',
    'learner_certifications', 'entry_applications', 'entry_stages', 'project_reviews', 'public_profiles', 'leaderboard_members', 'learner_emails', 'admin_activity'] LOOP
    EXECUTE format('SELECT coalesce(jsonb_agg(to_jsonb(t)), ''[]''::jsonb) FROM public.%I AS t', name) INTO part;
    result := result || jsonb_build_object(name, part);
  END LOOP;
  RETURN result;
END; $$;

-- ===== 20270102220000_admin_points.sql =====
-- Admin > Points: every student with their points, whether or not they joined the leaderboard. Only admins can call it.
-- Like the leaderboard, it leaves out the academy's team, suspended accounts and people who never confirmed their email address.
CREATE OR REPLACE FUNCTION public.admin_points()
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'ADMINS_ONLY';
  END IF;
  RETURN (
    WITH ranked AS (
      SELECT u.id, coalesce(u.email, '') AS email, public.academy_learner_name(u.id) AS name, p.*, rank() OVER (ORDER BY p.points DESC) AS place,
        EXISTS (SELECT 1 FROM public.leaderboard_members AS m WHERE m.user_id = u.id) AS joined
      FROM auth.users AS u
      CROSS JOIN LATERAL public.academy_points(u.id) AS p
      WHERE u.email_confirmed_at IS NOT NULL AND NOT coalesce(u.banned_until > now(), false) AND NOT public.has_role(u.id, 'admin')
    )
    SELECT coalesce(jsonb_agg(to_jsonb(r) ORDER BY r.place, lower(r.name), r.id), '[]'::jsonb) FROM ranked AS r
  );
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_points() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_points() TO authenticated;

-- ===== Make yourself the super admin (sign up first, edit the email, then run) =====
-- INSERT INTO public.user_roles (user_id, role)
-- SELECT id, 'super_admin' FROM auth.users WHERE email = 'you@example.com' AND email_confirmed_at IS NOT NULL;
