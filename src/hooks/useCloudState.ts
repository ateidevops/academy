import { useCallback, useEffect, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * localStorage-backed state that also syncs to the signed-in user's account.
 * Falls back to purely local behaviour when signed out.
 */
export function useCloudState<T>(key: string, initial: T): [T, (val: T | ((prev: T) => T)) => void, boolean] {
  const { user } = useAuth();
  const [state, setState] = useState<T>(() => {
    try {
      const stored = localStorage.getItem(key);
      return stored ? (JSON.parse(stored) as T) : initial;
    } catch {
      return initial;
    }
  });
  const [synced, setSynced] = useState(false);
  const hydrated = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>();

  // Always keep a local copy (offline + signed-out support)
  useEffect(() => {
    try {
      localStorage.setItem(key, JSON.stringify(state));
    } catch {
      /* ignore quota errors */
    }
  }, [key, state]);

  // Pull remote state once per user/key
  useEffect(() => {
    hydrated.current = false;
    setSynced(false);
    if (!user) return;
    let cancelled = false;
    (async () => {
      const { data } = await supabase
        .from("user_state")
        .select("value")
        .eq("user_id", user.id)
        .eq("key", key)
        .maybeSingle();
      if (cancelled) return;
      if (data && data.value !== null && data.value !== undefined) {
        setState(data.value as T);
      }
      hydrated.current = true;
      setSynced(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [user?.id, key]);

  // Push changes (debounced)
  useEffect(() => {
    if (!user || !hydrated.current) return;
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      supabase
        .from("user_state")
        .upsert(
          { user_id: user.id, key, value: state as never, updated_at: new Date().toISOString() },
          { onConflict: "user_id,key" },
        )
        .then(() => undefined);
    }, 800);
    return () => clearTimeout(timer.current);
  }, [state, user?.id, key]);

  const update = useCallback((val: T | ((prev: T) => T)) => setState(val as T), []);

  return [state, update, synced];
}
