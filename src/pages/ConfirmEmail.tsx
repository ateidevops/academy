import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { CheckCircle2, Loader2, MailWarning } from "lucide-react";
import type { EmailOtpType } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { sendCode } from "@/lib/emailVerification";
import { rememberedReturnPage, rememberReturnPage } from "@/lib/joinLink";
import logo from "@/assets/atei-mark.png";

type State = "checking" | "confirmed" | "failed";

/** Reads an error Supabase put in the link's query string or hash, e.g. an expired or already used link. */
function linkError(): string {
  const params = new URLSearchParams(window.location.search);
  const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
  const code = params.get("error_code") ?? hash.get("error_code");
  const description = params.get("error_description") ?? hash.get("error_description");
  if (!code && !description) return "";
  if (code === "otp_expired") return "This confirmation link has expired or was already used.";
  return description?.replace(/\+/g, " ") ?? "This confirmation link didn't work.";
}

/** Landing page for the link in the sign-up email. Confirms the address, signs the learner in, then opens the dashboard. */
export default function ConfirmEmail() {
  const navigate = useNavigate();
  const [state, setState] = useState<State>("checking");
  const [problem, setProblem] = useState("");
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const started = useRef(false);
  // The course the learner wanted when they joined, if there was one.
  const [wanted] = useState(rememberedReturnPage);
  const opensAt = wanted ?? "/app";

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    const fail = (message: string) => {
      setProblem(message);
      setState("failed");
    };

    const fromLink = linkError();
    if (fromLink) return fail(fromLink);

    const params = new URLSearchParams(window.location.search);
    const tokenHash = params.get("token_hash");
    const type = (params.get("type") ?? "email") as EmailOtpType;
    const code = params.get("code");

    const finish = async () => {
      // Custom email template link: /auth/confirm?token_hash=...&type=email
      if (tokenHash) {
        const { error } = await supabase.auth.verifyOtp({ token_hash: tokenHash, type });
        if (error) return fail(error.message.toLowerCase().includes("expired") ? "This confirmation link has expired or was already used." : error.message);
      } else if (code) {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (error) return fail("Open the confirmation link on the same device and browser you signed up on.");
      }
      // The default link puts the session in the URL hash; the client reads it on load.
      for (let i = 0; i < 10; i++) {
        const { data } = await supabase.auth.getSession();
        if (data.session?.user.email_confirmed_at) {
          rememberReturnPage(null);
          setState("confirmed");
          window.setTimeout(() => navigate(opensAt, { replace: true }), 2500);
          return;
        }
        await new Promise((r) => setTimeout(r, 300));
      }
      fail("We couldn't confirm your email from this link.");
    };
    finish();
  }, [navigate, opensAt]);

  const resend = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setNote("");
    const cleanEmail = email.trim().toLowerCase();
    const message = await sendCode("signup", cleanEmail);
    setBusy(false);
    if (message) return setNote(message);
    navigate("/auth", { state: { verifyEmail: cleanEmail } });
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 py-12">
      <div className="w-full max-w-md">
        <Link to="/" className="mb-10 flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
            <img src={logo} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="font-display text-lg font-extrabold">Atei Devops Academy</span>
        </Link>

        {state === "checking" && (
          <div role="status" className="flex items-center gap-3 text-base font-medium">
            <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Confirming your email…
          </div>
        )}

        {state === "confirmed" && (
          <div role="status">
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pop-mint pop-sm">
              <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-[-0.03em]">Email confirmed</h1>
            <p className="mt-3 text-base leading-7 text-muted-foreground">You're signed in. Opening your {wanted ? "lesson" : "dashboard"} now.</p>
            <button
              type="button"
              onClick={() => navigate(opensAt, { replace: true })}
              className="mt-8 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press"
            >
              {wanted ? "Go to my lesson" : "Go to my dashboard"}
            </button>
          </div>
        )}

        {state === "failed" && (
          <div>
            <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pop-yellow pop-sm">
              <MailWarning className="h-7 w-7" aria-hidden="true" />
            </span>
            <h1 className="mt-6 font-display text-4xl font-extrabold tracking-[-0.03em]">Link didn't work</h1>
            <p className="mt-3 text-base leading-7 text-muted-foreground">
              {problem} Enter your email and we'll send you a code instead. If you already confirmed, just sign in.
            </p>
            <form onSubmit={resend} className="mt-8 space-y-4">
              <label htmlFor="email" className="block text-sm font-semibold">Email</label>
              <input
                id="email"
                type="email"
                required
                autoComplete="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="h-12 w-full rounded-2xl border-2 border-ink bg-card px-4 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-primary/25"
              />
              {note && <p role="status" className="rounded-2xl bg-card px-4 py-3 text-sm font-medium pop-sm">{note}</p>}
              <div className="flex flex-wrap gap-3">
                <button
                  type="submit"
                  disabled={busy}
                  className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press disabled:opacity-60"
                >
                  {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                  Send a code
                </button>
                <Link to="/auth" className="rounded-full bg-card px-5 py-3 text-sm font-semibold pop-sm pop-press">Sign in</Link>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}
