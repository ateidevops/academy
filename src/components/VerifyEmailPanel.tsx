import { useEffect, useState } from "react";
import { Loader2, MailCheck } from "lucide-react";
import { RESEND_WAIT_SECONDS, resendConfirmation } from "@/lib/emailVerification";

/** "Check your inbox" step shown after sign-up, or when someone signs in before confirming their email. */
export function VerifyEmailPanel({ email, justSignedUp, onBack }: { email: string; justSignedUp: boolean; onBack: () => void }) {
  const [wait, setWait] = useState(justSignedUp ? RESEND_WAIT_SECONDS : 0);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (wait <= 0) return;
    const id = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(id);
  }, [wait]);

  const resend = async () => {
    setBusy(true);
    setNote("");
    setError("");
    const message = await resendConfirmation(email);
    setBusy(false);
    if (message) return setError(message);
    setNote(`New link sent to ${email}.`);
    setWait(RESEND_WAIT_SECONDS);
  };

  return (
    <div>
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-pop-mint pop-sm">
        <MailCheck className="h-7 w-7" aria-hidden="true" />
      </span>
      <h1 className="mt-6 font-display text-4xl font-extrabold tracking-[-0.03em]">Confirm your email</h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">
        {justSignedUp ? "Your account is almost ready. " : "Your account isn't confirmed yet. "}
        We sent a confirmation link to <strong className="text-foreground">{email}</strong>. Open it on this device to finish signing up.
      </p>

      <ol className="mt-8 space-y-3 rounded-3xl bg-card p-6 text-sm leading-6 pop">
        <li><strong>1.</strong> Open the email from Atei DevOps Academy.</li>
        <li><strong>2.</strong> Click <strong>Confirm my email</strong>.</li>
        <li><strong>3.</strong> You'll land in your dashboard, signed in.</li>
      </ol>

      <p className="mt-6 text-sm leading-6 text-muted-foreground">Nothing there? Check your spam or promotions folder, then send a new link.</p>

      <div role="status" aria-live="polite">
        {note && <p className="mt-4 rounded-2xl bg-pop-mint/40 px-4 py-3 text-sm font-medium">{note}</p>}
        {error && (
          <p className="mt-4 rounded-2xl border-2 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>
        )}
      </div>

      <div className="mt-6 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={resend}
          disabled={busy || wait > 0}
          className="flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press disabled:opacity-60"
        >
          {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {wait > 0 ? `Resend link in ${wait}s` : "Resend confirmation link"}
        </button>
        <button type="button" onClick={onBack} className="rounded-full bg-card px-5 py-3 text-sm font-semibold pop-sm pop-press">
          {justSignedUp ? "Use a different email" : "Back to sign in"}
        </button>
      </div>
    </div>
  );
}
