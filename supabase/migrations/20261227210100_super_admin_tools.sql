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

-- The first super admin is set by hand, because only a super admin can choose others in the app. Run in the SQL editor:
--   INSERT INTO public.user_roles (user_id, role)
--   SELECT id, 'super_admin' FROM auth.users WHERE email = 'you@example.com' AND email_confirmed_at IS NOT NULL;
