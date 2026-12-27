import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";

const asked = new Set<string>();

/** Asks for the welcome email once per account. The server decides whether it is due, and never sends it twice. */
export function useWelcomeEmail() {
  const { user, session } = useAuth();
  const userId = user?.email_confirmed_at ? user.id : null;
  const token = session?.access_token;

  useEffect(() => {
    if (!userId || !token || asked.has(userId)) return;
    const key = `atei-welcome-${userId}`;
    try {
      if (localStorage.getItem(key)) return;
    } catch {
      /* no storage: ask again on each visit */
    }
    asked.add(userId);
    fetch("/api/welcome-email", { method: "POST", headers: { Authorization: `Bearer ${token}` } })
      .then((response) => response.json())
      .then((body) => {
        if (body.done) localStorage.setItem(key, "1");
      })
      .catch(() => undefined); // The next visit tries again.
  }, [userId, token]);
}
