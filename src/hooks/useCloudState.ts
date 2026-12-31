import { useCallback, useEffect, useSyncExternalStore } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { onAccountChange } from "@/lib/accountData";

type Updater = (prev: unknown) => unknown;

/** One copy of each key, shared by every component that uses it, so that moving between pages never shows or saves old data. */
interface Entry {
  value: unknown;
  /** The account the value is being loaded for, or was loaded for. */
  userId: string | null;
  synced: boolean;
  /** Changes made while the saved copy is loading. They are applied again on top of it. */
  pending: Updater[];
  timer?: ReturnType<typeof setTimeout>;
  listeners: Set<() => void>;
}

const SAVE_DELAY_MS = 800;
const entries = new Map<string, Entry>();

// Another account opened: what was held for the last one is dropped, and each key is read again.
onAccountChange(() => {
  entries.forEach((entry) => clearTimeout(entry.timer));
  entries.clear();
});

function entryFor(key: string, initial: unknown): Entry {
  let entry = entries.get(key);
  if (!entry) {
    let value = initial;
    try {
      const stored = localStorage.getItem(key);
      if (stored) value = JSON.parse(stored);
    } catch {
      /* unreadable copy: start from the initial value */
    }
    entry = { value, userId: null, synced: false, pending: [], listeners: new Set() };
    entries.set(key, entry);
  }
  return entry;
}

function setValue(key: string, entry: Entry, value: unknown) {
  entry.value = value;
  // Always keep a local copy (offline + signed-out support)
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore quota errors */
  }
  entry.listeners.forEach((listener) => listener());
}

function scheduleSave(key: string, entry: Entry) {
  const userId = entry.userId;
  if (!userId) return;
  clearTimeout(entry.timer);
  entry.timer = setTimeout(() => {
    supabase
      .from("user_state")
      .upsert({ user_id: userId, key, value: entry.value as never, updated_at: new Date().toISOString() }, { onConflict: "user_id,key" })
      .then(() => undefined);
  }, SAVE_DELAY_MS);
}

async function load(key: string, entry: Entry, userId: string | null) {
  if (entry.userId === userId) return;
  clearTimeout(entry.timer);
  entry.userId = userId;
  entry.synced = false;
  entry.pending = [];
  if (!userId) return;

  const { data, error } = await supabase.from("user_state").select("value").eq("user_id", userId).eq("key", key).maybeSingle();
  if (entry.userId !== userId) return;
  if (error) {
    // Saving now could replace good data in the account with an older local copy, so try to load again next time.
    entry.userId = null;
    return;
  }
  const { pending } = entry;
  entry.synced = true;
  entry.pending = [];
  const remote = data?.value ?? null;
  setValue(key, entry, remote === null ? entry.value : pending.reduce<unknown>((value, change) => change(value), remote));
  if (pending.length > 0) scheduleSave(key, entry);
}

/**
 * localStorage-backed state that also syncs to the signed-in user's account.
 * Falls back to purely local behaviour when signed out.
 */
export function useCloudState<T>(key: string, initial: T): [T, (val: T | ((prev: T) => T)) => void, boolean] {
  const { user } = useAuth();
  const userId = user?.id ?? null;
  const entry = entryFor(key, initial);

  const subscribe = useCallback(
    (listener: () => void) => {
      entry.listeners.add(listener);
      return () => entry.listeners.delete(listener);
    },
    [entry],
  );
  const state = useSyncExternalStore(subscribe, () => entry.value as T, () => entry.value as T);
  const synced = useSyncExternalStore(subscribe, () => entry.synced, () => entry.synced);

  useEffect(() => {
    load(key, entry, userId);
  }, [key, entry, userId]);

  const update = useCallback(
    (val: T | ((prev: T) => T)) => {
      const change: Updater = typeof val === "function" ? (val as Updater) : () => val;
      if (entry.userId && !entry.synced) entry.pending.push(change);
      setValue(key, entry, change(entry.value));
      if (entry.synced) scheduleSave(key, entry);
    },
    [key, entry],
  );

  return [state, update, synced];
}
