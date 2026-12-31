/**
 * Keeps each account's study data apart when several people use the same browser.
 * Some of it exists only in the browser (portfolio, roadmap, study lab), so it is put aside and given back, never deleted.
 */
const OWNER_KEY = "academy-data-owner";
const KEPT = "academy-kept:";
/** Put aside from before the browser recorded whose data it was. */
const UNKNOWN = "unknown";
/** Accounts from this day on always have their data marked, so unmarked data can't be theirs. */
const MARKED_SINCE = Date.parse("2026-12-31T00:00:00Z");

const isLearnerKey = (key: string) => key.startsWith("cmo-") || key === "atei-program";
const keysWhere = (test: (key: string) => boolean) => Array.from({ length: localStorage.length }, (_, i) => localStorage.key(i)!).filter(test);

/** Renames an item. It goes back to its old name if the new one can't be written. */
function move(from: string, to: string) {
  const value = localStorage.getItem(from);
  if (value === null) return;
  localStorage.removeItem(from);
  try {
    localStorage.setItem(to, value);
  } catch (error) {
    localStorage.setItem(from, value);
    throw error;
  }
}

const putAside = (owner: string) => keysWhere(isLearnerKey).forEach((key) => move(key, `${KEPT}${owner}:${key}`));

function giveBack(owner: string): boolean {
  const prefix = `${KEPT}${owner}:`;
  const kept = keysWhere((key) => key.startsWith(prefix));
  kept.forEach((key) => {
    const name = key.slice(prefix.length);
    if (localStorage.getItem(name) === null) move(key, name);
  });
  return kept.length > 0;
}

/** Data from before marking may belong to any of the older accounts used here, so each of them gets a copy, as they saw it until now. */
function copyUnmarked() {
  keysWhere(isLearnerKey).forEach((key) => localStorage.setItem(`${KEPT}${UNKNOWN}:${key}`, localStorage.getItem(key)!));
}
function shareUnmarked() {
  const prefix = `${KEPT}${UNKNOWN}:`;
  keysWhere((key) => key.startsWith(prefix)).forEach((key) => localStorage.setItem(key.slice(prefix.length), localStorage.getItem(key)!));
}

export interface Account {
  id: string;
  created_at?: string;
}

/** Makes the browser's study data that of this account. */
export function openAccountData(account: Account) {
  const owner = localStorage.getItem(OWNER_KEY);
  if (owner === account.id) {
    // Only finds something when an earlier change of account was interrupted.
    giveBack(owner);
    return;
  }
  const older = !(Date.parse(account.created_at ?? "") >= MARKED_SINCE);
  if (owner) putAside(owner);
  else if (older) copyUnmarked();
  else putAside(UNKNOWN);
  if (!giveBack(account.id) && owner && older) shareUnmarked();
  localStorage.setItem(OWNER_KEY, account.id);
}

/** Removes what this browser keeps for an account, after the account is deleted. Other people's data stays. */
export function forgetAccountData(id: string) {
  try {
    if (localStorage.getItem(OWNER_KEY) === id) {
      keysWhere(isLearnerKey).forEach((key) => localStorage.removeItem(key));
      localStorage.removeItem(OWNER_KEY);
    }
    keysWhere((key) => key.startsWith(`${KEPT}${id}:`) || key === `atei-welcome-${id}`).forEach((key) => localStorage.removeItem(key));
  } catch {
    /* storage is blocked, so nothing was kept */
  }
}

let current: string | null = null;
let generation = 0;
const listeners = new Set<() => void>();

/** Changes when another account opens, so that what a page holds in memory is read again. */
export const accountGeneration = () => generation;
export function onAccountChange(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Call this before the app shows an account as signed in. */
export function enterAccount(account: Account) {
  if (account.id === current) return;
  current = account.id;
  try {
    openAccountData(account);
  } catch {
    /* storage is blocked or full */
  }
  generation += 1;
  listeners.forEach((listener) => listener());
}
