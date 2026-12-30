import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Check, CheckCircle2, X, XCircle } from "lucide-react";
import logo from "@/assets/atei-mark.png";
import { DoodleStar, Sparkle, Squiggle } from "@/components/Doodles";
import { useAuth } from "@/hooks/useAuth";
import { useVisibleTimer } from "@/hooks/useStudyTimer";
import { EXERCISES, GOALS, LEVELS, recommendCourse, TOPICS, WEEKLY_GOALS } from "@/lib/firstLessons";
import { joinLink } from "@/lib/joinLink";
import { courseMinutes, formatMinutes } from "@/lib/learningItems";
import { lessonVideo } from "@/lib/lessonVideos";
import { useModules } from "@/lib/moduleRegistry";
import type { CourseSection } from "@/lib/specializationCourses";
import { hasAnswers, trackTrialStep, useTrial, type Trial } from "@/lib/trial";
import { cn } from "@/lib/utils";

const STEPS = ["goal", "level", "topic", "time", "plan", "lesson", "exercise", "done"] as const;
type Step = (typeof STEPS)[number];

/** The furthest step someone may open with what they have done so far. */
function reached(t: Trial): Step {
  if (!t.goal) return "goal";
  if (!t.level) return "level";
  if (!t.topic) return "topic";
  if (!t.minutes) return "time";
  if (t.finishedAt) return "done";
  return t.course ? "exercise" : "plan";
}

const solid = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-7 py-3 text-base font-semibold text-primary-foreground pop pop-press";
const quiet = "inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-card px-7 py-3 text-base font-semibold pop pop-press";

/** Four questions, a course that fits, and one free lesson. Everything else needs a free account. */
export default function Start() {
  const { user, loading } = useAuth();
  const { modules, isLoading } = useModules();
  const [params, setParams] = useSearchParams();
  const [trial, update] = useTrial();
  const member = Boolean(user?.email_confirmed_at);

  const asked = STEPS.find((s) => s === params.get("step"));
  const furthest = reached(trial);
  // Someone who comes back carries on where they stopped, and nobody can jump ahead.
  const resumeAt = furthest === "exercise" ? "lesson" : furthest;
  const step: Step = asked && STEPS.indexOf(asked) <= STEPS.indexOf(furthest) ? asked : resumeAt;
  const index = STEPS.indexOf(step);

  const go = (next: Step) => setParams({ step: next });
  const track = (s: Parameters<typeof trackTrialStep>[1]) => {
    if (!member) trackTrialStep(trial.visit, s);
  };

  useEffect(() => {
    document.title = "Start learning | Atei Devops Academy";
  }, []);
  useEffect(() => {
    if (!loading && !member) trackTrialStep(trial.visit, "opened");
  }, [loading, member, trial.visit]);

  // Each step is a new screen: go to its top, and let screen readers begin at its heading.
  const main = useRef<HTMLElement>(null);
  const shown = useRef<Step | null>(null);
  useEffect(() => {
    if (shown.current && shown.current !== step) {
      window.scrollTo({ top: 0, behavior: "instant" });
      main.current?.querySelector<HTMLElement>("h1")?.focus();
    }
    shown.current = step;
  }, [step]);

  useVisibleTimer(
    useCallback((seconds) => update((t) => ({ seconds: (t.seconds ?? 0) + seconds })), [update]),
    (step === "lesson" || step === "exercise") && !trial.finishedAt,
  );

  const waiting = loading || isLoading;
  const picked = hasAnswers(trial) ? recommendCourse(trial.goal, trial.level, trial.topic, modules) : undefined;
  const opened = modules.find((m) => m.id === trial.course);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <header className="mx-auto flex w-full max-w-3xl items-center gap-4 px-4 py-4 sm:px-6">
        {index > 0 && step !== "done" ? (
          <button type="button" aria-label="Back" onClick={() => go(STEPS[index - 1])} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-secondary"><ArrowLeft className="h-5 w-5" aria-hidden="true" /></button>
        ) : (
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-card pop-sm"><img src={logo} alt="Atei Devops Academy" className="h-8 w-8 object-contain" /></span>
        )}
        <div role="progressbar" aria-label="Your progress" aria-valuenow={index + 1} aria-valuemin={1} aria-valuemax={STEPS.length} className="h-4 flex-1 overflow-hidden rounded-full border-2 border-ink bg-card">
          <div className="h-full bg-pop-mint transition-all duration-500" style={{ width: `${((index + 1) / STEPS.length) * 100}%` }} />
        </div>
        <Link to={member ? "/app" : "/"} aria-label="Close" className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-secondary"><X className="h-5 w-5" aria-hidden="true" /></Link>
      </header>

      <main ref={main} className="mx-auto w-full max-w-3xl flex-1 px-4 pb-16 pt-6 sm:px-6 sm:pt-10">
        {step === "goal" && (
          <Question title="What do you want marketing skills for?">
            {GOALS.map((g) => <Choice key={g.id} label={g.label} note={g.note} chosen={trial.goal === g.id} onChoose={() => { update(() => ({ goal: g.id })); track("goal"); go("level"); }} />)}
          </Question>
        )}
        {step === "level" && (
          <Question title="How much do you know already?">
            {LEVELS.map((l) => <Choice key={l.id} label={l.label} note={l.note} chosen={trial.level === l.id} onChoose={() => { update(() => ({ level: l.id })); track("level"); go("topic"); }} />)}
          </Question>
        )}
        {step === "topic" && (
          <Question title="What would you like to learn first?" wide>
            {TOPICS.map((t) => <Choice key={t.id} label={t.label} chosen={trial.topic === t.id} onChoose={() => { update(() => ({ topic: t.id })); track("topic"); go("time"); }} />)}
          </Question>
        )}
        {step === "time" && (
          <Question title="How much time can you give it?" intro="Pick a goal you can keep on a busy week. You can change it later." wide>
            {WEEKLY_GOALS.map((w) => <Choice key={w.minutes} label={w.label} note={w.note} chosen={trial.minutes === w.minutes} onChoose={() => { update(() => ({ minutes: w.minutes })); track("time"); go("plan"); }} />)}
          </Question>
        )}
        {index >= STEPS.indexOf("plan") && waiting && <p className="text-muted-foreground">Finding your course…</p>}
        {step === "plan" && !waiting && picked && hasAnswers(trial) && (
          <PlanScreen
            course={picked}
            reason={`You want ${GOALS.find((g) => g.id === trial.goal)!.because}, and ${trial.level === "new" ? "you're starting fresh" : "you have some experience"}. Begin with this course.`}
            minutes={trial.minutes}
          >
            {member ? (
              <>
                <Link to={`/course/${picked.id}`} onClick={() => update(() => ({ course: picked.id }))} className={solid}>Open the course <ArrowRight className="h-5 w-5" aria-hidden="true" /></Link>
                <Link to="/app" onClick={() => update(() => ({ course: picked.id }))} className={quiet}>Go to Home</Link>
              </>
            ) : trial.course && trial.course !== picked.id ? (
              <div>
                <p className="mb-5 max-w-lg leading-7">Your free lesson is {opened?.title ?? "already open"}. Join with a free account to study this course too.</p>
                <div className="flex flex-wrap gap-4">
                  <Link to={joinLink(`/course/${picked.id}`)} className={solid}>Join free</Link>
                  {opened && <button type="button" onClick={() => go(trial.finishedAt ? "done" : "lesson")} className={quiet}>Back to my lesson</button>}
                </div>
              </div>
            ) : (
              <button type="button" onClick={() => { update(() => ({ course: picked.id })); track("lesson"); go("lesson"); }} className={solid}>
                {trial.course ? "Continue the lesson" : "Start my first lesson"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
              </button>
            )}
          </PlanScreen>
        )}
        {step === "lesson" && !waiting && (opened ? <Lesson key={opened.id} course={opened} onDone={() => go("exercise")} /> : <Gone />)}
        {step === "exercise" && !waiting && (opened ? (
          <Exercise
            course={opened}
            onFinish={(score, cards) => {
              update((t) => ({ score, cards, finishedAt: t.finishedAt ?? new Date().toISOString() }));
              track("finished");
              go("done");
            }}
          />
        ) : <Gone />)}
        {step === "done" && !waiting && (
          <div>
            <div className="relative inline-flex h-24 w-24 items-center justify-center rounded-3xl bg-pop-mint pop">
              <Check className="h-12 w-12" strokeWidth={3} aria-hidden="true" />
              <Sparkle className="absolute -right-10 -top-6 h-10 w-10 text-pop-pink" />
              <DoodleStar className="absolute -bottom-3 -right-14 h-9 w-9 text-primary" />
            </div>
            <Heading className="mt-10">You finished your first lesson</Heading>
            <p className="mt-4 max-w-xl text-lg leading-8">
              You got {trial.score ?? 0} of {EXERCISES[trial.course ?? ""]?.length ?? 3} right. {opened && `Finish ${opened.title} and pass its quiz to earn a certificate with your name on it.`}
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              {member ? <Link to="/app" className={solid}>Go to Home</Link> : <Link to={joinLink()} className={solid}>Save your progress</Link>}
              <button type="button" onClick={() => go("lesson")} className={quiet}>See the lesson again</button>
            </div>
            {!member && <p className="mt-6 max-w-xl text-sm leading-6 text-muted-foreground">The account is free. It keeps this lesson and your weekly goal, and opens every other course.</p>}
          </div>
        )}
      </main>
    </div>
  );
}

function Heading({ children, className }: { children: ReactNode; className?: string }) {
  return <h1 tabIndex={-1} className={cn("max-w-2xl font-display text-4xl font-extrabold leading-[1.05] tracking-[-0.03em] outline-none sm:text-5xl", className)}>{children}</h1>;
}

function Question({ title, intro, wide, children }: { title: string; intro?: string; wide?: boolean; children: ReactNode }) {
  return (
    <div>
      <Heading>{title}</Heading>
      {intro && <p className="mt-4 text-base leading-7 text-muted-foreground">{intro}</p>}
      <div className={cn("mt-8 grid gap-4", wide && "sm:grid-cols-2")}>{children}</div>
    </div>
  );
}

function Choice({ label, note, chosen, onChoose }: { label: string; note?: string; chosen: boolean; onChoose: () => void }) {
  return (
    <button type="button" aria-pressed={chosen} onClick={onChoose} className={cn("flex min-h-[4.5rem] w-full items-center justify-between gap-4 rounded-3xl px-5 py-4 text-left text-ink pop pop-press", chosen ? "bg-pop-yellow" : "bg-card")}>
      <span>
        <span className="block font-display text-lg font-bold leading-snug">{label}</span>
        {note && <span className="mt-0.5 block text-sm">{note}</span>}
      </span>
      {chosen && <Check className="h-5 w-5 shrink-0" strokeWidth={3} aria-hidden="true" />}
    </button>
  );
}

function PlanScreen({ course, reason, minutes, children }: { course: CourseSection; reason: string; minutes: number; children: ReactNode }) {
  const video = lessonVideo(course.id);
  const weeks = Math.max(1, Math.ceil(courseMinutes(course) / minutes));
  return (
    <div>
      <Heading>
        Start with{" "}
        <span className="relative inline-block">
          {course.title}
          <Squiggle className="absolute -bottom-3 left-0 hidden h-4 w-full text-pop-pink sm:block" />
        </span>
      </Heading>
      <p className="mt-8 max-w-xl text-lg leading-8">{reason}</p>
      <div className="mt-8 grid overflow-hidden rounded-3xl bg-card pop sm:grid-cols-2">
        {video && <img src={video.poster} alt="" width={960} height={540} className="aspect-video h-full w-full border-b-2 border-ink object-cover sm:border-b-0 sm:border-r-2" />}
        <div className="p-6">
          <p className="font-semibold leading-6">{course.description}</p>
          <p className="mt-3 text-sm leading-6">The whole course takes about {formatMinutes(courseMinutes(course))}. At your pace that's {weeks === 1 ? "one week" : `about ${weeks} weeks`}.</p>
        </div>
      </div>
      <div className="mt-10 flex flex-wrap gap-4">{children}</div>
    </div>
  );
}

/** The spoken words of the captions file, for people who would rather read or save their data. */
export const captionText = (vtt: string) =>
  vtt.replace(/\r/g, "").split("\n\n").slice(1).map((cue) => cue.split("\n").filter((l) => l && !l.includes("-->") && !/^\d+$/.test(l)).join(" ")).filter(Boolean).join(" ");

function Lesson({ course, onDone }: { course: CourseSection; onDone: () => void }) {
  const video = lessonVideo(course.id);
  const [text, setText] = useState("");
  const [problem, setProblem] = useState(false);

  const read = () => {
    setProblem(false);
    fetch(video!.captions)
      .then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status)))))
      .then((vtt) => setText(captionText(vtt)))
      .catch(() => setProblem(true));
  };

  return (
    <div>
      <Heading className="sm:text-4xl">{video?.title ?? course.title}</Heading>
      <p className="mt-3 text-base leading-7 text-muted-foreground">Watch this two-minute video, then answer three easy questions.</p>
      {video && (
        <>
          {/* Nothing downloads until the visitor presses play, to save mobile data. */}
          <video controls playsInline preload="none" poster={video.poster} aria-label={video.title} className="mt-6 aspect-video w-full rounded-3xl bg-muted pop">
            <source src={video.src} type="video/mp4" />
            <track kind="captions" src={video.captions} srcLang="en" label="English" />
          </video>
          {text ? (
            <div className="mt-6 rounded-3xl bg-card p-6 pop-sm"><p className="max-w-[65ch] leading-8">{text}</p></div>
          ) : (
            <button type="button" onClick={read} className="mt-5 min-h-11 text-sm font-semibold text-primary underline underline-offset-4">Read it instead</button>
          )}
          {problem && <p role="alert" className="mt-2 text-sm">The text didn't load. Check your connection and try again.</p>}
        </>
      )}
      <div className="mt-8"><button type="button" onClick={onDone} className={solid}>Go to the questions <ArrowRight className="h-5 w-5" aria-hidden="true" /></button></div>
    </div>
  );
}

function Exercise({ course, onFinish }: { course: CourseSection; onFinish: (score: number, cards: number[]) => void }) {
  const questions = EXERCISES[course.id] ?? [];
  const [at, setAt] = useState(0);
  const [chosen, setChosen] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const title = useRef<HTMLHeadingElement>(null);
  const next = useRef<HTMLButtonElement>(null);
  const question = questions[at];

  useEffect(() => {
    if (at > 0) title.current?.focus();
  }, [at]);
  useEffect(() => {
    if (chosen !== null) next.current?.focus();
  }, [chosen]);

  if (!question) return <Gone />;
  const answered = chosen !== null;
  const right = chosen === question.correct;
  const cardOf = (q: (typeof questions)[number]) => course.terms.findIndex((t) => t.question === q.card);
  const card = course.terms[cardOf(question)];

  return (
    <div>
      <p className="text-sm font-semibold text-muted-foreground">Question {at + 1} of {questions.length}</p>
      <h1 ref={title} tabIndex={-1} className="mt-3 max-w-2xl font-display text-3xl font-extrabold leading-tight outline-none sm:text-4xl">{question.q}</h1>
      <div className="mt-8 grid gap-4">
        {question.options.map((option, i) => {
          const isRight = answered && i === question.correct;
          const isWrong = chosen === i && !right;
          return (
            <button
              key={option}
              type="button"
              disabled={answered}
              aria-pressed={chosen === i}
              onClick={() => {
                setChosen(i);
                if (i === question.correct) setScore((s) => s + 1);
              }}
              className={cn("flex min-h-[3.75rem] w-full items-center justify-between gap-4 rounded-3xl px-5 py-4 text-left text-base font-semibold text-ink pop", !answered && "pop-press", isRight ? "bg-pop-mint" : isWrong ? "bg-destructive/15" : "bg-card")}
            >
              {option}
              {isRight && <CheckCircle2 className="h-6 w-6 shrink-0" aria-label="Right answer" />}
              {isWrong && <XCircle className="h-6 w-6 shrink-0 text-destructive" aria-label="Wrong answer" />}
            </button>
          );
        })}
      </div>
      <div aria-live="polite">
        {answered && (
          <div className="mt-8 rounded-3xl bg-card p-6 pop-sm">
            <p className="font-display text-xl font-bold">{right ? "That's right" : "Not quite"}</p>
            <p className="mt-2 leading-7">{question.why}</p>
            {card && (
              <div className="mt-4 rounded-2xl bg-secondary p-4 text-sm leading-6">
                <p className="font-bold">Flashcard: {card.question}</p>
                <p className="mt-1">{card.answer}</p>
              </div>
            )}
          </div>
        )}
      </div>
      {answered && (
        <button
          ref={next}
          type="button"
          onClick={() => {
            if (at + 1 < questions.length) {
              setAt(at + 1);
              setChosen(null);
            } else onFinish(score, questions.map(cardOf).filter((i) => i >= 0));
          }}
          className={cn(solid, "mt-8")}
        >
          {at + 1 < questions.length ? "Next question" : "Finish the lesson"} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
}

/** For a course that was hidden after the visitor opened it. */
function Gone() {
  return (
    <div>
      <Heading>This lesson isn't available any more</Heading>
      <Link to={joinLink()} className={cn(solid, "mt-8")}>Join free to see every course</Link>
    </div>
  );
}
