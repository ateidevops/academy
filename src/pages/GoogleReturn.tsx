import { useEffect, useRef } from "react";
import { Loader2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { finishGoogle } from "@/lib/googleSignIn";

/** Where Google sends learners back. It signs them in, then opens the page they wanted. */
export default function GoogleReturn() {
  const navigate = useNavigate();
  const started = useRef(false);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    const { hash } = window.location;
    // Keeps Google's answer out of the browser history.
    window.history.replaceState(window.history.state, "", window.location.pathname);
    void finishGoogle(hash)
      .catch(() => null)
      .then((page) => (page ? navigate(page, { replace: true }) : navigate("/auth", { replace: true, state: { googleFailed: true } })));
  }, [navigate]);

  return (
    <main className="flex min-h-screen items-center justify-center gap-3 bg-background text-sm font-semibold" role="status">
      <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" /> Signing you in…
    </main>
  );
}
