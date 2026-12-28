/** Pages a new member may be sent to after joining. Anything else opens the dashboard. */
const RETURN_PAGES = /^\/(course|program\/week)\/[^/\\]/;
const STORAGE_KEY = "academy-after-join";

/** The sign-up form. With a course or program page, the new member lands there after joining. */
export const joinLink = (returnTo?: string) => `/auth?join=1${returnTo ? `&next=${encodeURIComponent(returnTo)}` : ""}`;

/** The page asked for in the address, or null when there is none or it isn't one we send people to. */
export const returnPage = (next: string | null) => (next && RETURN_PAGES.test(next) ? next : null);

/** Kept for the button in the sign-up email, which opens a new tab without the page in its address. */
export function rememberReturnPage(page: string | null) {
  try {
    if (page) localStorage.setItem(STORAGE_KEY, page);
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage is blocked: the dashboard opens instead */
  }
}

export function rememberedReturnPage(): string | null {
  try {
    return returnPage(localStorage.getItem(STORAGE_KEY));
  } catch {
    return null;
  }
}
