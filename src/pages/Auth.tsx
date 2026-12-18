import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Award, Eye, EyeOff, Loader2, MailCheck } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { useAuth } from "@/hooks/useAuth";
import logo from "@/assets/atei-logo.png.asset.json";

type Mode = "signin" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; lead: string; submit: string }> = {
  signin: { title: "Welcome back", lead: "Sign in with your email and password to pick up where you left off.", submit: "Sign in" },
  signup: { title: "Create your account", lead: "Use your email and a password. Your progress, portfolio and certificates are saved to it.", submit: "Create account" },
  forgot: { title: "Reset your password", lead: "Enter the email you signed up with and we'll send you a link to choose a new password.", submit: "Send reset link" },
};

/** Turns Supabase auth errors into instructions the learner can act on. */
function explain(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "That email and password don't match. Check both, or reset your password.";
  if (lower.includes("email not confirmed")) return "Confirm your email first. Open the link we sent you, then sign in.";
  if (lower.includes("already registered") || lower.includes("already been registered")) return "An account with this email already exists. Sign in instead.";
  if (lower.includes("password should be")) return "Use a password with at least 6 characters.";
  if (lower.includes("rate limit") || lower.includes("too many")) return "Too many attempts. Wait a minute, then try again.";
  if (lower.includes("failed to fetch") || lower.includes("network")) return "Can't reach the server. Check your connection and try again.";
  return message || "Sign-in didn't work. Try again.";
}

export default function AuthPage() {
  const [mode, setMode] = useState<Mode>("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [sentTo, setSentTo] = useState("");
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) navigate("/app", { replace: true });
  }, [user, loading, navigate]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setSentTo("");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setError("");
    const cleanEmail = email.trim().toLowerCase();
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error) throw error;
        navigate("/app", { replace: true });
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: `${window.location.origin}/app`, data: { full_name: fullName.trim() } },
        });
        if (error) throw error;
        // Supabase returns a user with no identities when the email is already registered.
        if (data.user && data.user.identities?.length === 0) throw new Error("already registered");
        if (data.session) navigate("/app", { replace: true });
        else setSentTo(cleanEmail);
      } else {
        const { error } = await supabase.auth.resetPasswordForEmail(cleanEmail, {
          redirectTo: `${window.location.origin}/reset-password`,
        });
        if (error) throw error;
        setSentTo(cleanEmail);
      }
    } catch (err) {
      setError(explain(err));
    } finally {
      setBusy(false);
    }
  };

  const google = async () => {
    setBusy(true);
    // On your own Supabase project, Google sign-in goes through Supabase Auth directly.
    if (import.meta.env.VITE_GOOGLE_AUTH === "supabase") {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: "google",
        options: { redirectTo: `${window.location.origin}/app` },
      });
      if (error) {
        toast.error("Google sign-in didn't work. Try again, or use your email and password.");
        setBusy(false);
      }
      return;
    }
    const result = await lovable.auth.signInWithOAuth("google", { redirect_uri: window.location.origin });
    if (result.error) {
      toast.error("Google sign-in didn't work. Try again, or use your email and password.");
      setBusy(false);
      return;
    }
    if (result.redirected) return;
    navigate("/app", { replace: true });
  };

  const copy = COPY[mode];

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden border-r-2 border-ink bg-pop-blue p-12 text-white lg:flex lg:flex-col">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
            <img src={logo.url} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="font-display text-lg font-extrabold">Atei DevOps Academy</span>
        </Link>
        <h2 className="mt-auto max-w-md font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.03em] [font-stretch:85%]">
          Your campaigns, quizzes and certificates are waiting.
        </h2>
        <div className="mt-10 flex max-w-sm rotate-[-3deg] items-center gap-4 rounded-3xl bg-pop-yellow p-5 text-ink pop-lg">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card pop-sm">
            <Award className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold leading-5">Finish a course and pass its quiz to add a certificate to your profile.</p>
        </div>
        <p className="mt-auto pt-12 font-display text-xl font-bold text-[hsl(var(--pop-yellow))]">We did it before.</p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
              <img src={logo.url} alt="" className="h-8 w-8 object-contain" />
            </span>
            <span className="font-display text-lg font-extrabold">Atei DevOps Academy</span>
          </Link>

          {mode !== "forgot" && (
            <div className="mb-8 inline-flex rounded-full bg-card p-1 pop-sm" role="tablist" aria-label="Account">
              {(["signin", "signup"] as const).map((m) => (
                <button
                  key={m}
                  type="button"
                  role="tab"
                  aria-selected={mode === m}
                  onClick={() => switchMode(m)}
                  className={`rounded-full px-5 py-2 text-sm font-semibold transition-colors ${mode === m ? "bg-ink text-background" : "text-muted-foreground hover:text-foreground"}`}
                >
                  {m === "signin" ? "Sign in" : "Create account"}
                </button>
              ))}
            </div>
          )}

          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">{copy.title}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{copy.lead}</p>

          {sentTo ? (
            <div className="mt-8 rounded-3xl bg-pop-mint p-6 pop" role="status">
              <MailCheck className="h-7 w-7" aria-hidden="true" />
              <p className="mt-3 font-display text-xl font-bold">Check your inbox</p>
              <p className="mt-2 text-sm leading-6">
                {mode === "forgot"
                  ? <>We sent a password reset link to <strong>{sentTo}</strong>. Open it on this device to choose a new password.</>
                  : <>We sent a confirmation link to <strong>{sentTo}</strong>. Open it, then come back and sign in.</>}
              </p>
              <button type="button" onClick={() => switchMode("signin")} className="mt-5 rounded-full bg-card px-5 py-2.5 text-sm font-semibold pop-sm pop-press">
                Back to sign in
              </button>
            </div>
          ) : (
            <form onSubmit={submit} className="mt-8 space-y-5">
              {mode === "signup" && (
                <Field label="Full name" htmlFor="fullName">
                  <input id="fullName" autoComplete="name" className={inputClass} value={fullName} onChange={(e) => setFullName(e.target.value)} />
                </Field>
              )}

              <Field label="Email" htmlFor="email">
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  autoFocus
                  placeholder="you@example.com"
                  className={inputClass}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </Field>

              {mode !== "forgot" && (
                <Field
                  label="Password"
                  htmlFor="password"
                  aside={mode === "signin" ? (
                    <button type="button" onClick={() => switchMode("forgot")} className="text-sm font-semibold text-primary hover:underline">
                      Forgot password?
                    </button>
                  ) : <span className="text-xs text-muted-foreground">At least 6 characters</span>}
                >
                  <div className="relative">
                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      required
                      minLength={6}
                      autoComplete={mode === "signin" ? "current-password" : "new-password"}
                      className={`${inputClass} pr-12`}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((s) => !s)}
                      aria-label={showPassword ? "Hide password" : "Show password"}
                      className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary hover:text-foreground"
                    >
                      {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </Field>
              )}

              {error && (
                <p role="alert" className="rounded-2xl border-2 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">
                  {error}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-primary-foreground pop pop-press disabled:opacity-60"
              >
                {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                {copy.submit}
              </button>

              {mode === "forgot" && (
                <button type="button" onClick={() => switchMode("signin")} className="w-full text-sm font-semibold text-primary hover:underline">
                  Back to sign in
                </button>
              )}
            </form>
          )}

          {mode !== "forgot" && !sentTo && (
            <>
              <div className="my-7 flex items-center gap-3 text-xs text-muted-foreground">
                <span className="h-px flex-1 bg-border" /> or <span className="h-px flex-1 bg-border" />
              </div>
              <button
                type="button"
                onClick={google}
                disabled={busy}
                className="flex w-full items-center justify-center gap-3 rounded-full bg-card py-3 text-sm font-semibold pop-sm pop-press disabled:opacity-60"
              >
                <svg viewBox="0 0 24 24" className="h-4 w-4" aria-hidden="true">
                  <path fill="#EA4335" d="M12 10.2v3.9h5.5c-.2 1.4-1.7 4.2-5.5 4.2A6.3 6.3 0 1 1 12 5.7c1.8 0 3 .8 3.7 1.4l2.5-2.4A9.8 9.8 0 0 0 12 2a10 10 0 1 0 0 20c5.8 0 9.6-4.1 9.6-9.8 0-.7-.1-1.2-.2-2H12z" />
                </svg>
                Continue with Google
              </button>
            </>
          )}

          <p className="mt-10 text-center text-sm text-muted-foreground">
            <Link to="/" className="font-medium hover:text-foreground">Back to the academy home page</Link>
          </p>
        </div>
      </main>
    </div>
  );
}

const inputClass =
  "h-12 w-full rounded-2xl border-2 border-ink bg-card px-4 text-base placeholder:text-muted-foreground focus:outline-none focus:ring-4 focus:ring-primary/25";

function Field({ label, htmlFor, aside, children }: { label: string; htmlFor: string; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        <label htmlFor={htmlFor} className="text-sm font-semibold">{label}</label>
        {aside}
      </div>
      {children}
    </div>
  );
}
