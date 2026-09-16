import { supabase } from "@/integrations/supabase/client";

/** Record a public page view (fire-and-forget, works signed out). */
export function trackPageView(path: string) {
  void (supabase.from as unknown as (t: string) => {
    insert: (v: Record<string, unknown>) => Promise<unknown>;
  })("page_views").insert({ path });
}

export interface ConversionStats {
  totalViews: number;
  views30d: number;
  views7d: number;
  totalSignups: number;
  signups30d: number;
  signups7d: number;
}

export async function fetchConversionStats(): Promise<ConversionStats> {
  const from = (t: string) =>
    (supabase.from as unknown as (t: string) => ReturnType<typeof supabase.from>)(t);

  const d30 = new Date(Date.now() - 30 * 86400000).toISOString();
  const d7 = new Date(Date.now() - 7 * 86400000).toISOString();

  const count = async (table: string, since?: string) => {
    let q = from(table).select("id", { count: "exact", head: true });
    if (since) q = q.gte("created_at", since);
    const { count } = await q;
    return count ?? 0;
  };

  const [totalViews, views30d, views7d, totalSignups, signups30d, signups7d] = await Promise.all([
    count("page_views"),
    count("page_views", d30),
    count("page_views", d7),
    count("profiles"),
    count("profiles", d30),
    count("profiles", d7),
  ]);

  return { totalViews, views30d, views7d, totalSignups, signups30d, signups7d };
}
