// A Vercel function. The site calls it when a learner opens it, and the database makes sure the welcome email is sent once.
import { buildWelcomeEmail } from "../src/lib/learnerEmails.js";
import { sendEmails, serviceClient } from "./_send.js";

const answer = (status: number, body: { done: true } | { error: string }) => Response.json(body, { status });

export async function POST(request: Request): Promise<Response> {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return answer(401, { error: "SIGN_IN_REQUIRED" });
  const supabase = serviceClient();
  if (!supabase || !process.env.RESEND_API_KEY) return answer(503, { error: "EMAIL_NOT_SET_UP" });

  const { data: auth, error: authError } = await supabase.auth.getUser(token);
  if (authError || !auth.user) return answer(401, { error: "SIGN_IN_REQUIRED" });

  const { data, error } = await supabase.rpc("claim_welcome_email", { _user_id: auth.user.id });
  if (error) {
    console.error("Couldn't check the welcome email:", error.message);
    return answer(500, { error: "DATABASE_FAILED" });
  }
  if (!data) return answer(200, { done: true });

  const { to, name } = data as { to: string; name: string };
  const result = await sendEmails([{ to, ...buildWelcomeEmail(name) }], `welcome-${auth.user.id}`);
  if (result !== "refused") return answer(200, { done: true });
  const released = await supabase.rpc("release_welcome_email", { _user_id: auth.user.id });
  if (released.error) console.error("The welcome email won't be tried again:", released.error.message);
  return answer(502, { error: "EMAIL_FAILED" });
}
