import { useMemo } from "react";
import { DailyCheckItem, WeeklyKPI } from "@/lib/store";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, BarChart, Bar, Legend } from "recharts";

interface Props {
  dailyChecks: DailyCheckItem[];
  kpis: WeeklyKPI[];
}

// GitHub-style contribution heatmap for the last N weeks.
function buildHeatmap(checks: DailyCheckItem[], weeks = 20) {
  const byDate = new Map<string, { done: number; total: number }>();
  checks.forEach((c) => {
    const cur = byDate.get(c.date) || { done: 0, total: 0 };
    cur.total++;
    if (c.completed) cur.done++;
    byDate.set(c.date, cur);
  });

  // Start on the Sunday `weeks` weeks ago
  const end = new Date();
  const start = new Date(end);
  start.setDate(end.getDate() - (weeks * 7 - 1));
  // Rewind to Sunday
  start.setDate(start.getDate() - start.getDay());

  const days: { date: string; pct: number; total: number; done: number; label: string }[] = [];
  const d = new Date(start);
  const totalDays = Math.ceil((end.getTime() - start.getTime()) / 86400000) + 1;
  for (let i = 0; i < Math.max(totalDays, weeks * 7); i++) {
    const iso = d.toISOString().split("T")[0];
    const cell = byDate.get(iso);
    const pct = cell && cell.total > 0 ? cell.done / cell.total : 0;
    days.push({
      date: iso,
      pct,
      total: cell?.total ?? 0,
      done: cell?.done ?? 0,
      label: d.toLocaleDateString("en-US", { month: "short", day: "numeric" }),
    });
    d.setDate(d.getDate() + 1);
  }

  // Group into weeks (columns of 7)
  const cols: typeof days[] = [];
  for (let i = 0; i < days.length; i += 7) cols.push(days.slice(i, i + 7));
  return cols;
}

function heatColor(pct: number, total: number) {
  if (total === 0) return "bg-secondary/40";
  if (pct >= 1) return "bg-primary glow-gold";
  if (pct >= 0.75) return "bg-primary/70";
  if (pct >= 0.5) return "bg-primary/45";
  if (pct >= 0.25) return "bg-primary/25";
  return "bg-primary/10";
}

export default function AnalyticsView({ dailyChecks, kpis }: Props) {
  const heatmap = useMemo(() => buildHeatmap(dailyChecks, 20), [dailyChecks]);

  const kpiChart = useMemo(
    () =>
      [...kpis]
        .sort((a, b) => a.weekStart.localeCompare(b.weekStart))
        .map((k) => ({
          week: new Date(k.weekStart).toLocaleDateString("en-US", { month: "short", day: "numeric" }),
          campaigns: Number(k.campaignsRun) || 0,
          leads: Number(k.leadsGenerated) || 0,
          revenue: Number(String(k.revenueImpact).replace(/[^0-9.-]/g, "")) || 0,
        })),
    [kpis]
  );

  // 30-day completion trend line
  const trend = useMemo(() => {
    const byDate = new Map<string, { done: number; total: number }>();
    dailyChecks.forEach((c) => {
      const cur = byDate.get(c.date) || { done: 0, total: 0 };
      cur.total++;
      if (c.completed) cur.done++;
      byDate.set(c.date, cur);
    });
    const out: { day: string; rate: number }[] = [];
    const d = new Date();
    d.setDate(d.getDate() - 29);
    for (let i = 0; i < 30; i++) {
      const iso = d.toISOString().split("T")[0];
      const cell = byDate.get(iso);
      out.push({
        day: d.toLocaleDateString("en-US", { month: "numeric", day: "numeric" }),
        rate: cell && cell.total > 0 ? Math.round((cell.done / cell.total) * 100) : 0,
      });
      d.setDate(d.getDate() + 1);
    }
    return out;
  }, [dailyChecks]);

  const dayLabels = ["S", "M", "T", "W", "T", "F", "S"];

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-display font-bold text-gradient-gold">Analytics</h2>
        <p className="text-muted-foreground text-sm mt-1">Visualise your consistency and impact.</p>
      </div>

      {/* Heatmap */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <h3 className="font-display font-semibold text-sm">Habit Heatmap · Last 20 weeks</h3>
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground">
            Less
            <span className="w-3 h-3 rounded-sm bg-secondary/40" />
            <span className="w-3 h-3 rounded-sm bg-primary/25" />
            <span className="w-3 h-3 rounded-sm bg-primary/45" />
            <span className="w-3 h-3 rounded-sm bg-primary/70" />
            <span className="w-3 h-3 rounded-sm bg-primary" />
            More
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2">
          <div className="flex flex-col gap-1 pt-0.5 text-[9px] text-muted-foreground">
            {dayLabels.map((l, i) => (
              <div key={i} className="h-3 flex items-center">{i % 2 === 1 ? l : ""}</div>
            ))}
          </div>
          <div className="flex gap-1">
            {heatmap.map((week, wi) => (
              <div key={wi} className="flex flex-col gap-1">
                {week.map((day) => (
                  <div
                    key={day.date}
                    title={`${day.label} · ${day.done}/${day.total}`}
                    className={`w-3 h-3 rounded-sm transition-all hover:scale-125 ${heatColor(day.pct, day.total)}`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 30-day trend */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h3 className="font-display font-semibold text-sm">30-Day Completion Rate (%)</h3>
        <div className="h-52">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
              <XAxis dataKey="day" stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <YAxis domain={[0, 100]} stroke="hsl(var(--muted-foreground))" fontSize={10} />
              <Tooltip
                contentStyle={{
                  background: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: 8,
                  fontSize: 12,
                }}
              />
              <Line type="monotone" dataKey="rate" stroke="hsl(var(--primary))" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* KPI chart */}
      <section className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h3 className="font-display font-semibold text-sm">Weekly KPI History</h3>
        {kpiChart.length === 0 ? (
          <p className="text-sm text-muted-foreground">Log KPIs on the Weekly KPI page to see charts here.</p>
        ) : (
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={kpiChart}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis dataKey="week" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} />
                <Tooltip
                  contentStyle={{
                    background: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: 8,
                    fontSize: 12,
                  }}
                />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="campaigns" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
                <Bar dataKey="leads" fill="hsl(var(--primary) / 0.55)" radius={[4, 4, 0, 0]} />
                <Bar dataKey="revenue" fill="hsl(var(--primary) / 0.3)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </div>
  );
}
