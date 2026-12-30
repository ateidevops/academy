import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { googleIsOn, googleAddress, inAppBrowser } from "@/lib/googleSignIn";

/** Shown only while Google sign-in is switched on in Supabase. */
export function GoogleButton({ opensAt, onProblem }: { opensAt: string; onProblem: (message: string) => void }) {
  const [on, setOn] = useState(false);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let here = true;
    if (!inAppBrowser()) void googleIsOn().then((yes) => here && setOn(yes));
    // The browser's Back button can bring this page back exactly as it was left.
    const back = () => setBusy(false);
    window.addEventListener("pageshow", back);
    return () => {
      here = false;
      window.removeEventListener("pageshow", back);
    };
  }, []);

  if (!on) return null;
  return (
    <div className="mt-8">
      <button
        type="button"
        disabled={busy}
        onClick={async () => {
          onProblem("");
          setBusy(true);
          try {
            window.location.assign(await googleAddress(opensAt));
          } catch {
            setBusy(false);
            onProblem("Google sign-in didn't work. Try again, or use your email and password.");
          }
        }}
        className="flex w-full items-center justify-center gap-3 rounded-full bg-card py-3.5 text-sm font-semibold pop pop-press disabled:opacity-60"
      >
        {busy ? <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> : (
          <svg viewBox="0 0 48 48" className="h-5 w-5" aria-hidden="true">
            <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z" />
            <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z" />
            <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z" />
            <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z" />
          </svg>
        )}
        Continue with Google
      </button>
      <p className="mt-3 text-xs leading-5 text-muted-foreground">
        New here? By continuing with Google, you agree to our{" "}
        <a href="/terms" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">terms of service</a> and confirm that you've read our{" "}
        <a href="/privacy" target="_blank" rel="noreferrer" className="font-semibold text-primary underline underline-offset-4">privacy policy</a>.
      </p>
      <div className="mt-6 flex items-center gap-3 text-sm text-muted-foreground">
        <span className="h-0.5 flex-1 bg-border" /> or use your email <span className="h-0.5 flex-1 bg-border" />
      </div>
    </div>
  );
}
