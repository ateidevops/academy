import { useEffect, useState } from "react";
import { Eye, UserPlus, Percent, RefreshCw } from "lucide-react";
import { fetchConversionStats, type ConversionStats } from "@/lib/analyticsTrack";

function rate(signups: number, views: number) {
  return views > 0 ? ((signups / views) * 100).toFixed(1) : "0.0";
}

export default function ConversionDashboard() {
  const [stats, setStats] = useState<ConversionStats | null>(null);
  const [error, setError] = useState(false);

  const load = () => {
    setError(false);
    fetchConversionStats()
      .then(setStats)
      .catch(() => setError(true));
  };

  useEffect(load, []);

  const cards = stats
    ? [
        { label: "Total homepage visits", value: stats.totalViews, icon: Eye },
        { label: "Visits · last 30 days", value: stats.views30d, icon: Eye },
        { label: "Visits · last 7 days", value: stats.views7d, icon: Eye },
        { label: "Total sign-ups", value: stats.totalSignups, icon: UserPlus },
        { label: "Sign-ups · last 30 days", value: stats.signups30d, icon: UserPlus },
        { label: "Sign-ups · last 7 days", value: stats.signups7d, icon: UserPlus },
        { label: "Conversion · all time", value: `${rate(stats.totalSignups, stats.totalViews)}%`, icon: Percent },
        { label: "Conversion · last 30 days", value: `${rate(stats.signups30d, stats.views30d)}%`, icon: Percent },
      ]
    : [];

  return (
    <div className="bg-card border border-border rounded-xl p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="font-display font-semibold text-sm text-foreground">Academy Conversions</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            Homepage visitors vs. account sign-ups
          </p>
        </div>
        <button
          onClick={load}
          className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-foreground transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Refresh
        </button>
      </div>

      {error && (
        <p className="text-xs text-destructive">Couldn't load conversion stats — try refreshing.</p>
      )}

      {!stats && !error && <p className="text-xs text-muted-foreground">Loading…</p>}

      {stats && (
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {cards.map((c) => (
            <div key={c.label} className="bg-secondary/40 border border-border rounded-lg p-4 flex flex-col gap-2">
              <c.icon className="w-4 h-4 text-primary" />
              <p className="text-xl font-display font-bold">{c.value}</p>
              <p className="text-[11px] text-muted-foreground">{c.label}</p>
            </div>
          ))}
        </div>
      )}

      <p className="text-[11px] text-muted-foreground">
        Visits are counted each time the public homepage loads. Sign-ups count every account created. Conversion = sign-ups ÷ visits.
      </p>
    </div>
  );
}
