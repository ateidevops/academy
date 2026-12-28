// A Vercel function. Emails a learner what the academy decided about one of their projects.
// It uses the caller's own sign-in for the database, which refuses anyone who isn't a super admin.
import { createClient } from "@supabase/supabase-js";
import { buildReviewEmail, type ReviewEmail } from "../src/lib/learnerEmails.js";
import { sendEmails } from "./_send.js";

const answer = (status: number, error?: string) => Response.json(error ? { error } : { sent: true }, { status });

export async function POST(request: Request): Promise<Response> {
  const token = request.headers.get("authorization")?.match(/^Bearer (.+)$/)?.[1];
  if (!token) return answer(401, "SIGN_IN_REQUIRED");
  const body = (await request.json().catch(() => null)) as { userId?: unknown; week?: unknown } | null;
  if (typeof body?.userId !== "string" || !Number.isInteger(body.week)) return answer(400, "INVALID_REQUEST");
  const project = { _user_id: body.userId, _week: body.week as number };

  const { RESEND_API_KEY, NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY } = process.env;
  if (!RESEND_API_KEY || !NEXT_PUBLIC_SUPABASE_URL || !NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) return answer(503, "EMAIL_NOT_SET_UP");

  const supabase = createClient(NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: { headers: { Authorization: `Bearer ${token}` } },
  });
  const { data, error } = await supabase.rpc("admin_project_review_email", project);
  if (error?.message === "ALREADY_SENT") return answer(200);
  if (error) {
    console.error("Couldn't read the review:", error.message);
    return answer(403, error.message);
  }

  const review = data as ReviewEmail;
  // Resend sends only once for the same key, so a double click or a retry doesn't send twice.
  const result = await sendEmails([{ to: review.to, ...buildReviewEmail(review) }], `project-review-${project._user_id}-${project._week}-${review.version}`);
  if (result !== "sent") return answer(502, "EMAIL_FAILED");

  const marked = await supabase.rpc("admin_project_review_emailed", { ...project, _version: review.version });
  if (marked.error) console.error("The email was sent but not marked as sent:", marked.error.message);
  return answer(200);
}
