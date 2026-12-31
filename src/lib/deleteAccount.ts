import { supabase } from "@/integrations/supabase/client";

const MESSAGES: Record<string, string> = {
  SIGN_IN_REQUIRED: "You've been signed out. Sign in again, then come back here.",
  SUPER_ADMIN: "Super admins can't delete their own account. Another super admin has to take you off the team first.",
  WAIT: "We just sent a code. Wait a minute before you ask for another.",
  TOO_MANY: "You've asked for too many codes today. Try again tomorrow, or write to us.",
  WRONG_CODE: "That code is wrong. Check the newest email.",
  CODE_EXPIRED: "That code no longer works. Send a new one.",
  EMAIL_FAILED: "We couldn't send the email. Try again in a moment.",
};

/** Without a code it asks for one by email. With the code it deletes the account. Returns what went wrong, or "" when it worked. */
export async function deleteAccount(code?: string): Promise<string> {
  try {
    const { data } = await supabase.auth.getSession();
    if (!data.session) return MESSAGES.SIGN_IN_REQUIRED;
    const response = await fetch("/api/delete-account", {
      method: "POST",
      headers: { Authorization: `Bearer ${data.session.access_token}`, "Content-Type": "application/json" },
      body: JSON.stringify({ code }),
    });
    const body = await response.json();
    if (code === undefined ? body.sent : body.deleted) return "";
    return MESSAGES[body.error] ?? "That didn't work, and your account is still here. Try again in a moment.";
  } catch {
    return "Can't reach the server. Check your connection and try again.";
  }
}
