import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Eye, EyeOff, KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import logo from "@/assets/atei-mark.png";

/** The reset email's link carries its token here: /reset-password?token_hash=... */
const readLinkToken = () => new URLSearchParams(window.location.search).get("token_hash") ?? "";

/** Where learners choose a new password, after typing the emailed code or opening the emailed link. */
export default function ResetPassword() {
  const navigate = useNavigate();
  // The link works once, so it is spent only when the learner saves. Mail scanners that open it can't use it up.
  const [linkToken, setLinkToken] = useState(readLinkToken);
  const [ready, setReady] = useState(!!linkToken);
  const [checked, setChecked] = useState(false);
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "PASSWORD_RECOVERY" || session) setReady(true);
    });
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) setReady(true);
      // Give the client a moment to read the link's token from the URL.
      setTimeout(() => setChecked(true), 1500);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (password.length < 6) return setError("Use a password with at least 6 characters.");
    if (password !== confirm) return setError("The two passwords don't match.");
    setBusy(true);
    if (linkToken) {
      const { error } = await supabase.auth.verifyOtp({ token_hash: linkToken, type: "recovery" });
      if (error) {
        setBusy(false);
        const lower = error.message.toLowerCase();
        if (!lower.includes("expired") && !lower.includes("invalid")) return setError(error.message);
        setLinkToken("");
        setReady(false);
        setChecked(true);
        return;
      }
      setLinkToken("");
    }
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) return setError(error.message);
    toast.success("Password updated. You're signed in.");
    navigate("/app", { replace: true });
  };

  const inputClass =
    "h-12 w-full rounded-2xl border-2 border-ink bg-card px-4 text-base focus:outline-none focus:ring-4 focus:ring-primary/25";

  return (
    <div className="flex min-h-screen items-center justify-center bg-board px-4 py-12">
      <div className="w-full max-w-md rounded-3xl bg-card p-8 pop-lg">
        <Link to="/" className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-card pop-sm">
            <img src={logo} alt="" className="h-8 w-8 object-contain" />
          </span>
          <span className="font-display text-lg font-extrabold">Atei Devops Academy</span>
        </Link>

        <span className="mt-8 flex h-12 w-12 items-center justify-center rounded-2xl bg-pop-yellow pop-sm">
          <KeyRound className="h-5 w-5" aria-hidden="true" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-extrabold tracking-[-0.03em]">Choose a new password</h1>

        {!ready && checked ? (
          <div className="mt-4 space-y-5">
            <p className="text-base leading-7 text-muted-foreground">
              This password reset has expired or was already used. Choose Forgot password? on the sign-in page to get a new email.
            </p>
            <Link to="/auth" className="inline-flex rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground pop pop-press">
              Go to sign in
            </Link>
          </div>
        ) : !ready ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your password reset…
          </p>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-5">
            <div>
              <label htmlFor="new-password" className="mb-2 block text-sm font-semibold">New password</label>
              <div className="relative">
                <input id="new-password" type={show ? "text" : "password"} autoComplete="new-password" required minLength={6} className={`${inputClass} pr-12`} value={password} onChange={(e) => setPassword(e.target.value)} />
                <button type="button" onClick={() => setShow((s) => !s)} aria-label={show ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground hover:bg-secondary">
                  {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div>
              <label htmlFor="confirm-password" className="mb-2 block text-sm font-semibold">Type it again</label>
              <input id="confirm-password" type={show ? "text" : "password"} autoComplete="new-password" required className={inputClass} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
            {error && (
              <p role="alert" className="rounded-2xl border-2 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>
            )}
            <button type="submit" disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-primary-foreground pop pop-press disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Save new password
            </button>
          </form>
        )}
      </div>
    </div>
  );
}
