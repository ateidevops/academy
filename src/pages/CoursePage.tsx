import { useEffect, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router-dom";
import { Award, BookOpen, Check, ChevronDown, Eye, EyeOff, FileText, Layers, ListChecks, type LucideIcon } from "lucide-react";
import CourseQuiz from "@/components/learn/CourseQuiz";
import CourseResult from "@/components/learn/CourseResult";
import ItemMenu from "@/components/learn/ItemMenu";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import { useAuth } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import type { QuizAttempt } from "@/lib/careerData";
import { COURSE_STATE_KEY, countDone, courseCompletion, emptyProgress, type CourseProgress } from "@/lib/courseProgress";
import { cardMinutes, CASE_MINUTES, courseMinutes, formatMinutes, lessonStepMinutes } from "@/lib/learningItems";
import { lessonVideo } from "@/lib/lessonVideos";
import { useModules } from "@/lib/moduleRegistry";
import { passScore } from "@/lib/passMark";
import type { CourseSection } from "@/lib/specializationCourses";
import { useLocalState } from "@/lib/store";
import { cn } from "@/lib/utils";

const STUDY_TICK_SECONDS = 10;

interface Step {
  id: string;
  label: string;
  detail: string;
  icon: LucideIcon;
  done: boolean;
}

function stepsFor(course: CourseSection, p: CourseProgress): Step[] {
  const complete = courseCompletion(course, p) === 100;
  const steps: Step[] = [{ id: "lesson", label: "Lesson", detail: `${lessonVideo(course.id) ? "Video and reading" : "Reading"}, ${lessonStepMinutes(course)} minutes`, icon: BookOpen, done: p.notesRead }];
  if (course.terms.length > 0) {
    steps.push({
      id: "flashcards",
      label: "Flashcards",
      detail: `${countDone(p.terms, course.terms.length)} of ${course.terms.length} turned, ${cardMinutes(course.terms.length)} minutes`,
      icon: Layers,
      done: countDone(p.terms, course.terms.length) >= course.terms.length,
    });
  }
  course.caseStudies.forEach((c, i) => steps.push({ id: `case-${i + 1}`, label: c.title, detail: `Case study, ${CASE_MINUTES} minutes`, icon: FileText, done: p.cases.includes(i) }));
  if (course.quiz.length > 0) {
    steps.push({ id: "quiz", label: "Quiz", detail: `${course.quiz.length} questions, ${passScore(course.quiz.length)} to pass`, icon: ListChecks, done: p.quizBest >= passScore(course.quiz.length) });
  }
  steps.push({ id: "result", label: "Certificate", detail: complete ? "Ready" : "When every step is done", icon: Award, done: complete });
  return steps;
}

export default function CoursePage() {
  const { courseId } = useParams<{ courseId: string }>();
  const { modules, isLoading } = useModules();
  const course = modules.find((m) => m.id === courseId);

  // The saved version may differ from the built-in one, and new courses exist only there.
  if (isLoading) return <p className="flex min-h-[60vh] items-center justify-center text-sm text-muted-foreground">Loading…</p>;

  if (!course) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="text-sm text-muted-foreground">That course doesn't exist.</p>
        <Link to="/#courses" className={`text-sm ${textLink}`}>See all courses</Link>
      </div>
    );
  }
  return <Course key={course.id} course={course} next={modules[modules.indexOf(course) + 1]} />;
}

function Course({ course, next }: { course: CourseSection; next?: CourseSection }) {
  const { id } = course;
  const { user } = useAuth();
  const { hash } = useLocation();
  const [params, setParams] = useSearchParams();
  const [progress, setProgress] = useCloudState<Record<string, CourseProgress>>(COURSE_STATE_KEY, {});
  const [, setTimeSpent] = useCloudState<Record<string, number>>("cmo-kc-time", {});
  const [quizHistory, setQuizHistory] = useCloudState<QuizAttempt[]>("cmo-quiz-history", []);
  const [contentOpen, setContentOpen] = useState(false);

  const mine = progress[id] ?? emptyProgress();
  const pct = courseCompletion(course, mine);
  const steps = stepsFor(course, mine);
  const resumeAt = () => (hash === "#certificate" ? "result" : (steps.find((s) => !s.done) ?? steps[steps.length - 1]).id);
  // Without a step in the address, open the first one that isn't done, and stay there while the learner works on it.
  const [resumed] = useState(resumeAt);
  const wanted = params.get("step") ?? resumed;
  const index = Math.max(0, steps.findIndex((s) => s.id === wanted));
  const step = steps[index];
  const following = steps[index + 1];

  const update = (fn: (p: CourseProgress) => CourseProgress) =>
    setProgress((prev) => {
      const nextProgress = fn(prev[id] ?? emptyProgress());
      const done = courseCompletion(course, nextProgress) >= 100;
      return {
        ...prev,
        [id]: {
          ...nextProgress,
          startedAt: nextProgress.startedAt ?? new Date().toISOString(),
          completedAt: done ? nextProgress.completedAt ?? new Date().toISOString() : undefined,
        },
      };
    });

  const goTo = (stepId: string) => {
    setParams({ step: stepId });
    setContentOpen(false);
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  useEffect(() => {
    document.title = `${course.title} | Atei Devops Academy`;
  }, [course.title]);

  // Opening a course puts it in My learning, and opening a case study counts as reading it.
  useEffect(() => {
    const caseIndex = step.id.startsWith("case-") ? Number(step.id.slice(5)) - 1 : -1;
    update((p) => (caseIndex >= 0 && !p.cases.includes(caseIndex) ? { ...p, cases: [...p.cases, caseIndex] } : p));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step.id]);

  // Study time shown in Course insights. It pauses while the tab is hidden.
  useEffect(() => {
    const timer = window.setInterval(() => {
      if (!document.hidden) setTimeSpent((prev) => ({ ...prev, [id]: (prev[id] ?? 0) + STUDY_TICK_SECONDS }));
    }, STUDY_TICK_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [id, setTimeSpent]);

  const finishQuiz = (score: number, wrongIdx: number[]) => {
    const total = course.quiz.length;
    setQuizHistory((prev) => [...prev, { id: crypto.randomUUID(), sectionId: id, sectionTitle: course.title, score, total, wrongIdx, at: new Date().toISOString() }]);
    update((p) => ({ ...p, quizBest: Math.max(p.quizBest, score), quizTotal: total }));
  };

  const passed = quizHistory.filter((a) => a.sectionId === id && a.score >= passScore(a.total)).sort((a, b) => b.score - a.score || a.at.localeCompare(b.at))[0];
  const left = steps.filter((s) => s.id !== "result" && !s.done);

  return (
    <div className="mx-auto max-w-[1320px] px-3 py-6 sm:px-6">
      <div className="rounded-2xl border border-border bg-card p-3 shadow-sm sm:p-6">
        <header className={cn(panel, "flex items-center gap-4 px-4 py-4 shadow-none sm:px-6")}>
          <div className="min-w-0 flex-1">
            <h1 className="text-xl font-semibold sm:text-2xl">{course.title}</h1>
            <p className="mt-1 text-sm text-muted-foreground">Certification, {formatMinutes(courseMinutes(course))}</p>
          </div>
          <div className="hidden w-40 sm:block">
            <p className="text-right text-xs font-semibold">{pct}% done</p>
            <div role="progressbar" aria-label="Course progress" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} className="mt-1.5 h-2 overflow-hidden rounded-full bg-muted">
              <div className="h-full rounded-full bg-success transition-all" style={{ width: `${pct}%` }} />
            </div>
          </div>
          {user && <ItemMenu id={id} title={course.title} className="shrink-0" />}
        </header>

        <div className="mt-4 grid items-start gap-4 sm:mt-6 sm:gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
          <section aria-label={step.label} className={cn(panel, "order-2 flex min-h-[420px] flex-col shadow-none lg:order-1 lg:min-h-[520px]")}>
            <div className={cn("flex-1 p-5 sm:p-8", step.id === "result" && "flex flex-col justify-center")}>
              {step.id === "lesson" && <Lesson courseId={id} notes={course.notes} />}
              {step.id === "flashcards" && (
                <Flashcards course={course} onTurn={(i) => update((p) => (p.terms.includes(i) ? p : { ...p, terms: [...p.terms, i] }))} />
              )}
              {step.id.startsWith("case-") && <CaseStudy study={course.caseStudies[Number(step.id.slice(5)) - 1]} />}
              {step.id === "quiz" && <CourseQuiz course={course} onFinish={finishQuiz} />}
              {step.id === "result" &&
                (pct === 100 ? (
                  <CourseResult course={course} attempt={passed} progress={progress} onReview={() => goTo("quiz")} />
                ) : (
                  <div className="mx-auto max-w-md py-10 text-center">
                    <h2 className="text-xl font-bold">Almost there</h2>
                    <p className="mt-2 text-sm leading-6 text-muted-foreground">Finish these steps to earn your certificate for {course.title}.</p>
                    <ul className="mt-5 space-y-2 text-left">
                      {left.map((s) => (
                        <li key={s.id}>
                          <button type="button" onClick={() => goTo(s.id)} className="flex w-full items-center gap-3 rounded-lg border border-border px-4 py-3 text-left text-sm font-semibold hover:bg-secondary">
                            <s.icon className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" /> {s.label}
                          </button>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
            </div>
            <footer className="flex flex-wrap items-center justify-end gap-3 border-t border-border p-3 sm:px-6">
              {!user && <p className="mr-auto text-sm"><Link to="/auth" className={textLink}>Sign in</Link> to save your progress.</p>}
              {step.id === "result" ? (
                <>
                  <Link to={user ? "/app" : "/"} className={secondaryButton}>Back to academy home</Link>
                  {next && <Link to={`/course/${next.id}`} className={primaryButton}>Next: {next.title}</Link>}
                </>
              ) : (
                <>
                  {index > 0 && <button type="button" onClick={() => goTo(steps[index - 1].id)} className={secondaryButton}>Back</button>}
                  <button
                    type="button"
                    className={primaryButton}
                    onClick={() => {
                      if (step.id === "lesson") update((p) => ({ ...p, notesRead: true }));
                      goTo(following.id);
                    }}
                  >
                    {step.id === "lesson" && !step.done ? "Mark as read and continue" : "Continue"}
                  </button>
                </>
              )}
            </footer>
          </section>

          <nav aria-label="Course content" className={cn(panel, "order-1 overflow-hidden shadow-none lg:order-2 lg:sticky lg:top-[68px]")}>
            <h2 className="hidden border-b border-border px-5 py-4 text-lg font-bold lg:block">Content</h2>
            <button type="button" aria-expanded={contentOpen} onClick={() => setContentOpen((o) => !o)} className="flex w-full items-center gap-3 px-5 py-4 text-left font-bold lg:hidden">
              Content <span className="text-sm font-normal text-muted-foreground">{steps.length - 1 - left.length} of {steps.length - 1} done</span>
              <ChevronDown className={cn("ml-auto h-4 w-4 transition-transform", contentOpen && "rotate-180")} aria-hidden="true" />
            </button>
            <ol className={cn("max-h-[calc(100vh-150px)] overflow-y-auto border-t border-border lg:block lg:border-0", !contentOpen && "hidden")}>
              {steps.map((s) => (
                <li key={s.id} className="border-b border-border last:border-0">
                  <button
                    type="button"
                    aria-current={s.id === step.id ? "step" : undefined}
                    onClick={() => goTo(s.id)}
                    className={cn("flex w-full gap-3 border-l-4 px-4 py-4 text-left outline-offset-[-3px] hover:bg-secondary", s.id === step.id ? "border-primary bg-secondary" : "border-transparent")}
                  >
                    <span className={cn("mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border", s.done ? "border-success bg-success text-white" : "border-muted-foreground/50")}>
                      {s.done && <Check className="h-3 w-3" strokeWidth={3} aria-label="Done" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold leading-snug">{s.label}</span>
                      <span className="mt-1 block text-xs text-muted-foreground">{s.detail}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
          </nav>
        </div>
      </div>
    </div>
  );
}

const plain = (text: string) => text.replace(/\*\*/g, "").replace(/\*(\S[^*]*)\*/g, "$1");

function Lesson({ courseId, notes }: { courseId: string; notes: string }) {
  const video = lessonVideo(courseId);
  return (
    <div className="max-w-[70ch]">
      <h2 className="text-2xl font-bold">Lesson</h2>
      {video && (
        <figure className="mt-5">
          {/* Nothing downloads until the learner presses play, to save mobile data. */}
          <video controls playsInline preload="none" poster={video.poster} aria-label={video.title} className="aspect-video w-full rounded-xl border border-border bg-muted">
            <source src={video.src} type="video/mp4" />
            <track kind="captions" src={video.captions} srcLang="en" label="English" />
          </video>
          <figcaption className="mt-2 text-sm text-muted-foreground">Watch first: {video.title}</figcaption>
        </figure>
      )}
      {notes.split("\n").map((line, i) => {
        if (!line.trim()) return null;
        if (line.startsWith("**") && line.endsWith("**")) return <h3 key={i} className="mt-8 text-lg font-bold">{plain(line)}</h3>;
        const point = line.match(/^• \*\*(.+?)\*\*(.*)$/);
        if (point) {
          return (
            <p key={i} className="mt-3 border-l-2 border-primary/40 pl-4 text-[15px] leading-7">
              <strong>{point[1]}</strong>
              {plain(point[2])}
            </p>
          );
        }
        return <p key={i} className="mt-4 text-[15px] leading-7">{plain(line)}</p>;
      })}
    </div>
  );
}

function Flashcards({ course, onTurn }: { course: CourseSection; onTurn: (index: number) => void }) {
  const [turned, setTurned] = useLocalState<Record<string, boolean>>("cmo-kc-revealed", {});
  return (
    <div>
      <h2 className="text-2xl font-bold">Flashcards</h2>
      <p className="mt-2 text-sm text-muted-foreground">Say the answer to yourself, then turn the card to check.</p>
      <div className="mt-6 grid items-start gap-3 xl:grid-cols-2">
        {course.terms.map((t, i) => {
          const key = `${course.id}-term-${i}`;
          const open = Boolean(turned[key]);
          return (
            <button
              key={key}
              type="button"
              aria-expanded={open}
              onClick={() => {
                setTurned((prev) => ({ ...prev, [key]: !prev[key] }));
                onTurn(i);
              }}
              className={cn("rounded-xl border p-4 text-left text-sm transition-colors", open ? "border-primary/50 bg-secondary" : "border-border bg-card hover:bg-secondary")}
            >
              <span className="flex items-center justify-between gap-3 font-semibold">
                {t.question}
                {open ? <EyeOff className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" /> : <Eye className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden="true" />}
              </span>
              {open && <span className="mt-2 block leading-6">{t.answer}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CaseStudy({ study }: { study: CourseSection["caseStudies"][number] }) {
  return (
    <article className="max-w-[70ch]">
      <p className="text-sm text-muted-foreground">Case study: {study.brand}</p>
      <h2 className="mt-1 text-2xl font-bold">{study.title}</h2>
      {([["Challenge", study.challenge], ["Strategy", study.strategy], ["Results", study.results]] as const).map(([label, text]) => (
        <div key={label} className="mt-6">
          <h3 className="font-bold">{label}</h3>
          <p className="mt-1.5 text-[15px] leading-7">{text}</p>
        </div>
      ))}
      <div className="mt-6 rounded-xl bg-accent/50 p-5">
        <h3 className="font-bold">What to take from it</h3>
        <p className="mt-1.5 text-[15px] leading-7">{study.takeaway}</p>
      </div>
    </article>
  );
}
