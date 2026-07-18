import { useEffect, useMemo } from "react";
import { DailyCheckItem, RoadmapItem, PortfolioEntry, WeeklyKPI, useLocalState } from "@/lib/store";
import { computeBadges } from "@/lib/achievements";
import { toast } from "@/hooks/use-toast";
import { Lock } from "lucide-react";

interface Props {
  dailyChecks: DailyCheckItem[];
  roadmap: RoadmapItem[];
  portfolio: PortfolioEntry[];
  kpis: WeeklyKPI[];
  compact?: boolean;
}

const tierRing: Record<string, string> = {
  bronze: "ring-amber-700/40 bg-amber-950/20",
  silver: "ring-slate-400/40 bg-slate-800/30",
  gold: "ring-primary/50 bg-primary/10 glow-gold",
  platinum: "ring-fuchsia-400/40 bg-fuchsia-950/20",
};

export default function AchievementsView({ dailyChecks, roadmap, portfolio, kpis, compact }: Props) {
  const badges = useMemo(() => computeBadges({ dailyChecks, roadmap, portfolio, kpis }), [dailyChecks, roadmap, portfolio, kpis]);
  const [seen, setSeen] = useLocalState<string[]>("cmo-badges-seen", []);

  // Toast newly unlocked
  useEffect(() => {
    const unlocked = badges.filter((b) => b.unlocked).map((b) => b.id);
    const fresh = unlocked.filter((id) => !seen.includes(id));
    if (fresh.length > 0) {
      fresh.forEach((id) => {
        const b = badges.find((x) => x.id === id);
        if (b) toast({ title: `${b.icon} Achievement Unlocked!`, description: `${b.title} — ${b.description}` });
      });
      setSeen([...seen, ...fresh]);
    }
  }, [badges]); // eslint-disable-line react-hooks/exhaustive-deps

  const unlocked = badges.filter((b) => b.unlocked);
  const locked = badges.filter((b) => !b.unlocked);
  const display = compact ? badges.slice(0, 8) : badges;

  return (
    <div className="space-y-6">
      {!compact && (
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-display font-bold text-gradient-gold">Achievements</h2>
            <p className="text-muted-foreground text-sm mt-1">
              {unlocked.length} of {badges.length} unlocked
            </p>
          </div>
          <div className="text-right">
            <p className="text-3xl font-display font-bold text-primary">
              {Math.round((unlocked.length / badges.length) * 100)}%
            </p>
            <p className="text-xs text-muted-foreground">completion</p>
          </div>
        </div>
      )}

      {compact && (
        <div className="flex items-center justify-between">
          <h3 className="font-display font-semibold text-sm">Achievements</h3>
          <span className="text-xs text-muted-foreground">{unlocked.length}/{badges.length}</span>
        </div>
      )}

      <div className={`grid gap-3 ${compact ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"}`}>
        {display.map((b) => (
          <div
            key={b.id}
            className={`relative rounded-xl p-4 ring-1 transition-all ${
              b.unlocked ? tierRing[b.tier] : "ring-border bg-card opacity-60"
            }`}
          >
            <div className="flex items-start justify-between mb-2">
              <span className={`text-3xl ${b.unlocked ? "" : "grayscale"}`}>{b.icon}</span>
              {!b.unlocked && <Lock className="w-3.5 h-3.5 text-muted-foreground" />}
            </div>
            <p className="text-sm font-display font-semibold leading-tight">{b.title}</p>
            <p className="text-[11px] text-muted-foreground mt-0.5">{b.description}</p>
            {!b.unlocked && (
              <div className="mt-3 space-y-1">
                <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
                  <div className="h-full gradient-gold" style={{ width: `${b.progress * 100}%` }} />
                </div>
                <p className="text-[10px] text-muted-foreground">
                  {b.current}/{b.target}
                </p>
              </div>
            )}
            {b.unlocked && (
              <p className="text-[10px] font-semibold mt-3 uppercase tracking-wider text-primary">
                Unlocked · {b.tier}
              </p>
            )}
          </div>
        ))}
      </div>

      {!compact && locked.length > 0 && (
        <p className="text-xs text-muted-foreground text-center pt-4">
          {locked.length} achievement{locked.length === 1 ? "" : "s"} remaining. Keep going. 💪
        </p>
      )}
    </div>
  );
}
