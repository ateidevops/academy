-- Counts how far visitors get through the four questions and the free first lesson, for Admin > Overview.
-- A visit is a random number from the visitor's browser. Nothing here says who they are.
CREATE TABLE public.trial_steps (
  visit UUID NOT NULL,
  step TEXT NOT NULL CHECK (step IN ('opened', 'goal', 'level', 'topic', 'time', 'lesson', 'finished', 'joined')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (visit, step)
);
CREATE INDEX trial_steps_created_at ON public.trial_steps (created_at);
ALTER TABLE public.trial_steps ENABLE ROW LEVEL SECURITY;
-- No policies: the table is only reached through the two functions below.
REVOKE ALL ON public.trial_steps FROM PUBLIC, anon, authenticated;
GRANT ALL ON public.trial_steps TO service_role;

CREATE OR REPLACE FUNCTION public.record_trial_step(_visit UUID, _step TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF _visit IS NULL OR _step IS NULL OR _step NOT IN ('opened', 'goal', 'level', 'topic', 'time', 'lesson', 'finished', 'joined') THEN
    RETURN;
  END IF;
  -- Every later step belongs to a visit that was opened. Members who answer the questions are never counted as opened.
  IF _step <> 'opened' AND NOT EXISTS (SELECT 1 FROM trial_steps WHERE visit = _visit AND step = 'opened') THEN
    RETURN;
  END IF;
  -- Anyone can call this, so a flood stops here instead of filling the database.
  IF (SELECT count(*) FROM (SELECT 1 FROM trial_steps WHERE created_at > now() - interval '1 hour' LIMIT 5000) AS recent) >= 5000 THEN
    RETURN;
  END IF;
  INSERT INTO trial_steps (visit, step) VALUES (_visit, _step) ON CONFLICT DO NOTHING;
END; $$;
REVOKE EXECUTE ON FUNCTION public.record_trial_step(UUID, TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.record_trial_step(UUID, TEXT) TO anon, authenticated;

-- How many of the visitors who began in the last 30 days reached each step.
CREATE OR REPLACE FUNCTION public.get_trial_funnel()
RETURNS TABLE (step TEXT, people BIGINT) LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT public.has_role(auth.uid(), 'admin') THEN
    RAISE EXCEPTION 'Only admins can see these numbers.' USING ERRCODE = '42501';
  END IF;
  RETURN QUERY
    SELECT t.step, count(*) FROM trial_steps AS t
    WHERE t.visit IN (SELECT o.visit FROM trial_steps AS o WHERE o.step = 'opened' AND o.created_at > now() - interval '30 days')
    GROUP BY t.step;
END; $$;
REVOKE EXECUTE ON FUNCTION public.get_trial_funnel() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_trial_funnel() TO authenticated;
