// A Vercel function. Emails a learner about their current stage of joining Atei Devops.
// It uses the caller's own sign-in for the database, which refuses anyone who isn't a super admin.
import { createClient } from "@supabase/supabase-js";
import { buildStageEmail, type StageEmail } from "../src/lib/stageEmail.js";

const FROM = "Atei Devops Academy <noreply@academy.ateidevops.co.ke>";
const answer = (status: number, error?: string) => Response.json(error ? { error } : { sent: true }, { status });

export async function POST(request: Request): Promise<Response> {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return answer(401, "SIGN_IN_REQUIRED");
  const body = (await request.json().catch(() => null)) as { userId?: unknown } | null;
  const userId = body?.userId;
  if (typeof userId !== "string") return answer(400, "INVALID_REQUEST");

  const { RESEND_API_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = process.env;
  if (!RESEND_API_KEY || !NEXT_PUBLIC_SUPABASE_URL || !NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return answer(503, "EMAIL_NOT_SET_UP");

  const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await supabase.rpc("admin_entry_stage_email", { _user_id: userId });
  if (error?.message === "ALREADY_SENT") return answer(200);
  if (error) {
    console.error("Couldn't read the stage:", error.message);
    return answer(403, error.message);
  }

  const email = data as StageEmail;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${RESEND_API_KEY.trim()}`,
      "Content-Type": "application/json",
      // Resend sends only once for the same key, so a double click or a retry doesn't send twice.
      "Idempotency-Key": `entry-stage-${userId}-${email.version}`,
    },
    body: JSON.stringify({ from: FROM, to: [email.to], ...(email.reply_to && { reply_to: email.reply_to }), ...buildStageEmail(email) }),
  }).catch((e: Error) => e);
  if (response instanceof Error || !response.ok) {
    console.error("Resend refused the email:", response instanceof Error ? response.message : `${response.status} ${await response.text()}`);
    return answer(502, "EMAIL_FAILED");
  }

  const marked = await supabase.rpc("admin_entry_stage_emailed", { _user_id: userId, _version: email.version });
  if (marked.error) console.error("The email was sent but not marked as sent:", marked.error.message);
  return answer(200);
}
