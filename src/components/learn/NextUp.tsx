import { Link } from "react-router-dom";
import { ArrowRight, Flame } from "lucide-react";
import FirstWeek from "@/components/learn/FirstWeek";
import { panel, primaryButton, secondaryButton } from "@/components/learn/styles";
import { useCloudState } from "@/hooks/useCloudState";
import { useLearning } from "@/hooks/useLearning";
import { usePlan } from "@/hooks/useTrialCarryOver";
import { COURSE_STATE_KEY, type CourseProgress } from "@/lib/courseProgress";
import { WEEKLY_GOALS } from "@/lib/firstLessons";
import { firstCourse } from "@/lib/firstWeek";
import { timeLeft, type LearningItem } from "@/lib/learningItems";
import { markReached, minutesThisWeek, NO_STUDY, STUDY_WEEK_KEY, weekStreak, type StudyWeek } from "@/lib/studyWeek";
import { cn } from "@/lib/utils";

/** The unfinished course they started last, then the course picked for them, then the program if they began it. */
export function nextItem(courses: LearningItem[], program: LearningItem, progress: Record<string, CourseProgress>, picked?: string): LearningItem | undefined {
  const open = courses.filter((c) => c.pct < 100);
  const started = open.filter((c) => progress[c.id]?.startedAt).sort((a, b) => progress[b.id].startedAt!.localeCompare(progress[a.id].startedAt!));
  return started[0] ?? open.find((c) => c.id === picked) ?? (program.started && program.pct < 100 ? program : undefined);
}

/** The first thing on Home: what to study next, and how the week is going. */
export default function NextUp() {
  const { courses, program, modules, certificates } = useLearning();
  const [progress] = useCloudState<Record<string, CourseProgress>>(COURSE_STATE_KEY, {});
  const [week, setWeek] = useCloudState<StudyWeek>(STUDY_WEEK_KEY, NO_STUDY);
  const { plan, setPlan, synced } = usePlan();
  const next = nextItem(courses, program, progress, plan?.course);

  // Wait for the saved answers, so that nobody is asked twice.
  if (!synced && !plan) return null;
  if (!next && !plan) return <div className="mt-6"><Questions /></div>;

  const minutes = minutesThisWeek(week);
  const streak = weekStreak(week);
  // The list is for people without a certificate, so wait until we know.
  const isNew = !certificates.isLoading && !certificates.error && certificates.list.length === 0;
  const first = isNew ? firstCourse(courses, next) : undefined;
  const course = modules.find((m) => m.id === first?.id);
  return (
    <>
    <div className="mt-6 grid gap-4 lg:grid-cols-[1.6fr_1fr]">
      {next ? (
        <section aria-label="Your next lesson" className="flex flex-col justify-between gap-6 rounded-2xl bg-primary p-6 text-primary-foreground sm:flex-row sm:items-center">
          <div className="min-w-0">
            <p className="text-sm">Your next lesson</p>
            <h2 className="mt-1 text-2xl font-bold">{next.title}</h2>
            <p className="mt-2 text-sm">{next.pct >= 5 ? `${next.pct}% done, about ${timeLeft(next)} left` : next.started ? `You've begun. About ${timeLeft(next)} left` : `About ${timeLeft(next)}`}</p>
          </div>
          <Link to={next.href} className="inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-white px-6 text-sm font-semibold text-ink hover:bg-white/90 focus-visible:outline-white">
            {next.started ? "Continue" : "Start"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>
      ) : (
        <section className={cn(panel, "flex flex-wrap items-center justify-between gap-4 p-6 shadow-none")}>
          <h2 className="text-xl font-bold">You finished your course. Pick the next one.</h2>
          <Link to="/app/courses" className={primaryButton}>See all courses</Link>
        </section>
      )}
      {plan ? (
        <section className={cn(panel, "p-6 shadow-none")}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-bold">This week</h2>
            <select
              aria-label="Weekly goal"
              value={plan.minutes}
              onChange={(e) => {
                const goal = Number(e.target.value);
                setPlan({ ...plan, minutes: goal });
                setWeek((prev) => markReached(prev, goal));
              }}
              className="rounded-lg border border-input bg-card px-2 py-1.5 text-sm"
            >
              {WEEKLY_GOALS.map((g) => <option key={g.minutes} value={g.minutes}>{g.label}</option>)}
            </select>
          </div>
          <div role="progressbar" aria-label="Minutes studied this week" aria-valuenow={Math.min(minutes, plan.minutes)} aria-valuemin={0} aria-valuemax={plan.minutes} className="mt-5 h-3 overflow-hidden rounded-full bg-muted">
            <div className="h-full rounded-full bg-success transition-all" style={{ width: `${Math.min(100, (minutes / plan.minutes) * 100)}%` }} />
          </div>
          <p className="mt-3 text-sm">{minutes >= plan.minutes ? `Goal reached. You studied ${minutes} minutes.` : `${minutes} of ${plan.minutes} minutes studied`}</p>
          <p className="mt-3 flex items-center gap-2 border-t border-border pt-3 text-sm">
            <Flame className={cn("h-5 w-5 shrink-0", streak.weeks > 0 ? "fill-[hsl(var(--pop-yellow))] text-ink" : "text-muted-foreground")} aria-hidden="true" />
            <span>{streakText(streak)}</span>
          </p>
        </section>
      ) : (
        <Questions />
      )}
    </div>
    {course && <FirstWeek course={course} progress={progress[course.id]} />}
    </>
  );
}

function streakText({ weeks, thisWeek }: { weeks: number; thisWeek: boolean }) {
  if (weeks === 0) return "Reach your goal by Sunday to start a weekly streak.";
  const now = weeks === 1 ? "1 week streak." : `${weeks} weeks in a row.`;
  return <><strong>{now}</strong> {thisWeek ? "Come back next week to keep it." : `Reach your goal by Sunday to make it ${weeks + 1}.`}</>;
}

function Questions() {
  return (
    <section className={cn(panel, "flex flex-wrap items-center justify-between gap-4 p-6 shadow-none")}>
      <div>
        <h2 className="font-bold">Set a weekly goal</h2>
        <p className="mt-1 text-sm text-muted-foreground">Answer four quick questions and we'll suggest where to start.</p>
      </div>
      <Link to="/start" className={secondaryButton}>Answer them</Link>
    </section>
  );
}
