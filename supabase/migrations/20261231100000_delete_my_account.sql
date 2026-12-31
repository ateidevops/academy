-- My profile > Delete my account. api/delete-account.ts emails a code, checks it, then deletes the sign-in record.
-- Everything saved for a learner points at that record, so the database deletes it at the same moment.

-- Codes on their way. Nobody but the server can read them, and even the server keeps only a scrambled copy.
CREATE TABLE public.account_deletion_codes (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  code_hash TEXT NOT NULL,
  attempts INTEGER NOT NULL DEFAULT 0,
  sent_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  -- How many codes went out in the 24 hours from day_start.
  sends INTEGER NOT NULL DEFAULT 1,
  day_start TIMESTAMPTZ NOT NULL DEFAULT now()
);
ALTER TABLE public.account_deletion_codes ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.account_deletion_codes FROM anon, authenticated;
GRANT ALL ON public.account_deletion_codes TO service_role;

-- Saves a new code and says where to send it. At most one a minute and five a day, because sign-up codes share the email limit.
CREATE OR REPLACE FUNCTION public.claim_deletion_code(_user_id UUID, _code_hash TEXT)
RETURNS JSONB LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  person RECORD;
  last public.account_deletion_codes%ROWTYPE;
BEGIN
  -- The lock makes two presses of the button wait for each other.
  SELECT u.email, coalesce(btrim(p.full_name), '') AS name INTO person
  FROM auth.users AS u LEFT JOIN public.profiles AS p ON p.id = u.id WHERE u.id = _user_id AND u.email IS NOT NULL FOR UPDATE OF u;
  IF NOT FOUND THEN
    RETURN jsonb_build_object('error', 'UNKNOWN_PERSON');
  END IF;
  IF public.has_role(_user_id, 'super_admin') THEN
    RETURN jsonb_build_object('error', 'SUPER_ADMIN');
  END IF;
  SELECT * INTO last FROM public.account_deletion_codes WHERE user_id = _user_id;
  IF last.sent_at > now() - interval '55 seconds' THEN
    RETURN jsonb_build_object('error', 'WAIT');
  END IF;
  IF last.day_start > now() - interval '24 hours' AND last.sends >= 5 THEN
    RETURN jsonb_build_object('error', 'TOO_MANY');
  END IF;
  INSERT INTO public.account_deletion_codes AS c (user_id, code_hash) VALUES (_user_id, _code_hash)
  ON CONFLICT (user_id) DO UPDATE SET
    code_hash = EXCLUDED.code_hash,
    attempts = 0,
    sent_at = now(),
    sends = CASE WHEN c.day_start > now() - interval '24 hours' THEN c.sends + 1 ELSE 1 END,
    day_start = CASE WHEN c.day_start > now() - interval '24 hours' THEN c.day_start ELSE now() END;
  RETURN jsonb_build_object('to', person.email, 'name', person.name);
END; $$;
REVOKE EXECUTE ON FUNCTION public.claim_deletion_code(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.claim_deletion_code(UUID, TEXT) TO service_role;

-- A code works for 15 minutes and five tries. NULL means that this one is right.
CREATE OR REPLACE FUNCTION public.check_deletion_code(_user_id UUID, _code_hash TEXT)
RETURNS TEXT LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
  saved TEXT;
BEGIN
  IF public.has_role(_user_id, 'super_admin') THEN
    RETURN 'SUPER_ADMIN';
  END IF;
  UPDATE public.account_deletion_codes SET attempts = attempts + 1
  WHERE user_id = _user_id AND attempts < 5 AND sent_at > now() - interval '15 minutes'
  RETURNING code_hash INTO saved;
  IF saved IS NULL THEN
    RETURN 'CODE_EXPIRED';
  END IF;
  RETURN CASE WHEN saved = _code_hash THEN NULL ELSE 'WRONG_CODE' END;
END; $$;
REVOKE EXECUTE ON FUNCTION public.check_deletion_code(UUID, TEXT) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.check_deletion_code(UUID, TEXT) TO service_role;

-- The activity log keeps what the team did, but not whom it was about. This also runs when an account is deleted in the
-- Supabase dashboard. It has to run before the delete, while the certificates are still there.
CREATE OR REPLACE FUNCTION public.academy_forget_in_log()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  UPDATE public.admin_activity SET subject = 'Deleted account'
  WHERE lower(subject) IN (lower(OLD.email), OLD.id::TEXT);
  UPDATE public.admin_activity AS a SET detail = 'Deleted account'
  FROM public.certificates AS c WHERE c.user_id = OLD.id AND a.subject = c.code;
  RETURN OLD;
END; $$;
REVOKE EXECUTE ON FUNCTION public.academy_forget_in_log() FROM PUBLIC, anon, authenticated;
CREATE TRIGGER on_auth_user_deleted_academy BEFORE DELETE ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.academy_forget_in_log();
