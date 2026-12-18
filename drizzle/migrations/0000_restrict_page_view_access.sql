DROP POLICY IF EXISTS "Anyone can record a page view" ON public.page_views;
DROP POLICY IF EXISTS "Signed-in users can view page views" ON public.page_views;
REVOKE SELECT ON public.page_views FROM authenticated;
CREATE POLICY "Anyone can record homepage visits" ON public.page_views FOR INSERT TO anon, authenticated WITH CHECK (path = '/');
CREATE OR REPLACE FUNCTION public.get_conversion_stats()
RETURNS TABLE (
  total_views bigint,
  views_30d bigint,
  views_7d bigint,
  total_signups bigint,
  signups_30d bigint,
  signups_7d bigint
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT
    (SELECT count(*) FROM public.page_views),
    (SELECT count(*) FROM public.page_views WHERE created_at >= now() - interval '30 days'),
    (SELECT count(*) FROM public.page_views WHERE created_at >= now() - interval '7 days'),
    (SELECT count(*) FROM public.profiles),
    (SELECT count(*) FROM public.profiles WHERE created_at >= now() - interval '30 days'),
    (SELECT count(*) FROM public.profiles WHERE created_at >= now() - interval '7 days');
$$;
REVOKE ALL ON FUNCTION public.get_conversion_stats() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_conversion_stats() TO authenticated;