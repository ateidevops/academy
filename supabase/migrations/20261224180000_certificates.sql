-- Certificates of completion.
-- Learners cannot write to these tables. claim_certificate() checks their saved progress and issues the certificate,
-- and verify_certificate() lets anyone with a certificate number confirm that it is genuine.

CREATE TABLE public.certificate_catalog (
  id TEXT PRIMARY KEY,
  kind TEXT NOT NULL CHECK (kind IN ('course', 'program')),
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  -- What the learner has to finish. For the program, quiz is the number of questions in each week's quiz.
  terms INTEGER NOT NULL DEFAULT 0,
  cases INTEGER NOT NULL DEFAULT 0,
  quiz INTEGER NOT NULL DEFAULT 0
);
ALTER TABLE public.certificate_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.certificate_catalog FROM anon, authenticated;
GRANT ALL ON public.certificate_catalog TO service_role;

INSERT INTO public.certificate_catalog (id, kind, title, summary, terms, cases, quiz) VALUES
  ('program-12-week', 'program', 'Digital Marketing and Advertising Program', '12 weeks, 36 lessons and 12 practical projects', 0, 0, 5),
  ('fundamentals', 'course', 'Marketing Fundamentals', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('digital-marketing', 'course', 'Digital Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('social-media', 'course', 'Social Media Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('strategy-growth', 'course', 'Strategy & Growth', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('advanced', 'course', 'Advanced Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('brand-product', 'course', 'Brand & Product Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('sales-leadership', 'course', 'Sales & Account Management', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('growth-performance', 'course', 'Growth & Performance Marketing', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('analytics-crm', 'course', 'Analytics & CRM', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('business-dev', 'course', 'Business Development & Leadership', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('certifications', 'course', 'Certifications Roadmap (60-Day Plan)', 'Lesson, 18 flashcards, 3 case studies and a 10-question quiz', 18, 3, 10),
  ('market-research', 'course', 'Market Research', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('social-media-specialist', 'course', 'Social Media Marketing (Pro)', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('creative-strategy', 'course', 'Creative Strategy', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('influencer-marketing', 'course', 'Influencer Marketing', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('experiential-marketing', 'course', 'Experiential Marketing', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('marketing-pm', 'course', 'Marketing Project Management', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('brand-marketing', 'course', 'Brand Marketing', 'Lesson, 12 flashcards, 3 case studies and a 6-question quiz', 12, 3, 6),
  ('client-acquisition', 'course', 'Client Acquisition', 'Lesson, 15 flashcards, 3 case studies and an 8-question quiz', 15, 3, 8);

CREATE TABLE public.certificates (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT NOT NULL UNIQUE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  catalog_id TEXT NOT NULL REFERENCES public.certificate_catalog(id),
  kind TEXT NOT NULL,
  -- Copied when issued, so later changes to a course do not rewrite old certificates.
  title TEXT NOT NULL,
  summary TEXT NOT NULL,
  recipient_name TEXT NOT NULL,
  issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  revoked_at TIMESTAMPTZ,
  UNIQUE (user_id, catalog_id)
);
ALTER TABLE public.certificates ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.certificates FROM anon, authenticated;
GRANT SELECT ON public.certificates TO authenticated;
GRANT ALL ON public.certificates TO service_role;

CREATE POLICY "Learners can view their own certificates" ON public.certificates
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all certificates" ON public.certificates
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- How many different items below _limit appear in a saved list such as [0, 2, 3].
CREATE OR REPLACE FUNCTION public.academy_count_done(_list JSONB, _limit INTEGER)
RETURNS INTEGER LANGUAGE sql IMMUTABLE SET search_path = public AS $$
  SELECT count(DISTINCT e)::INTEGER
  FROM jsonb_array_elements(CASE WHEN jsonb_typeof(_list) = 'array' THEN _list ELSE '[]'::jsonb END) AS e
  WHERE jsonb_typeof(e) = 'number' AND e >= '0'::jsonb AND e < to_jsonb(_limit)
$$;
REVOKE EXECUTE ON FUNCTION public.academy_count_done(JSONB, INTEGER) FROM PUBLIC, anon, authenticated;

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
        AND coalesce(part -> 'project' ->> 'link', '') ~* '^https?://'
        AND part -> 'project' ->> 'submittedAt' IS NOT NULL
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

-- Public lookup. Returns only what is printed on the certificate, never the learner's email or account id.
CREATE OR REPLACE FUNCTION public.verify_certificate(_code TEXT)
RETURNS TABLE (code TEXT, kind TEXT, title TEXT, summary TEXT, recipient_name TEXT, issued_at TIMESTAMPTZ, revoked BOOLEAN, is_owner BOOLEAN)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT c.code, c.kind, c.title, c.summary, c.recipient_name, c.issued_at, c.revoked_at IS NOT NULL, coalesce(c.user_id = auth.uid(), false)
  FROM public.certificates AS c
  WHERE c.code = upper(btrim(_code))
$$;
REVOKE EXECUTE ON FUNCTION public.verify_certificate(TEXT) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.verify_certificate(TEXT) TO anon, authenticated;

-- To withdraw a certificate, run in the SQL editor:
--   UPDATE public.certificates SET revoked_at = now() WHERE code = 'ATEI-XXXX-XXXX-XXXX';
