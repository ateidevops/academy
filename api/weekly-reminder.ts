// A Vercel function, run by the schedule in vercel.json. The database picks who is due, only on the right days and at
// most once a week each, so an extra call from anyone sends nothing that wasn't going out anyway.
import { buildWeeklyReminder, type WeeklyReminder } from "../src/lib/learnerEmails.js";
import { sendEmails, serviceClient } from "./_send.js";

/** Resend's free plan sends 100 emails a day. The rest are left for sign-up codes. */
const DAILY_LIMIT = 80;

export async function GET(): Promise<Response> {
  const supabase = serviceClient();
  if (!supabase || !process.env.RESEND_API_KEY) return Response.json({ error: "EMAIL_NOT_SET_UP" }, { status: 503 });

  const { data, error } = await supabase.rpc("claim_weekly_reminders", { _limit: DAILY_LIMIT });
  if (error) {
    console.error("Couldn't read who to remind:", error.message);
    return Response.json({ error: "DATABASE_FAILED" }, { status: 500 });
  }
  const learners = data as WeeklyReminder[];
  if (learners.length === 0) return Response.json({ done: true });

  const result = await sendEmails(learners.map((l) => ({ to: l.to, ...buildWeeklyReminder(l) })), `weekly-${crypto.randomUUID()}`);
  console.log(`Weekly reminders: ${learners.length} ${result}`);
  if (result !== "refused") return Response.json({ done: true });
  const released = await supabase.rpc("release_weekly_reminders", { _user_ids: learners.map((l) => l.id) });
  if (released.error) console.error("These reminders won't be tried again this week:", released.error.message);
  return Response.json({ error: "EMAIL_FAILED" }, { status: 502 });
}
