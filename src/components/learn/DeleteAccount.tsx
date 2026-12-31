import { useEffect, useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { panel, secondaryButton, textLink } from "@/components/learn/styles";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { forgetAccountData } from "@/lib/accountData";
import { deleteAccount } from "@/lib/deleteAccount";
import { CONTACT_EMAIL } from "@/lib/contact";
import { RESEND_WAIT_SECONDS } from "@/lib/emailVerification";

const WORD = "DELETE";
const dangerButton = "inline-flex min-h-10 items-center justify-center gap-2 rounded-full bg-destructive px-5 py-2 text-sm font-semibold text-destructive-foreground transition-colors hover:bg-destructive/90 disabled:cursor-not-allowed disabled:opacity-50";
const input = "mt-1.5 w-full rounded-lg border border-input bg-card px-3 py-2.5";

/** The last part of My profile. */
export default function DeleteAccount() {
  const { isSuperAdmin, loading } = useRole();
  const [open, setOpen] = useState(false);
  return (
    <section id="delete" className={`mt-4 scroll-mt-20 p-6 sm:p-10 ${panel}`}>
      <h2 className="text-xl font-bold">Delete my account</h2>
      {isSuperAdmin ? (
        <p className="mt-3 max-w-xl text-sm leading-6">You're a super admin, so you can't delete your own account. Another super admin has to take you off the team first.</p>
      ) : (
        <>
          <p className="mt-3 max-w-xl text-sm leading-6">This removes your account and everything saved to it for good.</p>
          <button type="button" disabled={loading} onClick={() => setOpen(true)} className={`mt-5 text-destructive ${secondaryButton}`}>Delete my account</button>
        </>
      )}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-h-[90vh] overflow-y-auto"><Steps onKeep={() => setOpen(false)} /></DialogContent>
      </Dialog>
    </section>
  );
}

function Steps({ onKeep }: { onKeep: () => void }) {
  const { user, signOut } = useAuth();
  const [word, setWord] = useState("");
  const [code, setCode] = useState("");
  const [sent, setSent] = useState(false);
  const [wait, setWait] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const id = useId();

  useEffect(() => {
    if (wait <= 0) return;
    const timer = window.setTimeout(() => setWait((w) => w - 1), 1000);
    return () => window.clearTimeout(timer);
  }, [wait]);

  const send = async () => {
    setBusy(true);
    setError("");
    const problem = await deleteAccount();
    setBusy(false);
    if (problem) return setError(problem);
    setSent(true);
    setCode("");
    setWait(RESEND_WAIT_SECONDS);
  };

  const remove = async () => {
    if (code.length < 6) return setError("Enter all 6 digits from the email.");
    setBusy(true);
    setError("");
    const problem = await deleteAccount(code);
    if (problem) {
      setBusy(false);
      return setError(problem);
    }
    // The server has forgotten this account, so the sign-out can fail there. It still clears this browser.
    await signOut().catch(() => undefined);
    forgetAccountData(user!.id);
    // A full page load, so nothing of the account stays in memory.
    window.location.replace("/account-deleted");
  };

  const problem = error && <p role="alert" className="rounded-lg border border-destructive bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>;
  const keep = <button type="button" onClick={onKeep} disabled={busy} className={secondaryButton}>Keep my account</button>;
  const spinner = busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />;

  if (sent) {
    return (
      <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); void remove(); }}>
        <DialogHeader>
          <DialogTitle>Enter the code to finish</DialogTitle>
          <DialogDescription>We emailed a 6-digit code to <strong className="break-words text-foreground">{user?.email}</strong>. It works for 15 minutes. If it isn't there, check your spam folder.</DialogDescription>
        </DialogHeader>
        <div className="text-sm font-semibold">
          <label htmlFor={`${id}-code`}>Your code</label>
          <input id={`${id}-code`} inputMode="numeric" autoComplete="one-time-code" autoFocus value={code} onChange={(e) => { setError(""); setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); }} className={`${input} text-center text-2xl font-bold tabular-nums tracking-[0.3em]`} />
        </div>
        {problem}
        <p className="text-sm">
          <button type="button" onClick={send} disabled={busy || wait > 0} className={`${textLink} disabled:text-muted-foreground disabled:no-underline`}>{wait > 0 ? `Send a new code in ${wait}s` : "Send a new code"}</button>
        </p>
        <div className="flex flex-wrap justify-end gap-3">{keep}<button type="submit" disabled={busy} className={dangerButton}>{spinner} Delete my account for good</button></div>
      </form>
    );
  }

  return (
    <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); if (word.trim().toUpperCase() === WORD) void send(); }}>
      <DialogHeader>
        <DialogTitle>Delete your account?</DialogTitle>
        <DialogDescription>Nobody can bring it back afterwards, not even us.</DialogDescription>
      </DialogHeader>
      <div className="text-sm leading-6">
        <p className="font-semibold">You'll lose:</p>
        <ul className="mt-1 list-disc space-y-1 pl-5">
          <li>your progress, quiz results, plans and notes</li>
          <li>the projects you sent in, and our feedback</li>
          <li>your certificates. Links to them stop working, also on your CV or LinkedIn</li>
          <li>your public page, if you share one</li>
        </ul>
        <p className="mt-3">Save anything you want to keep first. If you only want fewer emails, you can turn off the weekly reminder above. Questions? Write to <a href={`mailto:${CONTACT_EMAIL}`} className={textLink}>{CONTACT_EMAIL}</a>.</p>
      </div>
      <div className="text-sm font-semibold">
        <label htmlFor={`${id}-word`}>Type {WORD} to continue</label>
        <input id={`${id}-word`} autoComplete="off" autoCapitalize="characters" value={word} onChange={(e) => setWord(e.target.value)} className={input} />
      </div>
      {problem}
      <div className="flex flex-wrap justify-end gap-3">{keep}<button type="submit" disabled={busy || word.trim().toUpperCase() !== WORD} className={dangerButton}>{spinner} Email me a code</button></div>
    </form>
  );
}
