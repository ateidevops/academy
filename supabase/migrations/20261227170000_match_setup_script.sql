-- Brings a database built from these migrations in line with supabase/setup.sql. Safe to run on either.

-- Only signed-in users can check roles.
REVOKE EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(UUID, public.app_role) TO authenticated;

-- Only admins can read page views.
DROP POLICY IF EXISTS "Signed-in users can view page views" ON public.page_views;
DROP POLICY IF EXISTS "Admins can view page views" ON public.page_views;
CREATE POLICY "Admins can view page views" ON public.page_views
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.get_conversion_stats()
RETURNS TABLE (
  total_views BIGINT, views_30d BIGINT, views_7d BIGINT,
  total_signups BIGINT, signups_30d BIGINT, signups_7d BIGINT
)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Admins only';
  END IF;
  RETURN QUERY SELECT
    (SELECT count(*) FROM public.page_views),
    (SELECT count(*) FROM public.page_views WHERE created_at > now() - interval '30 days'),
    (SELECT count(*) FROM public.page_views WHERE created_at > now() - interval '7 days'),
    (SELECT count(*) FROM public.profiles),
    (SELECT count(*) FROM public.profiles WHERE created_at > now() - interval '30 days'),
    (SELECT count(*) FROM public.profiles WHERE created_at > now() - interval '7 days');
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_conversion_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_conversion_stats() TO authenticated;

