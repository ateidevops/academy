import { supabase } from "@/integrations/supabase/client";

/** What an emailed code is for: confirming a new account, or resetting a password. */
export type CodePurpose = "signup" | "recovery";

/** Supabase codes have 6 to 10 digits, depending on the project's Email OTP Length setting. */
export const CODE_MIN_LENGTH = 6;
export const CODE_MAX_LENGTH = 10;

export const RESEND_WAIT_SECONDS = 60;

/**
 * Where the email's link lands, for emails that still carry a link instead of a code.
 * Both addresses must be listed in Supabase's redirect URLs.
 */
export const confirmRedirectUrl = () => `${window.location.origin}/auth/confirm`;
const resetRedirectUrl = () => `${window.location.origin}/reset-password`;

/** Emails a new code. Returns an error message the learner can act on, or "" on success. */
export async function sendCode(purpose: CodePurpose, email: string): Promise<string> {
  const { error } =
    purpose === "signup"
      ? await supabase.auth.resend({ type: "signup", email, options: { emailRedirectTo: confirmRedirectUrl() } })
      : await supabase.auth.resetPasswordForEmail(email, { redirectTo: resetRedirectUrl() });
  if (!error) return "";
  const lower = error.message.toLowerCase();
  if (lower.includes("rate limit") || lower.includes("security purposes") || lower.includes("too many")) {
    return "We just sent one. Wait a minute before asking for another.";
  }
  return error.message;
}

/** Checks the code and signs the learner in. Returns an error message the learner can act on, or "" on success. */
export async function verifyCode(purpose: CodePurpose, email: string, code: string): Promise<string> {
  const { error } = await supabase.auth.verifyOtp({ email, token: code, type: purpose === "signup" ? "email" : "recovery" });
  if (!error) return "";
  const lower = error.message.toLowerCase();
  if (lower.includes("expired") || lower.includes("invalid")) {
    return "That code is wrong or has expired. Check the newest email, or send a new code.";
  }
  if (lower.includes("rate limit") || lower.includes("too many")) return "Too many attempts. Wait a minute, then try again.";
  if (lower.includes("failed to fetch") || lower.includes("network")) return "Can't reach the server. Check your connection and try again.";
  return error.message;
}
