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
