import { supabase } from "@/integrations/supabase/client";

/** What anyone with the link sees. The database never returns the learner's email here. */
export interface SharedProfile {
  name: string;
  headline: string;
  bio: string;
  linkedin: string;
  is_owner: boolean;
  certificates: { code: string; kind: string; title: string; issued_at: string }[];
  /** Projects the academy approved and the learner chose to show. */
  projects: { week: number; link: string }[];
}

export interface SharingSettings {
  slug: string;
  shared: boolean;
  /** Week numbers of the projects to show. */
  projects: number[];
}

const MAX_SLUG = 60;

export const isSlug = (value: string) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(value) && value.length >= 3 && value.length <= MAX_SLUG;

/** "José Atei" becomes "jose-atei". */
export function nameToSlug(name: string): string {
  const slug = name
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .slice(0, 50)
    .replace(/^-+|-+$/g, "");
  return isSlug(slug) ? slug : `learner${slug && `-${slug}`}`;
}

/** Links always use the live address, also when they are copied from a preview site. */
export const profileUrl = (slug: string) => `${(import.meta.env.VITE_SITE_URL || window.location.origin).replace(/\/$/, "")}/u/${slug}`;

export async function fetchSharedProfile(slug: string): Promise<SharedProfile | null> {
  const { data, error } = await supabase.rpc("public_profile", { _slug: slug });
  if (error) throw error;
  return data as unknown as SharedProfile | null;
}

export async function fetchSharing(userId: string): Promise<{ settings: SharingSettings | null; approved: number[] }> {
  const [settings, reviews] = await Promise.all([
    supabase.from("public_profiles").select("slug, shared, projects").eq("user_id", userId).maybeSingle(),
    // Admins may read everyone's projects, so always filter by owner here.
    supabase.from("project_reviews").select("week").eq("user_id", userId).eq("status", "approved").order("week"),
  ]);
  if (settings.error) throw settings.error;
  if (reviews.error) throw reviews.error;
  return { settings: settings.data, approved: reviews.data.map((r) => r.week) };
}

const SAVE_ERRORS: Record<string, string> = {
  SIGN_IN_REQUIRED: "Sign in again, then save your changes.",
  INVALID_SLUG: "Use at least 3 characters: small letters, numbers and single dashes.",
  NAME_REQUIRED: "Add your name with Edit profile first, so people know whose page it is.",
  SLUG_TAKEN: "Someone else has that address. Try another one.",
};

/** With suggested, the learner didn't choose the address, so a taken one gets a number instead of an error. */
export async function saveSharing(settings: SharingSettings, suggested: boolean): Promise<SharingSettings> {
  for (let attempt = 1; ; attempt++) {
    const ending = attempt <= 5 ? String(attempt) : crypto.randomUUID().slice(0, 6);
    const slug = attempt === 1 ? settings.slug : `${settings.slug}-${ending}`;
    const { error } = await supabase.rpc("save_public_profile", { _shared: settings.shared, _slug: slug, _projects: settings.projects });
    if (!error) return { ...settings, slug };
    if (error.message === "SLUG_TAKEN" && suggested && attempt <= 6) continue;
    throw new Error(SAVE_ERRORS[error.message] ?? "Couldn't save that. Please try again.");
  }
}
