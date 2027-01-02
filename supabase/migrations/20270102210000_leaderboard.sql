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
