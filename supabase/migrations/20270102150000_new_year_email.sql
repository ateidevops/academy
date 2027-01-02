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
