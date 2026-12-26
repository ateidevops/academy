import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, Clock } from "lucide-react";
import LessonBody from "@/components/LessonBody";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import WeekProject from "@/components/WeekProject";
import WeekQuiz from "@/components/WeekQuiz";
import { useAuth } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import { useModules } from "@/lib/moduleRegistry";
import { PROGRAM_WEEKS } from "@/lib/program";
import { emptyWeek, programCompletion, PROGRAM_STATE_KEY, weekCompletion, weekParts, type ProgramProgress, type WeekProgress } from "@/lib/programProgress";
import { cn } from "@/lib/utils";

export default function ProgramWeekPage() {
  const { week: param } = useParams<{ week: string }>();
  const { user } = useAuth();
  const { modules } = useModules();
  const [progress, setProgress] = useCloudState<ProgramProgress>(PROGRAM_STATE_KEY, {});
  const week = PROGRAM_WEEKS.find((w) => String(w.week) === param);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (week) document.title = `Week ${week.week}: ${week.title} | Atei DevOps Academy`;
  }, [week]);

  if (!week) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-muted-foreground">The program has {PROGRAM_WEEKS.length} weeks, and this isn't one of them.</p>
        <Link to="/program" className="text-sm font-semibold text-primary underline">See the program</Link>
      </div>
    );
  }

  const mine = progress[week.week] ?? emptyWeek();
  const parts = weekParts(week, mine);
  const pct = weekCompletion(week, mine);
  const { weeksDone } = programCompletion(PROGRAM_WEEKS, progress);
  const previous = PROGRAM_WEEKS.find((w) => w.week === week.week - 1);
  const next = PROGRAM_WEEKS.find((w) => w.week === week.week + 1);
  const deeper = week.goDeeper.map((id) => modules.find((m) => m.id === id)).filter((m) => m !== undefined);

  const update = (fn: (w: WeekProgress) => WeekProgress) =>
    setProgress((prev) => ({ ...prev, [week.week]: fn(prev[week.week] ?? emptyWeek()) }));

  const steps = [
    ...week.lessons.map((l, i) => ({ href: `#lesson-${i + 1}`, label: l.title, done: mine.lessons.includes(i) })),
    { href: "#project", label: "Project", done: parts.projectDone },
    { href: "#quiz", label: "Quiz", done: parts.quizPassed },
  ];

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-10 sm:px-6">
        <Link to="/program" className="inline-flex items-center gap-2 text-sm font-semibold text-primary">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> 12-week program
        </Link>
        <h1 className="mt-5 max-w-3xl font-display text-4xl font-extrabold leading-[1.05] sm:text-5xl">
          Week {week.week}: {week.title}
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-muted-foreground">{week.summary}</p>

        <div className="mt-10 grid gap-8 lg:grid-cols-[17rem_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <nav aria-label="This week" className="rounded-3xl bg-card p-5 pop-sm">
              <div className="flex items-center gap-3">
                <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Week progress">
                  <div className={cn("h-full", pct === 100 ? "bg-pop-mint" : "bg-pop-blue")} style={{ width: `${pct}%` }} />
                </div>
                <span className="text-sm font-bold">{pct}%</span>
              </div>
              <ol className="mt-4 space-y-1">
                {steps.map((s) => (
                  <li key={s.href}>
                    <a href={s.href} className="flex items-start gap-3 rounded-xl px-2 py-2 text-sm leading-5 hover:bg-secondary">
                      <span className={cn("mt-px flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 border-ink", s.done ? "bg-pop-mint" : "bg-card")}>
                        {s.done && <Check className="h-3 w-3 text-ink" strokeWidth={3} aria-hidden="true" />}
                      </span>
                      <span>{s.label}{s.done && <span className="sr-only"> (done)</span>}</span>
                    </a>
                  </li>
                ))}
              </ol>
              {!user && (
                <p className="mt-4 border-t-2 border-dashed border-border pt-4 text-xs leading-5 text-muted-foreground">
                  <Link to="/auth" className="font-semibold text-primary underline">Sign in</Link> to save your progress and earn the certificate.
                </p>
              )}
            </nav>
          </aside>

          <div className="min-w-0 space-y-6">
            <section className="rounded-3xl bg-pop-yellow p-6 text-ink pop-sm">
              <h2 className="font-display text-lg font-bold">By the end of this week you can</h2>
              <ul className="mt-3 space-y-2 text-sm leading-6">
                {week.outcomes.map((o) => (
                  <li key={o} className="flex gap-2"><Check className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" /> {o}</li>
                ))}
              </ul>
            </section>

            {week.lessons.map((lesson, i) => {
              const done = mine.lessons.includes(i);
              return (
                <article key={lesson.title} id={`lesson-${i + 1}`} className="scroll-mt-24 rounded-3xl bg-card p-6 pop-sm sm:p-8">
                  <h2 className="font-display text-2xl font-extrabold leading-tight">{lesson.title}</h2>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="h-3.5 w-3.5" aria-hidden="true" /> Lesson {i + 1}, about {lesson.minutes} minutes with the exercises
                  </p>
                  <div className="mt-6"><LessonBody>{lesson.body}</LessonBody></div>
                  <button
                    type="button"
                    aria-pressed={done}
                    onClick={() => update((w) => ({ ...w, lessons: w.lessons.includes(i) ? w.lessons.filter((l) => l !== i) : [...w.lessons, i] }))}
                    className={cn("mt-7 inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold pop-sm pop-press", done ? "bg-pop-mint text-ink" : "bg-card")}
                  >
                    {done && <Check className="h-4 w-4" aria-hidden="true" />} {done ? "Lesson done" : "Mark lesson as done"}
                  </button>
                </article>
              );
            })}

            <section id="project" className="scroll-mt-24 rounded-3xl bg-card p-6 pop-sm sm:p-8">
              <h2 className="mb-5 font-display text-2xl font-extrabold">Project</h2>
              <WeekProject key={week.week} week={week} saved={mine.project} onSave={(project) => update((w) => ({ ...w, project }))} />
            </section>

            <section id="quiz" className="scroll-mt-24 rounded-3xl bg-card p-6 pop-sm sm:p-8">
              <h2 className="mb-3 font-display text-2xl font-extrabold">Quiz</h2>
              <WeekQuiz key={week.week} week={week} best={mine.quizBest} onScore={(score) => update((w) => ({ ...w, quizBest: Math.max(w.quizBest, score) }))} />
            </section>

            {deeper.length > 0 && (
              <section className="px-1">
                <h2 className="font-display text-lg font-bold">Go deeper</h2>
                <ul className="mt-3 flex flex-wrap gap-3">
                  {deeper.map((m) => (
                    <li key={m.id}><Link to={`/course/${m.id}`} className="inline-block rounded-full bg-card px-4 py-2 text-sm font-semibold pop-sm pop-press">{m.title}</Link></li>
                  ))}
                </ul>
              </section>
            )}

            <nav aria-label="Other weeks" className="flex flex-wrap items-center justify-between gap-3 border-t-2 border-dashed border-border pt-6">
              {previous ? <Link to={`/program/week/${previous.week}`} className="text-sm font-semibold text-primary">Week {previous.week}</Link> : <span />}
              {weeksDone === PROGRAM_WEEKS.length ? (
                <Link to="/program#certificate" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                  Get your certificate <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : next ? (
                <Link to={`/program/week/${next.week}`} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                  Week {next.week}: {next.title} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              ) : (
                <Link to="/program" className="text-sm font-semibold text-primary">See which weeks are left</Link>
              )}
            </nav>
          </div>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
