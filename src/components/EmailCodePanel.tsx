import { useEffect, useState } from "react";
import { Loader2, Scissors } from "lucide-react";
import { CODE_MAX_LENGTH, CODE_MIN_LENGTH, RESEND_WAIT_SECONDS, sendCode, verifyCode, type CodePurpose } from "@/lib/emailVerification";

const COPY: Record<CodePurpose, { title: string; submit: string }> = {
  signup: { title: "Check your email for a code", submit: "Open my account" },
  recovery: { title: "Check your email for a code", submit: "Choose a new password" },
};

interface Props {
  purpose: CodePurpose;
  email: string;
  /** True when an email has just gone out, so the learner waits before asking for another. */
  justSent: boolean;
  /** True when they came from our reminder: their old code has expired, so the first step is a new one. */
  startWithSend?: boolean;
  backLabel: string;
  onBack: () => void;
  onVerified?: () => void;
}

/** Step where the learner types the code we emailed them, to confirm a new account or to reset a password. */
export function EmailCodePanel({ purpose, email, justSent, startWithSend = false, backLabel, onBack, onVerified }: Props) {
  const [code, setCode] = useState("");
  const [wait, setWait] = useState(justSent ? RESEND_WAIT_SECONDS : 0);
  const [busy, setBusy] = useState<"" | "verify" | "send">("");
  const [sent, setSent] = useState(!startWithSend);
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const copy = COPY[purpose];

  useEffect(() => {
    if (wait <= 0) return;
    const id = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(id);
  }, [wait]);

  const verify = async (e: React.FormEvent) => {
    e.preventDefault();
    setNote("");
    setError("");
    if (code.length < CODE_MIN_LENGTH) return setError("Enter the whole code from the email.");
    setBusy("verify");
    const message = await verifyCode(purpose, email, code);
    setBusy("");
    if (message) return setError(message);
    onVerified?.();
  };

  const resend = async () => {
    setBusy("send");
    setNote("");
    setError("");
    const message = await sendCode(purpose, email);
    setBusy("");
    if (message) return setError(message);
    setCode("");
    if (sent) setNote("We sent a new code. Only the newest one works.");
    setSent(true);
    setWait(RESEND_WAIT_SECONDS);
  };

  const address = <strong className="break-words text-foreground">{email}</strong>;

  if (!sent) {
    return (
      <div>
        <h1 className="text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em]">One step left</h1>
        <p className="mt-3 text-base leading-7 text-muted-foreground">We'll email a code to {address}. Enter it here and your account opens. You don't need your password.</p>
        {error && <p role="alert" className="mt-4 rounded-2xl border-2 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}
        <button
          type="button"
          onClick={resend}
          disabled={!!busy}
          className="mt-8 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-primary-foreground pop pop-press disabled:opacity-60"
        >
          {busy === "send" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          Email me a code
        </button>
        <p className="mt-6 text-sm leading-6 text-muted-foreground">
          Already confirmed your email?{" "}
          <button type="button" onClick={onBack} className="font-semibold text-primary hover:underline">Sign in</button>
        </p>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-balance font-display text-4xl font-extrabold leading-[1.02] tracking-[-0.03em]">{copy.title}</h1>
      <p className="mt-3 text-base leading-7 text-muted-foreground">
        {purpose === "recovery" ? (
          <>If {address} has an account, we've emailed it a code. Enter it here to choose a new password.</>
        ) : justSent || startWithSend ? (
          <>We emailed a code to {address}. Enter it here to open your account.</>
        ) : (
          <>{address} isn't confirmed yet. Enter the code we emailed you, or send a new one.</>
        )}
      </p>

      <form onSubmit={verify} className="mt-8">
        {/* The same coupon as in the email, so the learner knows what to look for. */}
        <div className="rounded-3xl bg-pop-yellow p-3 text-ink pop">
          <div className="relative rounded-2xl border-[3px] border-dashed border-ink px-4 pb-5 pt-5 sm:px-6">
            <Scissors className="absolute -top-[13px] right-8 h-6 w-6 -scale-x-100 bg-pop-yellow px-0.5" aria-hidden="true" />
            <label htmlFor="email-code" className="block text-center text-sm font-bold">Your code</label>
            <input
              id="email-code"
              inputMode="numeric"
              autoComplete="one-time-code"
              autoFocus
              value={code}
              onChange={(e) => {
                setError("");
                setCode(e.target.value.replace(/\D/g, "").slice(0, CODE_MAX_LENGTH));
              }}
              aria-invalid={!!error}
              aria-describedby="email-code-status"
              className="mt-3 h-16 w-full rounded-2xl border-2 border-ink bg-card px-2 text-center font-display text-3xl font-extrabold tabular-nums tracking-[0.18em] focus:outline-none focus:ring-4 focus:ring-primary/40"
            />
          </div>
        </div>

        <div id="email-code-status" role="status" aria-live="polite">
          {note && <p className="mt-4 rounded-2xl bg-pop-mint/40 px-4 py-3 text-sm font-medium">{note}</p>}
          {error && (
            <p className="mt-4 rounded-2xl border-2 border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>
          )}
        </div>

        <button
          type="submit"
          disabled={!!busy}
          className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-primary py-3.5 text-sm font-semibold text-primary-foreground pop pop-press disabled:opacity-60"
        >
          {busy === "verify" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {copy.submit}
        </button>
      </form>

      <p className="mt-6 text-sm leading-6 text-muted-foreground">
        Nothing there? Check your spam or promotions folder.{" "}
        {purpose === "recovery"
          ? "You can also use the button or link in the email instead of the code."
          : "If your email has a button instead of a code, click the button."}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={resend}
          disabled={!!busy || wait > 0}
          className="flex items-center gap-2 rounded-full bg-card px-5 py-3 text-sm font-semibold pop-sm pop-press disabled:opacity-60"
        >
          {busy === "send" && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}
        </button>
        <button type="button" onClick={onBack} className="rounded-full px-5 py-3 text-sm font-semibold text-primary hover:underline">
          {backLabel}
        </button>
      </div>
    </div>
  );
}
