import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, CheckCircle2, CircleDashed, PlayCircle } from "lucide-react";
import { cn } from "@/lib/utils";
import ProgramCard from "@/components/ProgramCard";
import { useModules } from "@/lib/moduleRegistry";
import { useCloudState } from "@/hooks/useCloudState";
import type { QuizAttempt } from "@/lib/careerData";
import { courseCompletion, emptyProgress, type CourseProgress } from "@/components/KnowledgeCenterView";

type Status = "in-progress" | "not-started" | "completed";

const FILTERS: { id: Status | "all"; label: string }[] = [
  { id: "in-progress", label: "In progress" },
  { id: "not-started", label: "Not started" },
  { id: "completed", label: "Completed" },
  { id: "all", label: "All courses" },
];

const STATUS_STYLE: Record<Status, { label: string; chip: string; icon: typeof PlayCircle }> = {
  "in-progress": { label: "In progress", chip: "bg-pop-yellow", icon: PlayCircle },
  "not-started": { label: "Not started", chip: "bg-secondary", icon: CircleDashed },
  completed: { label: "Completed", chip: "bg-pop-mint", icon: CheckCircle2 },
};

function statusOf(pct: number): Status {
  return pct >= 100 ? "completed" : pct > 0 ? "in-progress" : "not-started";
}

function formatDate(iso?: string) {
  return iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "";
}

/** The learner's own view of every course: what's started, what's done and what to do next. */
export default function MyCoursesView() {
  const { modules } = useModules();
  const [progress] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const [quizHistory] = useCloudState<QuizAttempt[]>("cmo-quiz-history", []);

  const rows = useMemo(
    () =>
      modules.map((m) => {
        const p = progress[m.id] ?? emptyProgress();
        const pct = courseCompletion(m, p);
        return { module: m, p, pct, status: statusOf(pct) };
      }),
    [modules, progress],
  );

  const counts = {
    "in-progress": rows.filter((r) => r.status === "in-progress").length,
    "not-started": rows.filter((r) => r.status === "not-started").length,
    completed: rows.filter((r) => r.status === "completed").length,
    all: rows.length,
  };
  const [filter, setFilter] = useState<Status | "all">(counts["in-progress"] > 0 ? "in-progress" : "all");
  const shown = filter === "all" ? rows : rows.filter((r) => r.status === filter);
  const overall = rows.length ? Math.round(rows.reduce((a, r) => a + r.pct, 0) / rows.length) : 0;
  const recentQuizzes = [...quizHistory].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">My courses</h1>
        <p className="mt-2 text-sm text-muted-foreground">Track every course you've started, and see what's left in each.</p>
      </header>

      <ProgramCard />

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Summary">
        <SummaryTile tone="bg-pop-blue text-white" value={`${overall}%`} label="Across all courses" />
        <SummaryTile tone="bg-pop-yellow" value={counts["in-progress"]} label="Courses in progress" />
        <SummaryTile tone="bg-pop-mint" value={counts.completed} label="Courses completed" icon />
      </section>

      <section>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Filter courses">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              aria-pressed={filter === f.id}
              onClick={() => setFilter(f.id)}
              className={cn(
                "inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold pop-sm",
                filter === f.id ? "bg-ink text-background" : "bg-card hover:bg-secondary",
              )}
            >
              {f.label}
              <span className={cn("rounded-full px-2 py-0.5 text-[11px]", filter === f.id ? "bg-pop-yellow text-ink" : "bg-secondary")}>{counts[f.id]}</span>
            </button>
          ))}
        </div>

        {shown.length === 0 ? (
          <div className="mt-6 rounded-3xl border-2 border-dashed border-ink bg-card p-8 text-center">
            <p className="font-display text-lg font-bold">
              {filter === "completed" ? "No completed courses yet" : filter === "in-progress" ? "You haven't started a course yet" : "Nothing here"}
            </p>
            <p className="mt-1 text-sm text-muted-foreground">Open any course and read the lesson to start tracking it here.</p>
            <button type="button" onClick={() => setFilter("all")} className="mt-4 rounded-full bg-card px-5 py-2.5 text-sm font-semibold pop-sm pop-press">
              Show all courses
            </button>
          </div>
        ) : (
          <ul className="mt-6 space-y-3">
            {shown.map(({ module: m, p, pct, status }) => {
              const style = STATUS_STYLE[status];
              return (
                <li key={m.id} className="rounded-3xl bg-card p-5 pop-sm">
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={cn("inline-flex items-center gap-1 rounded-full border-2 border-ink px-2.5 py-0.5 text-xs font-semibold", style.chip)}>
                          <style.icon className="h-3.5 w-3.5" aria-hidden="true" /> {style.label}
                        </span>
                        {p.completedAt && <span className="text-xs text-muted-foreground">Finished {formatDate(p.completedAt)}</span>}
                        {!p.completedAt && p.startedAt && <span className="text-xs text-muted-foreground">Started {formatDate(p.startedAt)}</span>}
                      </div>
                      <h2 className="mt-2 font-display text-lg font-bold leading-snug">{m.title}</h2>
                      <div className="mt-3 flex items-center gap-3">
                        <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${m.title} progress`}>
                          <div className={cn("h-full", status === "completed" ? "bg-pop-mint" : "bg-pop-blue")} style={{ width: `${pct}%` }} />
                        </div>
                        <span className="w-10 text-right text-sm font-bold">{pct}%</span>
                      </div>
                      <dl className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
                        <Stat label="Lesson" value={p.notesRead ? "Read" : "Not read"} />
                        <Stat label="Flashcards" value={`${Math.min(p.terms.length, m.terms.length)}/${m.terms.length}`} />
                        <Stat label="Case studies" value={`${Math.min(p.cases.length, m.caseStudies.length)}/${m.caseStudies.length}`} />
                        <Stat label="Best quiz" value={`${Math.min(p.quizBest, m.quiz.length)}/${m.quiz.length}`} />
                      </dl>
                    </div>
                    <Link
                      to={`/course/${m.id}`}
                      className={cn(
                        "inline-flex shrink-0 items-center justify-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold pop-sm pop-press",
                        status === "completed" ? "bg-card" : "bg-primary text-primary-foreground",
                      )}
                    >
                      {status === "completed" ? "Review" : status === "in-progress" ? "Continue" : "Start"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {recentQuizzes.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold">Recent quizzes</h2>
          <ul className="mt-3 divide-y-2 divide-border overflow-hidden rounded-3xl bg-card pop-sm">
            {recentQuizzes.map((q) => (
              <li key={q.id} className="flex items-center justify-between gap-4 px-5 py-3 text-sm">
                <span className="min-w-0 truncate font-medium">{q.sectionTitle}</span>
                <span className="shrink-0 text-muted-foreground">
                  <strong className="text-foreground">{q.score}/{q.total}</strong> on {formatDate(q.at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SummaryTile({ tone, value, label, icon }: { tone: string; value: string | number; label: string; icon?: boolean }) {
  return (
    <div className={cn("rounded-3xl p-5 pop-sm", tone)}>
      <p className="flex items-center gap-2 font-display text-3xl font-extrabold">
        {value} {icon && <Award className="h-6 w-6" aria-hidden="true" />}
      </p>
      <p className="mt-1 text-sm font-medium opacity-80">{label}</p>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-1">
      <dt>{label}:</dt>
      <dd className="font-semibold text-foreground">{value}</dd>
    </div>
  );
}
