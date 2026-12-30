import type { Person } from "@/lib/admin";

const HOUR = 36e5;
const DAY = 24 * HOUR;
/** The daily run starts between 10:00 and 11:00 in Nairobi, see vercel.json. */
const RUN_FROM = 7 * HOUR;

const shortDay = (time: number) => new Date(time).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Africa/Nairobi" });
const dayInNairobi = (time: number) => Math.floor((time + 3 * HOUR) / DAY);

/** What Admin shows beside "Email not confirmed". Follows claim_confirm_reminders() in the database. */
export function reminderStatus(p: Pick<Person, "confirmed" | "suspended" | "joined" | "reminded">, now = Date.now()): string | null {
  if (p.confirmed) return null;
  if (p.reminded) return `Reminded ${shortDay(Date.parse(p.reminded))}`;
  if (p.suspended) return null;
  const joined = Date.parse(p.joined);
  let run = Math.floor((joined + DAY) / DAY) * DAY + RUN_FROM;
  while (run < joined + DAY || run + HOUR <= now) run += DAY;
  if (run - joined > 30 * DAY) return null;
  const days = dayInNairobi(run) - dayInNairobi(now);
  return `Reminder due ${days === 0 ? "today" : days === 1 ? "tomorrow" : shortDay(run)}`;
}
