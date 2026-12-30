import { CalendarEvent, DailyCheckItem, RoadmapItem, WeeklyKPI, PortfolioEntry, calcStreak, calcCompletionRate, calcWeeklySummary } from "@/lib/store";
import { Flame, Target, TrendingUp, Award, Zap, Download, CheckCircle2, CalendarDays } from "lucide-react";
import { toast } from "sonner";
import DataManager from "@/components/DataManager";
import ModuleProgressPanel from "@/components/ModuleProgressPanel";

interface Props {
  events: CalendarEvent[];
  dailyChecks: DailyCheckItem[];
  roadmap: RoadmapItem[];
  kpis: WeeklyKPI[];
  portfolio: PortfolioEntry[];
}

export default function DashboardView({ dailyChecks, roadmap, kpis, portfolio }: Props) {
  const today = new Date().toISOString().split("T")[0];
  const todayChecks = dailyChecks.filter((c) => c.date === today);
  const todayDone = todayChecks.filter((c) => c.completed).length;
  const todayTotal = todayChecks.length;

  const totalSkills = roadmap.reduce((a, r) => a + r.skills.length, 0);
  const learnedSkills = roadmap.reduce((a, r) => a + r.skills.filter((s) => s.completed).length, 0);
  const progress = totalSkills > 0 ? Math.round((learnedSkills / totalSkills) * 100) : 0;

  const latestKpi = kpis[kpis.length - 1];
  const streak = calcStreak(dailyChecks);
  const completionRate = calcCompletionRate(dailyChecks);
  const week = calcWeeklySummary(dailyChecks);

  const stats = [
    {
      label: "🔥 Day Streak",
      value: `${streak}`,
      icon: Zap,
      accent: streak >= 3,
    },
    {
      label: "Today's Tasks",
      value: todayTotal > 0 ? `${todayDone}/${todayTotal}` : "No tasks",
      icon: Flame,
      accent: todayDone === todayTotal && todayTotal > 0,
    },
    {
      label: "Completion Rate",
      value: `${completionRate}%`,
      icon: CheckCircle2,
      accent: completionRate >= 70,
    },
    {
      label: "7-Day Rate",
      value: `${week.completionRate}%`,
      icon: CalendarDays,
      accent: week.completionRate >= 70,
    },
    {
      label: "Skills Mastered",
      value: `${learnedSkills}/${totalSkills}`,
      icon: Award,
      accent: false,
    },
    {
      label: "Roadmap Progress",
      value: `${progress}%`,
      icon: TrendingUp,
      accent: progress >= 50,
    },
    {
      label: "Campaigns This Week",
      value: latestKpi ? `${latestKpi.campaignsRun}` : "–",
      icon: Target,
      accent: false,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-gradient-gold">Overview</h2>
          <p className="text-muted-foreground text-sm mt-1">Your daily marketing HQ</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <DataManager />
          <button
            onClick={() =>
              import("@/lib/exportPdf")
                .then((pdf) => pdf.exportCareerReport(roadmap, kpis, portfolio))
                .catch(() => toast.error("The report couldn't be made. Check your connection and try again."))
            }
            className="flex items-center gap-2 px-4 py-2 rounded-lg gradient-gold text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            <Download className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {stats.map((s) => (
          <div
            key={s.label}
            className={`bg-card border border-border rounded-xl p-5 flex flex-col gap-3 transition-all hover:border-primary/30 ${
              s.accent ? "glow-gold border-primary/20" : ""
            }`}
          >
            <s.icon className={`w-5 h-5 ${s.accent ? "text-primary" : "text-muted-foreground"}`} />
            <div>
              <p className="text-2xl font-display font-bold">{s.value}</p>
              <p className="text-xs text-muted-foreground">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Weekly summary */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm text-foreground">This Week at a Glance</h3>
          <span className="text-xs text-muted-foreground">
            {week.perfectDays} perfect · {week.activeDays} active · {week.totalDone}/{week.totalTasks} tasks
          </span>
        </div>
        <div className="grid grid-cols-7 gap-2">
          {week.days.map((d) => {
            const isToday = d.date === today;
            const isPerfect = d.total > 0 && d.done === d.total;
            return (
              <div key={d.date} className="flex flex-col items-center gap-1.5">
                <div className="w-full h-20 bg-secondary rounded-lg overflow-hidden flex flex-col justify-end relative">
                  <div
                    className={`w-full gradient-gold transition-all duration-500 ${isPerfect ? "glow-gold" : ""}`}
                    style={{ height: `${d.pct}%` }}
                  />
                  {d.total === 0 && (
                    <span className="absolute inset-0 flex items-center justify-center text-[10px] text-muted-foreground">–</span>
                  )}
                </div>
                <p className={`text-[10px] font-medium ${isToday ? "text-primary" : "text-muted-foreground"}`}>
                  {d.label}
                </p>
                <p className="text-[10px] text-muted-foreground">
                  {d.total > 0 ? `${d.done}/${d.total}` : ""}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Module progress */}
      <ModuleProgressPanel />

      {/* Roadmap progress bars */}
      <div className="bg-card border border-border rounded-xl p-6 space-y-4">
        <h3 className="font-display font-semibold text-sm text-foreground">Roadmap Phases</h3>
        {roadmap.map((phase) => {
          const done = phase.skills.filter((s) => s.completed).length;
          const pct = phase.skills.length > 0 ? Math.round((done / phase.skills.length) * 100) : 0;
          return (
            <div key={phase.id} className="space-y-1.5">
              <div className="flex justify-between text-xs">
                <span className="text-secondary-foreground">{phase.title}</span>
                <span className="text-muted-foreground">{pct}%</span>
              </div>
              <div className="h-2 bg-secondary rounded-full overflow-hidden">
                <div
                  className="h-full gradient-gold rounded-full transition-all duration-500"
                  style={{ width: `${pct}%` }}
                />
              </div>
            </div>
          );
        })}
      </div>

      {/* Motivational quote */}
      <div className="bg-card border border-primary/10 rounded-xl p-6 glow-gold">
        <p className="text-sm italic text-secondary-foreground">
          "The CMO seat isn't given — it's built. One campaign, one insight, one day at a time."
        </p>
        <p className="text-xs text-muted-foreground mt-2">— Your Future Self</p>
      </div>
    </div>
  );
}
