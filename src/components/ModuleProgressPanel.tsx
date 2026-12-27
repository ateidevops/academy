import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Brain, ClipboardList, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { useCloudState } from "@/hooks/useCloudState";
import { BUILTIN_MODULES, useModules } from "@/lib/moduleRegistry";
import { CORE_SECTIONS } from "@/lib/coreSections";
import { countDone, courseCompletion, emptyProgress, type CourseProgress } from "@/lib/courseProgress";

type Filter = "all" | "core" | "specialization" | "custom";

const BUILTIN_IDS = new Set(BUILTIN_MODULES.map((m) => m.id));
const CORE_IDS = new Set(CORE_SECTIONS.map((s) => s.id));

export default function ModuleProgressPanel() {
  const { modules } = useModules();
  const [progress] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const [filter, setFilter] = useState<Filter>("all");

  const rows = useMemo(
    () =>
      modules.map((m) => {
        const p = progress[m.id] ?? emptyProgress();
        const kind: Filter = CORE_IDS.has(m.id) ? "core" : BUILTIN_IDS.has(m.id) ? "specialization" : "custom";
        return {
          module: m,
          kind,
          pct: courseCompletion(m, p),
          lessonsDone: p.notesRead ? 1 : 0,
          cards: m.terms.length,
          cardsDone: countDone(p.terms, m.terms.length),
          quiz: m.quiz.length,
          quizBest: Math.min(p.quizBest, m.quiz.length),
        };
      }),
    [modules, progress],
  );

  const shown = filter === "all" ? rows : rows.filter((r) => r.kind === filter);
  const avg = rows.length ? Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length) : 0;
  const completed = rows.filter((r) => r.pct >= 100).length;

  const tabs: { id: Filter; label: string }[] = [
    { id: "all", label: `All (${rows.length})` },
    { id: "core", label: "Core" },
    { id: "specialization", label: "Specializations" },
    { id: "custom", label: "Custom" },
  ];

  return (
    <div className="bg-card border border-border rounded-xl p-5 sm:p-6 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display font-semibold text-sm text-foreground">Module Progress</h3>
          <p className="text-xs text-muted-foreground mt-0.5">
            {avg}% average · {completed}/{rows.length} modules completed
          </p>
        </div>
        <div className="flex gap-1 overflow-x-auto -mx-1 px-1">
          {tabs.map((t) => (
            <button
              key={t.id}
              onClick={() => setFilter(t.id)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-colors",
                filter === t.id ? "bg-primary/15 text-primary" : "text-muted-foreground hover:bg-secondary",
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {shown.length === 0 && <p className="text-xs text-muted-foreground py-4">No modules in this group yet.</p>}

      <div className="space-y-3">
        {shown.map((r) => (
          <Link
            key={r.module.id}
            to={`/course/${r.module.id}`}
            className="block rounded-lg border border-border/70 hover:border-primary/40 transition-colors p-3 sm:p-4 space-y-2.5"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-medium text-foreground truncate">{r.module.title}</p>
                <p className="text-xs text-muted-foreground truncate">{r.module.description || "—"}</p>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <span className="text-sm font-display font-bold text-primary">{r.pct}%</span>
                <ChevronRight className="w-4 h-4 text-muted-foreground" />
              </div>
            </div>

            <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
              <div className="h-full gradient-gold rounded-full transition-all duration-500" style={{ width: `${r.pct}%` }} />
            </div>

            <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-muted-foreground">
              <span className="flex items-center gap-1">
                <BookOpen className="w-3 h-3" /> Lessons {r.lessonsDone}/1
              </span>
              <span className="flex items-center gap-1">
                <Brain className="w-3 h-3" /> Flashcards {r.cardsDone}/{r.cards}
              </span>
              <span className="flex items-center gap-1">
                <ClipboardList className="w-3 h-3" /> Quiz {r.quizBest}/{r.quiz}
              </span>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
