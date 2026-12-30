import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Award, Eye, EyeOff, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { GoogleButton } from "@/components/GoogleButton";
import { EmailCodePanel } from "@/components/EmailCodePanel";
import { Megaphone, Sparkle, Squiggle } from "@/components/Doodles";
import { confirmRedirectUrl, sendCode } from "@/lib/emailVerification";
import { takePending } from "@/lib/googleSignIn";
import { likelyEmail } from "@/lib/emailTypos";
import { LEGAL_VERSION } from "@/lib/legal";
import { rememberReturnPage, returnPage } from "@/lib/joinLink";
import { hasAnswers, readTrial } from "@/lib/trial";
import logo from "@/assets/atei-mark.png";

type Mode = "signin" | "signup" | "forgot";

const COPY: Record<Mode, { title: string; lead: string; submit: string }> = {
  signin: { title: "Welcome back", lead: "Sign in with your email and password to pick up where you left off.", submit: "Sign in" },
  signup: { title: "Create your account", lead: "Use your email and a password. Your progress, portfolio and certificates are saved to it.", submit: "Create account" },
  forgot: { title: "Reset your password", lead: "Enter the email you signed up with and we'll send you a code to choose a new password.", submit: "Send code" },
};

/** Turns Supabase auth errors into instructions the learner can act on. */
function explain(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error ?? "");
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) return "That email and password don't match. Check both, or reset your password.";
  if (lower.includes("already registered") || lower.includes("already been registered")) return "An account with this email already exists. Sign in instead.";
  if (lower.includes("password should be")) return "Use a password with at least 6 characters.";
  if (lower.includes("rate limit") || lower.includes("too many")) return "Too many attempts. Wait a minute, then try again.";
  if (lower.includes("failed to fetch") || lower.includes("network")) return "Can't reach the server. Check your connection and try again.";
  return message || "Sign-in didn't work. Try again.";
}

export default function AuthPage() {
  const [params] = useSearchParams();
  // Set when a visitor tried to open a course or a program week.
  const wanted = returnPage(params.get("next"));
  const opensAt = wanted ?? "/app";
  // What the visitor did before joining. It goes with the sign-up, in case they confirm their email address on another device.
  const [trial] = useState(() => {
    const saved = readTrial();
    return hasAnswers(saved) ? saved : null;
  });
  const [mode, setMode] = useState<Mode>(params.has("join") ? "signup" : "signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  // What we think they meant to type, and the address they said is right after all.
  const [suggestion, setSuggestion] = useState("");
  const [keptEmail, setKeptEmail] = useState("");
  const [sentTo, setSentTo] = useState("");
  // Email waiting for confirmation: set after sign-up, or when sign-in is refused because the email isn't confirmed yet.
  // The confirmation page also sends learners here after emailing them a new code.
  const location = useLocation();
  // The button in our reminder email opens /auth#confirm=<their address>.
  const [reminded] = useState(() => (new URLSearchParams(location.hash.slice(1)).get("confirm") ?? "").trim().toLowerCase());
  const [verifyEmail, setVerifyEmail] = useState<string>(location.state?.verifyEmail ?? reminded);
  const [justSent, setJustSent] = useState(!!location.state?.verifyEmail);
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // A correct reset code signs the learner in, but they still have to choose a new password.
    if (loading || !user || sentTo) return;
    if (user.email_confirmed_at) {
      rememberReturnPage(null);
      navigate(opensAt, { replace: true });
    }
    else setVerifyEmail(user.email ?? "");
  }, [user, loading, sentTo, navigate, opensAt]);

  const googleFailed = !!location.state?.googleFailed;
  useEffect(() => {
    // Still not signed in after going to Google: they pressed Cancel or Back, or Google refused.
    if (!loading && !user && (takePending() || googleFailed)) setError("Google sign-in didn't finish. Try again, or use your email and password.");
  }, [loading, user, googleFailed]);

  const switchMode = (next: Mode) => {
    setMode(next);
    setError("");
    setSuggestion("");
    setSentTo("");
    setVerifyEmail("");
    setJustSent(false);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanEmail = email.trim().toLowerCase();
    setError("");
    if (mode === "signup" && cleanEmail !== keptEmail) {
      const meant = likelyEmail(cleanEmail);
      setSuggestion(meant ?? "");
      if (meant) return;
    }
    setBusy(true);
    try {
      if (mode === "signin") {
        const { error } = await supabase.auth.signInWithPassword({ email: cleanEmail, password });
        if (error?.message.toLowerCase().includes("email not confirmed")) {
          setVerifyEmail(cleanEmail);
          return;
        }
        if (error) throw error;
        navigate(opensAt, { replace: true });
      } else if (mode === "signup") {
        if (password !== confirmPassword) throw new Error("The two passwords don't match.");
        rememberReturnPage(wanted);
        const { data, error } = await supabase.auth.signUp({
          email: cleanEmail,
          password,
          options: { emailRedirectTo: confirmRedirectUrl(), data: { full_name: fullName.trim(), agreed_terms: LEGAL_VERSION, ...(trial && { first_lesson: trial }) } },
        });
        if (error) throw error;
        // Supabase returns a user with no identities when the email is already registered.
        if (data.user && data.user.identities?.length === 0) throw new Error("already registered");
        if (data.session && data.user?.email_confirmed_at) navigate(opensAt, { replace: true });
        else {
          setJustSent(true);
          setVerifyEmail(cleanEmail);
        }
      } else {
        const message = await sendCode("recovery", cleanEmail);
        if (message) throw new Error(message);
        setSentTo(cleanEmail);
      }
    } catch (err) {
      setError(explain(err));
    } finally {
      setBusy(false);
    }
  };

  const copy =
    mode === "signup" && wanted
      ? { ...COPY.signup, title: "Join the academy to study", lead: "Lessons, videos and quizzes are for members. Create a free account and we'll take you to the page you picked. Already a member? Choose Sign in." }
      : mode === "signup" && trial
        ? { ...COPY.signup, title: trial.finishedAt ? "Save your progress" : "Save your plan", lead: `Create a free account to keep your ${trial.finishedAt ? "first lesson" : "answers"} and open every course. Already a member? Choose Sign in.` }
        : COPY[mode];

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[0.9fr_1.1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden border-r-2 border-ink bg-pop-blue p-12 text-white lg:flex lg:flex-col">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
            <img src={logo} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="font-display text-lg font-extrabold">Atei Devops Academy</span>
        </Link>
        <Megaphone className="pointer-events-none absolute right-12 top-28 h-28 w-32 rotate-[-10deg] text-[hsl(var(--pop-yellow))]" />
        <Sparkle className="pointer-events-none absolute right-48 top-24 h-12 w-12 text-white/80" />
        <h2 className="mt-auto max-w-md font-display text-5xl font-extrabold leading-[0.98] tracking-[-0.03em] [font-stretch:85%]">
          Your campaigns, quizzes and certificates are{" "}
          <span className="relative inline-block">
            waiting.
            <Squiggle className="absolute -bottom-3 left-0 h-5 w-full text-pop-pink" />
          </span>
        </h2>
        <div className="mt-10 flex max-w-sm rotate-[-3deg] items-center gap-4 rounded-3xl bg-pop-yellow p-5 text-ink pop-lg">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-card pop-sm">
            <Award className="h-6 w-6" aria-hidden="true" />
          </span>
          <p className="text-sm font-semibold leading-5">Finish a course and pass its quiz to earn a certificate you can share.</p>
        </div>
        <p className="mt-auto pt-12 font-display text-xl font-bold text-[hsl(var(--pop-yellow))]">We did it before.</p>
      </aside>

      {/* Form */}
      <main className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/" className="mb-8 flex items-center gap-3 lg:hidden">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
              <img src={logo} alt="" className="h-8 w-8 object-contain" />
            </span>
            <span className="font-display text-lg font-extrabold">Atei Devops Academy</span>
          </Link>

          {mode !== "forgot" && !verifyEmail && (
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

          {verifyEmail ? (
            <EmailCodePanel
              purpose="signup"
              email={verifyEmail}
              justSent={justSent}
              startWithSend={!justSent && verifyEmail === reminded}
              backLabel={mode === "signup" ? "Use a different email" : "Back to sign in"}
              onBack={async () => {
                if (user) await supabase.auth.signOut();
                switchMode("signin");
              }}
            />
          ) : sentTo ? (
            <EmailCodePanel
              purpose="recovery"
              email={sentTo}
              justSent
              backLabel="Back to sign in"
              onBack={() => switchMode("signin")}
              onVerified={() => navigate("/reset-password", { replace: true })}
            />
          ) : (
          <>
          <h1 className="font-display text-4xl font-extrabold tracking-[-0.03em]">{copy.title}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{copy.lead}</p>

            {mode !== "forgot" && <GoogleButton opensAt={opensAt} onProblem={setError} />}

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
                  onChange={(e) => {
                    setEmail(e.target.value);
                    setSuggestion("");
                  }}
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

              {mode === "signup" && (
                <Field label="Confirm password" htmlFor="confirmPassword">
                  <input
                    id="confirmPassword"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={6}
                    autoComplete="new-password"
                    className={inputClass}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </Field>
              )}

              {mode === "signup" && (
                <p className="text-sm leading-6 text-muted-foreground">
                  We'll email you a code to confirm your address before your account opens. By creating an account, you agree to our{" "}
                  <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">terms of service</a> and confirm that you've read our{" "}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">privacy policy</a>.
                </p>
              )}

              {suggestion && (
                <div role="alert" className="rounded-2xl border-2 border-ink bg-card px-4 py-4">
                  <p className="text-sm font-medium leading-6">
                    Did you mean <strong className="break-words">{suggestion}</strong>? We'll send your code there, so the address has to be right.
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setEmail(suggestion);
                        setSuggestion("");
                      }}
                      className="rounded-full bg-ink px-4 py-2.5 text-sm font-semibold text-background"
                    >
                      Yes, change it
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setKeptEmail(email.trim().toLowerCase());
                        setSuggestion("");
                      }}
                      className="rounded-full border-2 border-ink bg-card px-4 py-2 text-sm font-semibold"
                    >
                      No, mine is right
                    </button>
                  </div>
                </div>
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
