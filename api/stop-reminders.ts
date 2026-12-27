// A Vercel function. Turns the weekly reminder off from a link in the email, without signing in.
import { SITE } from "../src/lib/learnerEmails.js";
import { serviceClient } from "./_send.js";

const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i;

/** Opening the link only shows the page with the button, because mail scanners open links too. */
export function GET(request: Request): Response {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  return Response.redirect(`${SITE}/stop-reminders?t=${encodeURIComponent(token)}`, 302);
}

export async function POST(request: Request): Promise<Response> {
  const token = new URL(request.url).searchParams.get("t") ?? "";
  if (!UUID.test(token)) return Response.json({ error: "UNKNOWN_LINK" }, { status: 404 });
  const supabase = serviceClient();
  if (!supabase) return Response.json({ error: "NOT_SET_UP" }, { status: 503 });
  const { data, error } = await supabase.rpc("stop_weekly_reminder", { _token: token });
  if (error) {
    console.error("Couldn't stop the reminders:", error.message);
    return Response.json({ error: "DATABASE_FAILED" }, { status: 500 });
  }
  return data ? Response.json({ stopped: true }) : Response.json({ error: "UNKNOWN_LINK" }, { status: 404 });
}
