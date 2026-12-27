-- What happens after an approval: Approved, Interview, Small test task, Offer, Joined. A super admin moves each person.
-- Someone who isn't taken on gets the stage 'closed'. src/lib/stages.ts has the same stages with their wording.
CREATE TABLE public.entry_stages (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  stage TEXT NOT NULL DEFAULT 'approved' CHECK (stage IN ('approved', 'interview', 'test', 'offer', 'joined', 'closed')),
  offer_type TEXT CHECK (offer_type IN ('staff', 'intern', 'freelance')),
  -- A message to the learner, such as the interview time.
  note TEXT CHECK (char_length(note) <= 1000),
  -- Goes up with every change. A change names the version it started from, and an email the version it was about.
  version INTEGER NOT NULL DEFAULT 1,
  changed_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  emailed_version INTEGER,
  CHECK ((stage IN ('offer', 'joined')) = (offer_type IS NOT NULL))
);
ALTER TABLE public.entry_stages ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_stages FROM anon, authenticated;
GRANT SELECT ON public.entry_stages TO authenticated;
GRANT ALL ON public.entry_stages TO service_role;
CREATE POLICY "Learners can view their own stage" ON public.entry_stages
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all stages" ON public.entry_stages
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- An approval starts the first stage. If it was taken back and given again, a later stage stays as it was.
CREATE OR REPLACE FUNCTION public.academy_start_entry_stage()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.entry_stages AS s (user_id) VALUES (NEW.user_id)
  ON CONFLICT (user_id) DO UPDATE SET version = s.version + 1, changed_at = now() WHERE s.stage = 'approved';
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_start_entry_stage() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER entry_applications_stage AFTER UPDATE ON public.entry_applications
  FOR EACH ROW WHEN (OLD.approved_at IS NULL AND NEW.approved_at IS NOT NULL) EXECUTE FUNCTION public.academy_start_entry_stage();

INSERT INTO public.entry_stages (user_id, changed_at)
SELECT user_id, approved_at FROM public.entry_applications WHERE approved_at IS NOT NULL;

-- Any stage can follow any other, so a mistake can be put right.
CREATE OR REPLACE FUNCTION public.admin_set_entry_stage(_user_id UUID, _version INTEGER, _stage TEXT, _offer_type TEXT DEFAULT NULL, _note TEXT DEFAULT NULL)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  current_version INTEGER;
  clean_note TEXT := nullif(btrim(coalesce(_note, '')), '');
BEGIN
  PERFORM public.academy_require_super_admin();
  IF _user_id = auth.uid() THEN
    RAISE EXCEPTION 'OWN_APPLICATION';
  END IF;
  SELECT version INTO current_version FROM public.entry_stages WHERE user_id = _user_id FOR UPDATE;
  IF NOT FOUND OR NOT EXISTS (SELECT 1 FROM public.entry_applications WHERE user_id = _user_id AND approved_at IS NOT NULL) THEN
    RAISE EXCEPTION 'NOT_APPROVED';
  END IF;
  IF current_version IS DISTINCT FROM _version THEN
    RAISE EXCEPTION 'STAGE_CHANGED';
  END IF;
  IF _stage IS NULL OR _stage NOT IN ('approved', 'interview', 'test', 'offer', 'joined', 'closed') THEN
    RAISE EXCEPTION 'INVALID_STAGE';
  END IF;
  IF _stage IN ('offer', 'joined') AND (_offer_type IS NULL OR _offer_type NOT IN ('staff', 'intern', 'freelance')) THEN
    RAISE EXCEPTION 'INVALID_OFFER';
  END IF;
  IF char_length(clean_note) > 1000 THEN
    RAISE EXCEPTION 'INVALID_NOTE';
  END IF;
  UPDATE public.entry_stages SET
    stage = _stage,
    offer_type = CASE WHEN _stage IN ('offer', 'joined') THEN _offer_type END,
    note = clean_note,
    version = version + 1,
    changed_at = now()
  WHERE user_id = _user_id;
  PERFORM public.academy_log('entry_stage', (SELECT coalesce(email, id::TEXT) FROM auth.users WHERE id = _user_id), _stage);
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_entry_stage(UUID, INTEGER, TEXT, TEXT, TEXT) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_entry_stage(UUID, INTEGER, TEXT, TEXT, TEXT) TO authenticated;

-- What api/stage-email.ts needs to write the email. It calls this with the super admin's own sign-in.
CREATE OR REPLACE FUNCTION public.admin_entry_stage_email(_user_id UUID)
RETURNS JSONB LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path = public AS $$
DECLARE
  result JSONB;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT jsonb_build_object(
    'to', u.email, 'name', a.applicant_name, 'stage', s.stage, 'offer_type', s.offer_type, 'note', s.note, 'version', s.version,
    'reply_to', (SELECT email FROM auth.users WHERE id = auth.uid())
  ) INTO result
  FROM public.entry_stages AS s
  JOIN public.entry_applications AS a ON a.user_id = s.user_id AND a.approved_at IS NOT NULL
  JOIN auth.users AS u ON u.id = s.user_id
  WHERE s.user_id = _user_id AND u.email IS NOT NULL;
  IF result IS NULL THEN
    RAISE EXCEPTION 'NOT_APPROVED';
  END IF;
  IF EXISTS (SELECT 1 FROM public.entry_stages WHERE user_id = _user_id AND emailed_version = version) THEN
    RAISE EXCEPTION 'ALREADY_SENT';
  END IF;
  RETURN result;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_entry_stage_email(UUID) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_entry_stage_email(UUID) TO authenticated;

CREATE OR REPLACE FUNCTION public.admin_entry_stage_emailed(_user_id UUID, _version INTEGER)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  PERFORM public.academy_require_super_admin();
  UPDATE public.entry_stages SET emailed_version = _version WHERE user_id = _user_id AND version >= _version AND coalesce(emailed_version, 0) < _version;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_entry_stage_emailed(UUID, INTEGER) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_entry_stage_emailed(UUID, INTEGER) TO authenticated;
