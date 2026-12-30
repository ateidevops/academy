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
