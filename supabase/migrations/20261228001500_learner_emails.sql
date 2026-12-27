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
