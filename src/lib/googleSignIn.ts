import type { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { LEGAL_VERSION } from "@/lib/legal";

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

/** Sends the learner to Google. They come back signed in on /app, which must be in Supabase's redirect URLs. */
export async function startGoogle(opensAt: string): Promise<boolean> {
  try {
    sessionStorage.setItem(PENDING_KEY, opensAt);
  } catch {
    /* storage is blocked: the dashboard opens instead */
  }
  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    // Always ask which account, because computers are shared.
    options: { redirectTo: `${window.location.origin}/app`, queryParams: { prompt: "select_account" } },
  });
  if (error) takeGoogleReturn();
  return !error;
}

/** The page to open after Google, or null when nobody was sent there. It answers once. */
export function takeGoogleReturn(): string | null {
  try {
    const page = sessionStorage.getItem(PENDING_KEY);
    sessionStorage.removeItem(PENDING_KEY);
    return page;
  } catch {
    return null;
  }
}

/** Saves the terms shown next to the Google button, as the sign-up form does. Accounts that already have a version keep it. */
export async function saveGoogleTerms(user: User) {
  if (user.user_metadata?.agreed_terms) return;
  await supabase.auth.updateUser({ data: { agreed_terms: LEGAL_VERSION } }).catch(() => undefined);
}
