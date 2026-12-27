-- The entry certifications are by invitation: a super admin assigns them to a learner who wants to join Atei Devops.
-- Everyone else can't add to a list or send one in. Admins can always open the pages.
CREATE TABLE public.entry_invitations (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  invited_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.entry_invitations ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.entry_invitations FROM anon, authenticated;
GRANT SELECT ON public.entry_invitations TO authenticated;
GRANT ALL ON public.entry_invitations TO service_role;
CREATE POLICY "Learners can view their own invitation" ON public.entry_invitations
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Admins can view all invitations" ON public.entry_invitations
  FOR SELECT TO authenticated USING (public.has_role(auth.uid(), 'admin'));

-- Checked on every write to a list, whichever function makes it.
CREATE OR REPLACE FUNCTION public.academy_check_entry_invitation()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  -- Only the learner's own writes. A review by a super admin and the SQL editor pass.
  IF NEW.user_id = auth.uid()
    AND NOT EXISTS (SELECT 1 FROM public.entry_invitations WHERE user_id = NEW.user_id)
    AND NOT public.has_role(NEW.user_id, 'admin') THEN
    RAISE EXCEPTION 'NOT_INVITED';
  END IF;
  RETURN NEW;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_check_entry_invitation() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER learner_certifications_invited BEFORE INSERT OR UPDATE ON public.learner_certifications
  FOR EACH ROW EXECUTE FUNCTION public.academy_check_entry_invitation();
CREATE TRIGGER entry_applications_invited BEFORE INSERT OR UPDATE ON public.entry_applications
  FOR EACH ROW EXECUTE FUNCTION public.academy_check_entry_invitation();

-- Taking the invitation back keeps the learner's list, so it returns if they are invited again.
CREATE OR REPLACE FUNCTION public.admin_set_entry_invitation(_user_id UUID, _invited BOOLEAN)
RETURNS VOID LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person_email TEXT;
BEGIN
  PERFORM public.academy_require_super_admin();
  SELECT coalesce(email, id::TEXT) INTO person_email FROM auth.users WHERE id = _user_id;
  IF NOT FOUND OR _invited IS NULL THEN
    RAISE EXCEPTION 'UNKNOWN_PERSON';
  END IF;
  IF _invited THEN
    INSERT INTO public.entry_invitations (user_id) VALUES (_user_id) ON CONFLICT (user_id) DO NOTHING;
  ELSE
    DELETE FROM public.entry_invitations WHERE user_id = _user_id;
  END IF;
  IF FOUND THEN
    PERFORM public.academy_log(CASE WHEN _invited THEN 'entry_invite' ELSE 'entry_uninvite' END, person_email);
  END IF;
END; $$;
REVOKE EXECUTE ON FUNCTION public.admin_set_entry_invitation(UUID, BOOLEAN) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.admin_set_entry_invitation(UUID, BOOLEAN) TO authenticated;
