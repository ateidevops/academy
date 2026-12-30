// Shared by the functions in this folder. The underscore keeps Vercel from making it a function of its own.
import { createClient } from "@supabase/supabase-js";

const FROM = "Atei Devops Academy <noreply@academy.ateidevops.co.ke>";

/** The database with full access. The key stays on the server. Null when it isn't set up. */
export function serviceClient() {
  const { NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY } = process.env;
  if (!NEXT_PUBLIC_SUPABASE_URL || !SUPABASE_SECRET_KEY) return null;
  return createClient(NEXT_PUBLIC_SUPABASE_URL, SUPABASE_SECRET_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
}

export type Email = { to: string; subject: string; text: string; html: string; headers?: Record<string, string> };

/** Sends up to 100 emails. "refused" means that none went out. "unknown" means that they may have. */
export async function sendEmails(emails: Email[], idempotencyKey: string): Promise<"sent" | "refused" | "unknown"> {
  try {
    const response = await fetch("https://api.resend.com/emails/batch", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`, "Content-Type": "application/json", "Idempotency-Key": idempotencyKey },
      body: JSON.stringify(emails.map((email) => ({ from: FROM, ...email, to: [email.to] }))),
    });
    if (response.ok) return "sent";
    console.error("Resend refused the emails:", response.status, await response.text());
    return response.status < 500 ? "refused" : "unknown";
  } catch (error) {
    console.error("Couldn't reach Resend:", error);
    return "unknown";
  }
}

/** Sends one email with a file. The batch address above doesn't take files. */
export async function sendWithFile(email: Omit<Email, "to"> & { to: string[] }, file: { filename: string; content: string }): Promise<boolean> {
  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`, "Content-Type": "application/json" },
      body: JSON.stringify({ from: FROM, ...email, attachments: [file] }),
    });
    if (!response.ok) console.error("Resend refused the file:", response.status, await response.text());
    return response.ok;
  } catch (error) {
    console.error("Couldn't reach Resend:", error);
    return false;
  }
}
