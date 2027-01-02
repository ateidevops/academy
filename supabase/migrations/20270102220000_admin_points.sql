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
