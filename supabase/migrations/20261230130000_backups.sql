-- A weekly copy of everything that would be lost with the database. api/backup.ts emails it to the super admins.
-- src/lib/backup.ts turns it into a file that puts it all back.
CREATE TABLE public.academy_backups (
  -- The Monday of the week, in Nairobi.
  week DATE PRIMARY KEY,
  started_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- Set once the email service has taken the email.
  sent_at TIMESTAMPTZ
);
ALTER TABLE public.academy_backups ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.academy_backups FROM anon, authenticated;
GRANT SELECT ON public.academy_backups TO authenticated;
GRANT ALL ON public.academy_backups TO service_role;
CREATE POLICY "Super admins can view backups" ON public.academy_backups
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'super_admin'));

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

-- Returns this week's backup and who it goes to, or NULL when it was already sent. A run that broke off can be tried
-- again after an hour.
CREATE OR REPLACE FUNCTION public.claim_weekly_backup()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  this_week DATE := date_trunc('week', now() AT TIME ZONE 'Africa/Nairobi')::DATE;
  people JSONB;
BEGIN
  SELECT jsonb_agg(DISTINCT u.email) INTO people FROM public.user_roles AS r JOIN auth.users AS u ON u.id = r.user_id
  WHERE r.role = 'super_admin' AND u.email_confirmed_at IS NOT NULL AND NOT coalesce(u.banned_until > now(), false);
  IF people IS NULL THEN
    RETURN NULL;
  END IF;
  INSERT INTO public.academy_backups AS b (week) VALUES (this_week)
  ON CONFLICT (week) DO UPDATE SET started_at = now() WHERE b.sent_at IS NULL AND b.started_at < now() - interval '1 hour';
  IF NOT FOUND THEN
    RETURN NULL;
  END IF;
  RETURN jsonb_build_object('week', this_week, 'to', people, 'data', public.academy_backup_data());
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_weekly_backup() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_weekly_backup() TO service_role;

CREATE OR REPLACE FUNCTION public.weekly_backup_sent(_week DATE)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.academy_backups SET sent_at = now() WHERE week = _week
$$;
REVOKE EXECUTE ON FUNCTION public.weekly_backup_sent(DATE) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.weekly_backup_sent(DATE) TO service_role;

-- For the download button in Admin.
CREATE OR REPLACE FUNCTION public.admin_backup()
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.academy_require_super_admin();
  PERFORM public.academy_log('backup', 'learner data');
  RETURN public.academy_backup_data();
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_backup() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_backup() TO authenticated;
