import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import logo from "@/assets/atei-mark.png";

type State = "ask" | "busy" | "stopped" | "unknown" | "failed";

const TEXT: Record<State, { title: string; about: string }> = {
  ask: { title: "Stop weekly reminders?", about: "You'll still get emails about your account, such as sign-in codes." },
  busy: { title: "Stop weekly reminders?", about: "You'll still get emails about your account, such as sign-in codes." },
  stopped: { title: "Reminders are off", about: "We won't send you the weekly reminder any more. You can turn it back on under My profile, in Emails." },
  unknown: { title: "This link doesn't work", about: "Open the link from your latest reminder, or sign in and turn reminders off under My profile, in Emails." },
  failed: { title: "That didn't work", about: "Your reminders are still on. Please try again in a moment." },
};

/** Opened from the weekly reminder. Works without signing in. */
export default function StopReminders() {
  const [params] = useSearchParams();
  const token = params.get("t");
  const [state, setState] = useState<State>(token ? "ask" : "unknown");
  const { title, about } = TEXT[state];

  useEffect(() => {
    document.title = "Weekly reminders | Atei Devops Academy";
  }, []);

  const stop = async () => {
    setState("busy");
    try {
      const response = await fetch(`/api/stop-reminders?t=${encodeURIComponent(token!)}`, { method: "POST" });
      const body = await response.json();
      setState(body.stopped ? "stopped" : response.status === 404 ? "unknown" : "failed");
    } catch {
      setState("failed");
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <main className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
            <img src={logo} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="font-display text-lg font-extrabold">Atei Devops Academy</span>
        </Link>
        <div role="status">
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">{title}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{about}</p>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          {(state === "ask" || state === "busy" || state === "failed") && (
            <button
              type="button"
              onClick={stop}
              disabled={state === "busy"}
              className="flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press disabled:opacity-60"
            >
              {state === "busy" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Stop reminders
            </button>
          )}
          {(state === "stopped" || state === "unknown") && (
            <Link to="/app/profile#emails" className="rounded-full bg-card px-6 py-3.5 text-sm font-semibold pop-sm pop-press">Open my profile</Link>
          )}
        </div>
      </main>
    </div>
  );
}
