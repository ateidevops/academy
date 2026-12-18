import { supabase } from "@/integrations/supabase/client";

/** Record a public page view (fire-and-forget, works signed out). */
export function trackPageView(path: string) {
  const request = (supabase.from as unknown as (t: string) => {
    insert: (v: Record<string, unknown>) => PromiseLike<unknown>;
  })("page_views").insert({ path });
  void Promise.resolve(request).catch(() => undefined);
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
  type StatsRow = {
    total_views: number | string;
    views_30d: number | string;
    views_7d: number | string;
    total_signups: number | string;
    signups_30d: number | string;
    signups_7d: number | string;
  };

  const { data, error } = await (supabase.rpc as unknown as (
    functionName: string,
  ) => PromiseLike<{ data: StatsRow[] | null; error: { message: string } | null }>) (
    "get_conversion_stats",
  );

  if (error) throw new Error(error.message);
  const row = data?.[0];
  if (!row) throw new Error("Conversion statistics are unavailable");

  return {
    totalViews: Number(row.total_views),
    views30d: Number(row.views_30d),
    views7d: Number(row.views_7d),
    totalSignups: Number(row.total_signups),
    signups30d: Number(row.signups_30d),
    signups7d: Number(row.signups_7d),
  };
}
