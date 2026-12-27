/**
 * Used by vite.config.ts at build time, never by the app itself.
 *
 * Vercel's Supabase integration adds its own variables to the build. Setting ACADEMY_DATABASE=vercel makes the site
 * use that database. Without it, the site keeps using the VITE_SUPABASE_* values from .env, so connecting the
 * integration does not move the live site by itself.
 *
 * Only the public URL and the publishable key are passed on. Everything returned here ends up in the browser.
 */
export function supabaseBuildEnv(env: Record<string, string | undefined>): Record<string, string> {
  const choice = env.ACADEMY_DATABASE?.trim();
  if (!choice) return {};
  if (choice !== "vercel") {
    throw new Error(`ACADEMY_DATABASE must be "vercel" or not set, but it is "${choice}".`);
  }

  const url = env.NEXT_PUBLIC_SUPABASE_URL?.trim();
  const key = env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  if (!url?.startsWith("https://")) {
    throw new Error("ACADEMY_DATABASE is vercel, but NEXT_PUBLIC_SUPABASE_URL is missing or is not an https address.");
  }
  // The value is not printed, because a wrong one could be a secret key.
  if (!key?.startsWith("sb_publishable_")) {
    throw new Error("ACADEMY_DATABASE is vercel, but NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY is missing or is not a publishable key.");
  }

  return {
    "import.meta.env.VITE_SUPABASE_URL": JSON.stringify(url),
    "import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY": JSON.stringify(key),
  };
}
