import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { LEGAL_VERSION } from "@/lib/legal";

/** The "Academy website" client in Google Auth Platform. It's public: every visitor's browser sends it to Google. */
const GOOGLE_CLIENT_ID = "405887419717-maidkfkmais5lcppe22jh3gal06pf1a9.apps.googleusercontent.com";
const PENDING_KEY = "academy-google";

/** Google refuses to sign people in inside other apps' own browsers, so the button stays away there. */
export const inAppBrowser = (agent = navigator.userAgent) => /FBAN|FBAV|FB_IAB|Instagram|TikTok|musical_ly|LinkedInApp|; wv\)/i.test(agent);

/** Asks Supabase whether Google sign-in is switched on, so the button appears and disappears with that setting. */
export async function googleIsOn(): Promise<boolean> {
  try {
    const res = await fetch(`${import.meta.env.VITE_SUPABASE_URL}/auth/v1/settings`, { headers: { apikey: import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY } });
    return res.ok && (await res.json())?.external?.google === true;
  } catch {
    return false;
  }
}

interface Pending {
  state: string;
  nonce: string;
  page: string;
}

const random = () => [...crypto.getRandomValues(new Uint8Array(32))].map((b) => b.toString(16).padStart(2, "0")).join("");

async function sha256(text: string) {
  const hash = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(text));
  return [...new Uint8Array(hash)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * The address that sends the learner to Google. Google returns them to /auth/google on this site, not to Supabase,
 * so its screen shows the academy's address. That page must be in the Google client's authorized redirect URIs.
 */
export async function googleAddress(page: string): Promise<string> {
  const pending: Pending = { state: random(), nonce: random(), page };
  sessionStorage.setItem(PENDING_KEY, JSON.stringify(pending));
  const query = new URLSearchParams({
    client_id: GOOGLE_CLIENT_ID,
    redirect_uri: `${window.location.origin}/auth/google`,
    response_type: "id_token",
    scope: "openid email profile",
    state: pending.state,
    // Google gets the hash, and Supabase checks it against the original.
    nonce: await sha256(pending.nonce),
    // Always ask which account, because computers are shared.
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${query}`;
}

/** What we kept when the learner left for Google, or null when nobody was sent there. It answers once. */
export function takePending(): Pending | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(PENDING_KEY) ?? "null");
    sessionStorage.removeItem(PENDING_KEY);
    return saved?.state && saved.nonce && saved.page ? saved : null;
  } catch {
    return null;
  }
}

/** Signs in with what Google put in the address. Returns the page to open, or null when it didn't work. */
export async function finishGoogle(hash: string): Promise<string | null> {
  const pending = takePending();
  const answer = new URLSearchParams(hash.replace(/^#/, ""));
  const token = answer.get("id_token");
  // The state shows that this answer belongs to a sign-in started in this tab.
  if (!pending || !token || answer.get("state") !== pending.state) return null;
  const { data, error } = await supabase.auth.signInWithIdToken({ provider: "google", token, nonce: pending.nonce });
  if (error || !data.user) return null;
  await saveGoogleTerms(data.user);
  return pending.page;
}

/** Saves the terms shown next to the Google button, as the sign-up form does. Accounts that already have a version keep it. */
async function saveGoogleTerms(user: User) {
  if (user.user_metadata?.agreed_terms) return;
  await supabase.auth.updateUser({ data: { agreed_terms: LEGAL_VERSION } }).catch(() => undefined);
}
