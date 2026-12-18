import { supabase } from "@/integrations/supabase/client";

/** Where the confirmation link in the sign-up email sends the learner. Must be listed in Supabase's redirect URLs. */
export const confirmRedirectUrl = () => `${window.location.origin}/auth/confirm`;

export const RESEND_WAIT_SECONDS = 60;

/** Sends a fresh confirmation email. Returns an error message the learner can act on, or "" on success. */
export async function resendConfirmation(email: string): Promise<string> {
  const { error } = await supabase.auth.resend({
    type: "signup",
    email,
    options: { emailRedirectTo: confirmRedirectUrl() },
  });
  if (!error) return "";
  const lower = error.message.toLowerCase();
  if (lower.includes("rate limit") || lower.includes("security purposes") || lower.includes("too many")) {
    return "We just sent one. Wait a minute before asking for another.";
  }
  return error.message;
}
