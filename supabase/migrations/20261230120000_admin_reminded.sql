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
