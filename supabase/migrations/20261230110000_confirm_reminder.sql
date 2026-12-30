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
