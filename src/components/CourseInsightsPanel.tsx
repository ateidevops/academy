import { useMemo, useState } from "react";
import { cn } from "@/lib/utils";
import { Clock, Layers, Brain, TrendingUp, TrendingDown, Minus, ChevronDown } from "lucide-react";
import { useLocalState } from "@/lib/store";
import type { QuizAttempt } from "@/lib/careerData";
import type { SrsCard } from "@/lib/srs";
import { useCloudState } from "@/hooks/useCloudState";
import { countDone, courseCompletion, type CourseProgress } from "@/lib/courseProgress";
import { useModules } from "@/lib/moduleRegistry";

export function formatDuration(seconds: number) {
  if (!seconds) return "0m";
  const h = Math.floor(seconds / 3600);
  const m = Math.round((seconds % 3600) / 60);
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m`;
  return `${seconds}s`;
}

interface Row {
  id: string;
  title: string;
  seconds: number;
  cards: number;
  totalCards: number;
  srsReviews: number;
  attempts: number;
  firstPct: number | null;
  lastPct: number | null;
  bestPct: number;
  history: number[];
  completion: number;
}

function Sparkline({ values }: { values: number[] }) {
  if (values.length < 2) return <span className="text-[10px] text-muted-foreground">—</span>;
  const w = 64;
  const h = 20;
  const max = 100;
  const pts = values
    .map((v, i) => `${(i / (values.length - 1)) * w},${h - (v / max) * h}`)
    .join(" ");
  return (
    <svg width={w} height={h} className="overflow-visible">
      <polyline points={pts} fill="none" stroke="hsl(var(--primary))" strokeWidth="1.5" />
    </svg>
  );
}

export default function CourseInsightsPanel() {
  const { modules } = useModules();
  const [time] = useCloudState<Record<string, number>>("cmo-kc-time", {});
  const [progress] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const [history] = useCloudState<QuizAttempt[]>("cmo-quiz-history", []);
  const [deck] = useLocalState<SrsCard[]>("cmo-srs-deck", []);
  const [open, setOpen] = useState(true);
  const [sort, setSort] = useState<"time" | "cards" | "attempts" | "trend">("time");

  const rows = useMemo<Row[]>(() => {
    return modules.map((s) => {
      const p = progress[s.id];
      const attempts = [...history]
        .filter((a) => a.sectionId === s.id)
        .sort((a, b) => a.at.localeCompare(b.at));
      const pcts = attempts.map((a) => (a.total ? Math.round((a.score / a.total) * 100) : 0));
      return {
        id: s.id,
        title: s.title,
        seconds: time[s.id] ?? 0,
        cards: countDone(p?.terms ?? [], s.terms.length),
        totalCards: s.terms.length,
        srsReviews: deck.filter((c) => c.sectionId === s.id && c.reps > 0).length,
        attempts: attempts.length,
        firstPct: pcts.length ? pcts[0] : null,
        lastPct: pcts.length ? pcts[pcts.length - 1] : null,
        bestPct: pcts.length ? Math.max(...pcts) : 0,
        history: pcts,
        completion: courseCompletion(s, p),
      };
    });
  }, [time, progress, history, deck]);

  const active = rows.filter((r) => r.seconds > 0 || r.cards > 0 || r.attempts > 0);
  const sorted = [...active].sort((a, b) => {
    if (sort === "cards") return b.cards - a.cards;
    if (sort === "attempts") return b.attempts - a.attempts;
    if (sort === "trend") {
      const d = (r: Row) => (r.lastPct ?? 0) - (r.firstPct ?? 0);
      return d(b) - d(a);
    }
    return b.seconds - a.seconds;
  });

  const totals = {
    seconds: rows.reduce((a, r) => a + r.seconds, 0),
    cards: rows.reduce((a, r) => a + r.cards, 0),
    attempts: rows.reduce((a, r) => a + r.attempts, 0),
    courses: active.length,
  };

  return (
    <section className="bg-card border border-border rounded-xl overflow-hidden">
      <button
        onClick={() => setOpen((o) => !o)}
        className="w-full flex items-center gap-3 p-4 sm:p-5 text-left"
      >
        <TrendingUp className="w-5 h-5 text-primary shrink-0" />
        <div className="min-w-0">
          <h3 className="font-display font-bold text-sm sm:text-base">Course Insights</h3>
          <p className="text-[11px] sm:text-xs text-muted-foreground truncate">
            Time spent, cards studied, quiz attempts & improvement per course
          </p>
        </div>
        <ChevronDown className={cn("w-4 h-4 ml-auto shrink-0 text-muted-foreground transition-transform", open && "rotate-180")} />
      </button>

      {open && (
        <div className="px-4 sm:px-5 pb-5 space-y-4">
          {/* Totals */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3">
            {[
              { icon: Clock, label: "Study time", value: formatDuration(totals.seconds) },
              { icon: Layers, label: "Cards studied", value: String(totals.cards) },
              { icon: Brain, label: "Quiz attempts", value: String(totals.attempts) },
              { icon: TrendingUp, label: "Courses touched", value: `${totals.courses}/${modules.length}` },
            ].map((s) => (
              <div key={s.label} className="bg-secondary/40 border border-border rounded-lg p-3">
                <s.icon className="w-4 h-4 text-primary mb-1.5" />
                <p className="text-lg font-display font-bold leading-none">{s.value}</p>
                <p className="text-[10px] text-muted-foreground mt-1">{s.label}</p>
              </div>
            ))}
          </div>

          {/* Sort */}
          <div className="flex gap-2 overflow-x-auto -mx-4 px-4 sm:mx-0 sm:px-0 pb-1">
            {([
              { id: "time", label: "Most time" },
              { id: "cards", label: "Most cards" },
              { id: "attempts", label: "Most quizzes" },
              { id: "trend", label: "Best improvement" },
            ] as const).map((o) => (
              <button
                key={o.id}
                onClick={() => setSort(o.id)}
                className={cn(
                  "shrink-0 px-3 py-1.5 rounded-lg text-[11px] font-medium transition-all",
                  sort === o.id ? "gradient-gold text-primary-foreground" : "bg-secondary text-muted-foreground hover:text-foreground"
                )}
              >
                {o.label}
              </button>
            ))}
          </div>

          {sorted.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No study activity yet. Open a course, reveal flashcards, or take a self-test and your insights appear here.
            </p>
          ) : (
            <div className="space-y-2">
              {sorted.map((r) => {
                const delta = r.firstPct !== null && r.lastPct !== null ? r.lastPct - r.firstPct : null;
                const Trend = delta === null || delta === 0 ? Minus : delta > 0 ? TrendingUp : TrendingDown;
                return (
                  <div key={r.id} className="bg-secondary/30 border border-border rounded-lg p-3 sm:p-4">
                    <div className="flex items-start gap-2">
                      <p className="font-medium text-sm leading-snug">{r.title}</p>
                      <span className="ml-auto shrink-0 text-[10px] px-2 py-0.5 rounded-full bg-primary/15 text-primary font-semibold">
                        {r.completion}%
                      </span>
                    </div>
                    <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-x-3 gap-y-2 text-[11px]">
                      <div>
                        <p className="text-muted-foreground">Time spent</p>
                        <p className="font-semibold text-sm">{formatDuration(r.seconds)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Cards studied</p>
                        <p className="font-semibold text-sm">
                          {r.cards}/{r.totalCards}
                          {r.srsReviews > 0 && <span className="text-muted-foreground font-normal"> · {r.srsReviews} SRS</span>}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Quiz attempts</p>
                        <p className="font-semibold text-sm">
                          {r.attempts}
                          {r.attempts > 0 && <span className="text-muted-foreground font-normal"> · best {r.bestPct}%</span>}
                        </p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Improvement</p>
                        <div className="flex items-center gap-1.5">
                          <Trend
                            className={cn(
                              "w-3.5 h-3.5",
                              delta === null || delta === 0 ? "text-muted-foreground" : delta > 0 ? "text-green-700" : "text-destructive"
                            )}
                          />
                          <span
                            className={cn(
                              "font-semibold text-sm",
                              delta === null || delta === 0 ? "text-muted-foreground" : delta > 0 ? "text-green-700" : "text-destructive"
                            )}
                          >
                            {delta === null ? "—" : `${delta > 0 ? "+" : ""}${delta}%`}
                          </span>
                          <span className="ml-auto">
                            <Sparkline values={r.history} />
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
