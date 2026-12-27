-- Entry certifications: learners list the outside certificates they hold, send the list in, and a super admin approves it.
-- Learners can only read these tables. Every change goes through a function below, so nobody can approve themselves.

-- The certifications that count, with the rules from the Atei Devops Certification Curriculum 2026.
-- src/lib/certifications.ts has the same rows with the links and descriptions.
CREATE TABLE public.entry_catalog (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  categories TEXT[] NOT NULL,
  core BOOLEAN NOT NULL
);
ALTER TABLE public.entry_catalog ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_catalog FROM anon, authenticated;
GRANT ALL ON public.entry_catalog TO service_role;

INSERT INTO public.entry_catalog (id, name, categories, core) VALUES
  ('google-ads-search', 'Google Ads Search Certification', '{A1}', true),
  ('google-ads-measurement', 'Google Ads Measurement Certification', '{A1}', false),
  ('microsoft-search', 'Microsoft Advertising Search Certification', '{A1}', false),
  ('semrush-ppc', 'Semrush PPC Fundamentals Certification', '{A1}', false),
  ('hubspot-digital-advertising', 'HubSpot Digital Advertising Certification', '{A1}', false),
  ('meta-ai-marketers', 'Meta Blueprint - AI for Marketers', '{A2}', true),
  ('tiktok-ads', 'TikTok Ads Fundamentals', '{A2}', false),
  ('x-ads', 'X (Twitter) Ads Academy Certification', '{A2}', false),
  ('linkedin-marketing-labs', 'LinkedIn Marketing Labs Certification', '{A2}', false),
  ('pinterest-academy', 'Pinterest Academy Certification', '{A2}', false),
  ('google-ads-display', 'Google Ads Display Certification', '{A3}', false),
  ('google-ads-video', 'Google Ads Video Certification', '{A3}', false),
  ('microsoft-display', 'Microsoft Advertising Native & Display Certification', '{A3}', false),
  ('ttd-programmatic', 'The Trade Desk Edge Academy - Programmatic Principles', '{A3}', false),
  ('ttd-foundations', 'The Trade Desk Edge Academy - Marketing Foundations', '{A3}', false),
  ('google-ads-shopping', 'Google Ads Shopping Ads Certification', '{A4}', false),
  ('microsoft-retail', 'Microsoft Advertising Retail (Shopping) Certification', '{A4}', false),
  ('amazon-ads', 'Amazon Ads Certification', '{A4}', false),
  ('amazon-dsp', 'Amazon DSP Certification', '{A4}', false),
  ('tiktok-shop', 'TikTok Shop Ads Academy', '{A4}', false),
  ('google-analytics-4', 'Google Analytics 4 (GA4) Certification', '{A5}', true),
  ('simplilearn-cro', 'Simplilearn SkillUp - Conversion Rate Optimization (CRO)', '{A5}', false),
  ('google-ads-apps', 'Google Ads Apps Certification', '{A5}', false),
  ('semrush-ai-visibility', 'Semrush AI Visibility Essentials Certification', '{A5,B5}', false),
  ('hubspot-marketing-hub', 'HubSpot Marketing Hub Software Certification', '{A5}', false),
  ('klaviyo-email', 'Klaviyo Email Marketing Certification', '{A6}', false),
  ('klaviyo-sms', 'Klaviyo SMS Marketing Certification', '{A6}', false),
  ('salesforce-marketing-cloud', 'Salesforce Trailhead - Marketing Cloud Basics Badge', '{A6}', false),
  ('constant-contact-email', 'Constant Contact Academy - Email Marketing Course', '{A6}', false),
  ('meta-community', 'Meta Blueprint - Community Management Fundamentals', '{A6}', false),
  ('semrush-seo-fundamentals', 'Semrush SEO Fundamentals Certification', '{B1}', true),
  ('hubspot-seo', 'HubSpot SEO Certification', '{B1}', false),
  ('yoast-seo-beginners', 'Yoast SEO for Beginners', '{B1}', false),
  ('emarketing-seo', 'eMarketing Institute SEO Certified Professional', '{B1}', false),
  ('google-digital-garage', 'Google Digital Garage - Fundamentals of Digital Marketing', '{B1}', false),
  ('semrush-technical-seo', 'Technical SEO Course with Bastian Grimm', '{B2}', true),
  ('semrush-on-page', 'On-Page and Technical SEO Course', '{B2}', false),
  ('semrush-seo-toolkit', 'Semrush SEO Toolkit Certification', '{B2}', false),
  ('yoast-structured-data', 'Yoast Academy - Structured Data for Beginners', '{B2}', false),
  ('wordpress-seo', 'WordPress.com - Intro to SEO', '{B2}', false),
  ('semrush-brian-dean', 'SEO Content Marketing Course with Brian Dean', '{B3}', false),
  ('semrush-content-marketing', 'Semrush Content Marketing Certification', '{B3}', false),
  ('ahrefs-blogging', 'Ahrefs Blogging for Business Course', '{B3}', false),
  ('emarketing-content', 'eMarketing Institute Content Marketing Certified Professional', '{B3}', false),
  ('hubspot-content-marketing', 'HubSpot Content Marketing Certification', '{B3}', true),
  ('ahrefs-seo-beginners', 'Ahrefs SEO Course for Beginners', '{B4}', false),
  ('yoast-plugin', 'Yoast SEO for WordPress Plugin Training', '{B4}', false),
  ('yoast-wordpress', 'Yoast Academy - WordPress for Beginners', '{B4}', false),
  ('yoast-block-editor', 'Yoast Academy - Block Editor Training', '{B4}', false),
  ('se-ranking-basics', 'SE Ranking Academy - SEO Basics', '{B4}', false),
  ('semrush-local-seo', 'Semrush Local SEO Essentials Certification', '{B5}', false),
  ('ibm-digital-marketing', 'IBM SkillsBuild - Digital Marketing Fundamentals', '{B5}', false),
  ('emarketing-dmcp', 'eMarketing Institute Digital Marketing Certified Professional (DMCP)', '{B5}', false),
  ('hubspot-inbound-marketing', 'HubSpot Inbound Marketing Certification', '{B5}', false);

-- A learner's own list. Private to them until they send it in.
CREATE TABLE public.learner_certifications (
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  certification_id TEXT NOT NULL REFERENCES public.entry_catalog(id),
  earned_on DATE NOT NULL,
  proof_url TEXT NOT NULL CHECK (char_length(proof_url) <= 1000 AND proof_url ~* '^https?://[^[:space:]/]+[.][^[:space:]]+$'),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, certification_id)
);
ALTER TABLE public.learner_certifications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.learner_certifications FROM anon, authenticated;
GRANT SELECT ON public.learner_certifications TO authenticated;
GRANT ALL ON public.learner_certifications TO service_role;
CREATE POLICY "Learners can view their own certifications" ON public.learner_certifications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- One application per learner. items is a copy of the list as it was sent, so what gets approved is what was checked.
CREATE TABLE public.entry_applications (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  applicant_name TEXT NOT NULL,
  linkedin_url TEXT NOT NULL,
  items JSONB NOT NULL,
  -- submitted: waiting for a review. pending: sent back, with a note on what is missing.
  status TEXT NOT NULL CHECK (status IN ('submitted', 'approved', 'pending')),
  -- Goes up with every submission. A review names the version it looked at.
  version INTEGER NOT NULL DEFAULT 1,
  note TEXT,
  submitted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  -- Set while the learner is Atei Devops Ready. It stays while an updated list waits for its review.
  approved_at TIMESTAMPTZ
);
ALTER TABLE public.entry_applications ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_applications FROM anon, authenticated;
GRANT SELECT ON public.entry_applications TO authenticated;
GRANT ALL ON public.entry_applications TO service_role;
CREATE POLICY "Learners can view their own application" ON public.entry_applications
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all applications" ON public.entry_applications
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

CREATE OR REPLACE FUNCTION public.save_my_certification(_certification_id TEXT, _earned_on DATE, _proof_url TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  link TEXT := btrim(coalesce(_proof_url, ''));
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM public.entry_catalog WHERE id = _certification_id) THEN
    RAISE EXCEPTION 'UNKNOWN_CERTIFICATION';
  END IF;
  -- The date may already be tomorrow where the learner is.
  IF _earned_on IS NULL OR _earned_on < DATE '2005-01-01' OR _earned_on > (now() AT TIME ZONE 'UTC' + interval '14 hours')::DATE THEN
    RAISE EXCEPTION 'INVALID_DATE';
  END IF;
  IF char_length(link) > 1000 OR link !~* '^https?://[^[:space:]/]+[.][^[:space:]]+$' THEN
    RAISE EXCEPTION 'INVALID_LINK';
  END IF;
  INSERT INTO public.learner_certifications (user_id, certification_id, earned_on, proof_url)
  VALUES (auth.uid(), _certification_id, _earned_on, link)
  ON CONFLICT (user_id, certification_id) DO UPDATE SET earned_on = EXCLUDED.earned_on, proof_url = EXCLUDED.proof_url, updated_at = now();
END; $$;
REVOKE EXECUTE ON FUNCTION public.save_my_certification(TEXT, DATE, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.save_my_certification(TEXT, DATE, TEXT) TO authenticated;

CREATE OR REPLACE FUNCTION public.remove_my_certification(_certification_id TEXT)
RETURNS VOID LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  DELETE FROM public.learner_certifications WHERE user_id = auth.uid() AND certification_id = _certification_id
$$;
REVOKE EXECUTE ON FUNCTION public.remove_my_certification(TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.remove_my_certification(TEXT) TO authenticated;

-- Checks the entry rules, then copies the learner's list into their application.
CREATE OR REPLACE FUNCTION public.submit_entry_application(_name TEXT, _linkedin_url TEXT)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  clean_name TEXT := btrim(regexp_replace(coalesce(_name, ''), '\s+', ' ', 'g'));
  link TEXT := btrim(coalesce(_linkedin_url, ''));
  list JSONB;
BEGIN
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'SIGN_IN_REQUIRED';
  END IF;
  IF char_length(clean_name) NOT BETWEEN 2 AND 80 THEN
    RAISE EXCEPTION 'INVALID_NAME';
  END IF;
  IF char_length(link) > 300 OR link !~* '^https?://([a-z0-9-]+[.])*linkedin[.]com/[^[:space:]]+$' THEN
    RAISE EXCEPTION 'INVALID_LINKEDIN';
  END IF;

  SELECT coalesce(jsonb_agg(jsonb_build_object('certification_id', m.certification_id, 'earned_on', m.earned_on, 'proof_url', m.proof_url) ORDER BY m.certification_id), '[]'::jsonb)
  INTO list FROM public.learner_certifications AS m WHERE m.user_id = auth.uid();

  -- The rules are checked on the copy, because the list itself can change in the meantime.
  IF jsonb_array_length(list) < 15
    OR EXISTS (SELECT 1 FROM public.entry_catalog AS c WHERE c.core AND NOT list @> jsonb_build_array(jsonb_build_object('certification_id', c.id)))
    OR EXISTS (
      SELECT unnest(categories) FROM public.entry_catalog
      EXCEPT
      SELECT unnest(c.categories) FROM public.entry_catalog AS c WHERE list @> jsonb_build_array(jsonb_build_object('certification_id', c.id))
    ) THEN
    RAISE EXCEPTION 'RULES_NOT_MET';
  END IF;

  INSERT INTO public.entry_applications AS a (user_id, applicant_name, linkedin_url, items, status)
  VALUES (auth.uid(), clean_name, link, list, 'submitted')
  ON CONFLICT (user_id) DO UPDATE SET
    applicant_name = EXCLUDED.applicant_name, linkedin_url = EXCLUDED.linkedin_url, items = EXCLUDED.items,
    status = 'submitted', version = a.version + 1, note = NULL, submitted_at = now(), reviewed_at = NULL;
END; $$;
REVOKE EXECUTE ON FUNCTION public.submit_entry_application(TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.submit_entry_application(TEXT, TEXT) TO authenticated;

-- Approves a list, or marks it pending with a note for the learner. An approval can be taken back the same way.
CREATE OR REPLACE FUNCTION public.admin_review_entry(_user_id UUID, _version INTEGER, _approve BOOLEAN, _note TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  entry public.entry_applications;
  clean_note TEXT := btrim(coalesce(_note, ''));
BEGIN
  PERFORM public.academy_require_super_admin();
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'OWN_APPLICATION';
  END IF;
  SELECT * INTO entry FROM public.entry_applications WHERE user_id = _user_id FOR UPDATE;
  IF NOT FOUND THEN
    RAISE EXCEPTION 'UNKNOWN_APPLICATION';
  END IF;
  IF entry.version IS DISTINCT FROM _version THEN
    RAISE EXCEPTION 'APPLICATION_CHANGED';
  END IF;
  IF _approve IS NULL OR char_length(clean_note) > 1000 OR (NOT _approve AND clean_note = '') THEN
    RAISE EXCEPTION 'INVALID_NOTE';
  END IF;
  UPDATE public.entry_applications SET
    status = CASE WHEN _approve THEN 'approved' ELSE 'pending' END,
    note = CASE WHEN NOT _approve THEN clean_note END,
    reviewed_at = now(),
    approved_at = CASE WHEN _approve THEN now() END
  WHERE user_id = _user_id;
  PERFORM public.academy_log(CASE WHEN _approve THEN 'entry_approve' ELSE 'entry_pending' END, coalesce((SELECT email FROM auth.users WHERE id = _user_id), entry.applicant_name));
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_review_entry(UUID, INTEGER, BOOLEAN, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_review_entry(UUID, INTEGER, BOOLEAN, TEXT) TO authenticated;
