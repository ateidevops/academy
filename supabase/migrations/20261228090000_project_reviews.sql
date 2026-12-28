-- The projects of the 12-week program, as learners sent them in, and what the academy decided about each one.
-- The program certificate is issued only when all 12 are approved. Learners write through submit_project(), and
-- only a super admin decides, through admin_review_project().
CREATE TABLE public.project_reviews (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  week INTEGER NOT NULL CHECK (week BETWEEN 1 AND 12),
  -- A copy, so that an approval belongs to the link that was looked at.
  link TEXT NOT NULL CHECK (link ~* '^https?://[^\s]+$' AND char_length(link) <= 2000),
  notes TEXT NOT NULL DEFAULT '' CHECK (char_length(notes) <= 2000),
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  status TEXT NOT NULL DEFAULT 'waiting' CHECK (status IN ('waiting', 'changes', 'approved')),
  -- Kept when the learner sends the project again, so the reviewer can see what they asked for.
  feedback TEXT CHECK (char_length(feedback) <= 2000),
  reviewed_at TIMESTAMPTZ,
  -- Goes up with every change. A review names the version it looked at, and an email the version it was about.
  version INTEGER NOT NULL DEFAULT 1,
  emailed_version INTEGER,
  PRIMARY KEY (user_id, week),
  CHECK ((status = 'waiting') = (reviewed_at IS NULL))
);
ALTER TABLE public.project_reviews ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.project_reviews FROM anon, authenticated;
GRANT SELECT ON public.project_reviews TO authenticated;
GRANT ALL ON public.project_reviews TO service_role;
CREATE POLICY "Learners can view their own project reviews" ON public.project_reviews
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all project reviews" ON public.project_reviews
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Projects handed in before reviews existed join the queue. The saved date is the learner's own text, so it isn't used.
INSERT INTO public.project_reviews (user_id, week, link, notes, submitted_at)
SELECT s.user_id, w, btrim(s.value -> w::TEXT -> 'project' ->> 'link'), left(coalesce(s.value -> w::TEXT -> 'project' ->> 'notes', ''), 2000), s.updated_at
FROM public.user_state AS s CROSS JOIN generate_series(1, 12) AS w
WHERE s.key = 'atei-program'
  AND s.value -> w::TEXT -> 'project' ->> 'submittedAt' IS NOT NULL
  AND btrim(s.value -> w::TEXT -> 'project' ->> 'link') ~* '^https?://[^\s]+$'
  AND char_length(btrim(s.value -> w::TEXT -> 'project' ->> 'link')) <= 2000;

CREATE OR REPLACE FUNCTION public.submit_project(_week INTEGER, _link TEXT, _notes TEXT DEFAULT '')
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  clean_link TEXT := btrim(coalesce(_link, ''));
  clean_notes TEXT := btrim(coalesce(_notes, ''));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF _week IS NULL OR _week NOT BETWEEN 1 AND 12 THEN
    RAISE EXCEPTION 'UNKNOWN_WEEK';
  END IF;
  IF clean_link !~* '^https?://[^\s]+$' OR char_length(clean_link) > 2000 THEN
    RAISE EXCEPTION 'INVALID_LINK';
  END IF;
  IF char_length(clean_notes) > 2000 THEN
    RAISE EXCEPTION 'INVALID_NOTES';
  END IF;
  INSERT INTO public.project_reviews AS r (user_id, week, link, notes) VALUES (auth.uid(), _week, clean_link, clean_notes)
  ON CONFLICT (user_id, week) DO UPDATE SET
    link = EXCLUDED.link,
    notes = EXCLUDED.notes,
    -- Editing a project that is still waiting keeps its place in the queue.
    submitted_at = CASE WHEN r.status = 'waiting' THEN r.submitted_at ELSE now() END,
    status = 'waiting',
    reviewed_at = NULL,
    version = r.version + 1
  -- An approved project stays approved until its link changes.
  WHERE NOT (r.status = 'approved' AND r.link = EXCLUDED.link);
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_project(INTEGER, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_project(INTEGER, TEXT, TEXT) TO authenticated;

-- A decision can be changed later. That doesn't withdraw a certificate that was already issued.
CREATE OR REPLACE FUNCTION public.admin_review_project(_user_id UUID, _week INTEGER, _version INTEGER, _approve BOOLEAN, _feedback TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  current_version INTEGER;
  clean_feedback TEXT := nullif(btrim(coalesce(_feedback, '')), '');
BEGIN
  PERFORM public.academy_require_super_admin();
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'OWN_PROJECT';
  END IF;
  SELECT version INTO current_version FROM public.project_reviews WHERE user_id = _user_id AND week = _week FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_PROJECT';
  END IF;
  IF current_version IS DISTINCT FROM _version THEN
    RAISE EXCEPTION 'PROJECT_CHANGED';
  END IF;
  IF _approve IS NULL OR char_length(clean_feedback) > 2000 OR (NOT _approve AND clean_feedback IS NULL) THEN
    RAISE EXCEPTION 'INVALID_FEEDBACK';
  END IF;
  UPDATE public.project_reviews SET
    status = CASE WHEN _approve THEN 'approved' ELSE 'changes' END,
    feedback = clean_feedback,
    reviewed_at = now(),
    version = version + 1
  WHERE user_id = _user_id AND week = _week;
  PERFORM public.academy_log(CASE WHEN _approve THEN 'project_approve' ELSE 'project_changes' END, (SELECT coalesce(email, id::TEXT) FROM auth.users WHERE id = _user_id), _week::TEXT);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_review_project(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_project(UUID, INTEGER, INTEGER, BOOLEAN, TEXT) TO authenticated;

-- What api/review-email.ts needs to write the email. It calls this with the super admin's own sign-in.
CREATE OR REPLACE FUNCTION public.admin_project_review_email(_user_id UUID, _week INTEGER)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  review public.project_reviews;
  address TEXT;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT * INTO review FROM public.project_reviews WHERE user_id = _user_id AND week = _week AND status <> 'waiting';
  SELECT email INTO address FROM auth.users WHERE id = review.user_id;
  IF address IS NULL THEN
    RAISE EXCEPTION 'NOT_REVIEWED';
  END IF;
  IF review.emailed_version = review.version THEN
    RAISE EXCEPTION 'ALREADY_SENT';
  END IF;
  RETURN jsonb_build_object(
    'to', address, 'name', public.academy_learner_name(_user_id), 'week', review.week, 'approved', review.status = 'approved',
    'feedback', review.feedback, 'version', review.version,
    'approved_count', (SELECT count(*) FROM public.project_reviews WHERE user_id = _user_id AND status = 'approved')
  );
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_project_review_email(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_project_review_email(UUID, INTEGER) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_project_review_emailed(_user_id UUID, _week INTEGER, _version INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.academy_require_super_admin();
  UPDATE public.project_reviews SET emailed_version = _version
  WHERE user_id = _user_id AND week = _week AND version >= _version AND coalesce(emailed_version, 0) < _version;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_project_review_emailed(UUID, INTEGER, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_project_review_emailed(UUID, INTEGER, INTEGER) TO authenticated;

-- ===== The program certificate =====
-- Printed on certificates issued from now on. Earlier ones keep their own copy of the old line.
UPDATE public.certificate_catalog SET summary = '12 weeks, 36 lessons and 12 projects reviewed by the academy' WHERE id = 'program-12-week';

-- The same as before, except that the program asks for 12 approved projects instead of 12 saved links.
CREATE OR REPLACE FUNCTION public.claim_certificate(_catalog_id TEXT, _name TEXT)
RETURNS public.certificates
LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  item public.certificate_catalog;
  cert public.certificates;
  saved JSONB;
  part JSONB;
  clean_name TEXT := btrim(regexp_replace(coalesce(_name, ''), '\s+', ' ', 'g'));
  finished BOOLEAN := true;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;

  SELECT * INTO item FROM public.certificate_catalog WHERE id = _catalog_id;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_COURSE';
  END IF;

  SELECT * INTO cert FROM public.certificates WHERE user_id = auth.uid() AND catalog_id = item.id;
  IF FOUND THEN
    RETURN cert;
  END IF;

  IF char_length(clean_name) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'INVALID_NAME';
  END IF;

  SELECT value INTO saved FROM public.user_state
  WHERE user_id = auth.uid() AND key = CASE item.kind WHEN 'program' THEN 'atei-program' ELSE 'cmo-kc-progress' END;

  IF item.kind = 'program' THEN
    FOR week IN 1..12 LOOP
      part := saved -> week::TEXT;
      finished := finished
        AND public.academy_count_done(part -> 'lessons', 3) = 3
        AND coalesce(jsonb_typeof(part -> 'quizBest') = 'number', false)
        AND coalesce((part ->> 'quizBest')::NUMERIC, 0) >= ceil(item.quiz * 0.8);
    END LOOP;
  ELSE
    part := saved -> item.id;
    finished := coalesce(part -> 'notesRead' = 'true'::jsonb, false)
      AND public.academy_count_done(part -> 'terms', item.terms) = item.terms
      AND public.academy_count_done(part -> 'cases', item.cases) = item.cases
      AND coalesce(jsonb_typeof(part -> 'quizBest') = 'number', false)
      AND coalesce((part ->> 'quizBest')::NUMERIC, 0) >= ceil(item.quiz * 0.8);
  END IF;

  IF finished IS NOT TRUE THEN
    RAISE EXCEPTION 'NOT_FINISHED';
  END IF;
  IF item.kind = 'program' AND (SELECT count(*) FROM public.project_reviews WHERE user_id = auth.uid() AND status = 'approved') < 12 THEN
    RAISE EXCEPTION 'NOT_REVIEWED';
  END IF;

  INSERT INTO public.certificates (code, user_id, catalog_id, kind, title, summary, recipient_name)
  VALUES (
    (SELECT 'ATEI-' || substr(h, 1, 4) || '-' || substr(h, 5, 4) || '-' || substr(h, 9, 4)
     FROM (SELECT upper(replace(gen_random_uuid()::TEXT, '-', '')) AS h) AS random_hex),
    auth.uid(), item.id, item.kind, item.title, item.summary, clean_name
  )
  ON CONFLICT (user_id, catalog_id) DO NOTHING;

  SELECT * INTO cert FROM public.certificates WHERE user_id = auth.uid() AND catalog_id = item.id;
  RETURN cert;
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_certificate(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.claim_certificate(TEXT, TEXT) TO authenticated;
