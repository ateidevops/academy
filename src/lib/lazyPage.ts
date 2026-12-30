import { lazy, type ComponentType } from "react";

const RELOADED_KEY = "academy-reloaded-at";
const RELOAD_AGAIN_MS = 60_000;

/** True once a minute at most, so that a page that keeps failing never reloads in a loop. */
function mayReload(): boolean {
  if (!navigator.onLine) return false;
  try {
    const last = Number(sessionStorage.getItem(RELOADED_KEY) ?? 0);
    if (Date.now() - last < RELOAD_AGAIN_MS) return false;
    sessionStorage.setItem(RELOADED_KEY, String(Date.now()));
    return true;
  } catch {
    return false;
  }
}

/**
 * A page that is downloaded when it is first opened. A tab from before the latest release asks for files that
 * are gone, so the first failure reloads the site. useCloudState saves within a second, so it waits for that.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function lazyPage<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return lazy(() =>
    load().catch((error) => {
      if (!mayReload()) throw error;
      window.setTimeout(() => window.location.reload(), 1200);
      return new Promise<{ default: T }>(() => {});
    }),
  );
}
