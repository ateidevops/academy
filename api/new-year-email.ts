// A Vercel function for the new year email of 2027. No schedule calls it: someone has to open it, after APPROVED is set.
// The database hands each learner out once, so calling it again only reaches people who haven't had the email yet.
import { buildNewYearEmail, type NewYearEmail } from "../src/lib/learnerEmails.js";
import { sendEmails, serviceClient } from "./_send.js";

/** Danmike approved the wording on January 2, 2027. While this is false, nothing is claimed or sent. */
export const APPROVED = true;

/** Resend's free plan sends 100 emails a day. The rest are left for sign-up codes. */
const DAILY_LIMIT = 80;

export async function sendNewYearEmails(approved: boolean): Promise<Response> {
  if (!approved) return Response.json({ error: "NOT_APPROVED" }, { status: 403 });
  const supabase = serviceClient();
  if (!supabase || !process.env.RESEND_API_KEY) return Response.json({ error: "EMAIL_NOT_SET_UP" }, { status: 503 });

  const { data, error } = await supabase.rpc("claim_new_year_emails", { _limit: DAILY_LIMIT });
  if (error) {
    console.error("Couldn't read who gets the new year email:", error.message);
    return Response.json({ error: "DATABASE_FAILED" }, { status: 500 });
  }
  const learners = data as NewYearEmail[];
  if (learners.length === 0) return Response.json({ sent: 0 });

  const result = await sendEmails(learners.map((l) => ({ to: l.to, ...buildNewYearEmail(l.stop_token) })), `new-year-${crypto.randomUUID()}`);
  console.log(`New year emails: ${learners.length} ${result}`);
  if (result === "sent") return Response.json({ sent: learners.length });
  // "unknown" may have gone out, so those learners stay marked: better to miss one than to send it twice.
  if (result === "unknown") return Response.json({ error: "MAYBE_SENT", learners: learners.length }, { status: 502 });
  const released = await supabase.rpc("release_new_year_emails", { _user_ids: learners.map((l) => l.id) });
  if (released.error) console.error("These learners won't be tried again:", released.error.message);
  return Response.json({ error: "EMAIL_FAILED" }, { status: 502 });
}

export const POST = () => sendNewYearEmails(APPROVED);
