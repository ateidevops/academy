// A Vercel function, run every morning by the schedule in vercel.json. The database picks who is due and hands each
// person out once, so an extra call from anyone sends nothing that wasn't going out anyway.
import { buildConfirmReminder, type ConfirmReminder } from "../src/lib/learnerEmails.js";
import { sendEmails, serviceClient } from "./_send.js";

/** Resend's free plan sends 100 emails a day, and the weekly reminder can take 80. The rest are left for sign-up codes. */
const DAILY_LIMIT = 10;

export async function GET(): Promise<Response> {
  const supabase = serviceClient();
  if (!supabase || !process.env.RESEND_API_KEY) return Response.json({ error: "EMAIL_NOT_SET_UP" }, { status: 503 });

  const { data, error } = await supabase.rpc("claim_confirm_reminders", { _limit: DAILY_LIMIT });
  if (error) {
    console.error("Couldn't read who to remind:", error.message);
    return Response.json({ error: "DATABASE_FAILED" }, { status: 500 });
  }
  const people = data as ConfirmReminder[];
  if (people.length === 0) return Response.json({ done: true });

  const result = await sendEmails(people.map((p) => ({ to: p.to, ...buildConfirmReminder(p.name, p.to) })), `confirm-${crypto.randomUUID()}`);
  console.log(`Confirm reminders: ${people.length} ${result}`);
  if (result !== "refused") return Response.json({ done: true });
  const released = await supabase.rpc("release_confirm_reminders", { _user_ids: people.map((p) => p.id) });
  if (released.error) console.error("These people won't be reminded again:", released.error.message);
  return Response.json({ error: "EMAIL_FAILED" }, { status: 502 });
}
