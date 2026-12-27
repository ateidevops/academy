import { CheckCircle2, XCircle } from "lucide-react";
import { secondaryButton } from "@/components/learn/styles";
import { passScore } from "@/lib/passMark";
import type { CourseSection } from "@/lib/specializationCourses";
import { useLocalState } from "@/lib/store";
import { cn } from "@/lib/utils";

/** Answers are marked one at a time. The attempt is recorded once, when the last question is answered. */
export default function CourseQuiz({ course, onFinish }: { course: CourseSection; onFinish: (score: number, wrongIdx: number[]) => void }) {
  const [answers, setAnswers] = useLocalState<Record<string, number | null>>("cmo-kc-answers", {});
  const { quiz } = course;
  const given = quiz.map((_, i) => answers[`${course.id}-${i}`] ?? null);
  const answered = given.filter((a) => a !== null).length;
  const score = quiz.filter((q, i) => given[i] === q.correct).length;
  const finished = answered === quiz.length;
  const needed = passScore(quiz.length);

  const answer = (index: number, option: number) => {
    const all = given.map((a, i) => (i === index ? option : a));
    setAnswers((prev) => ({ ...prev, [`${course.id}-${index}`]: option }));
    if (all.every((a) => a !== null)) {
      const wrong = quiz.map((q, i) => (all[i] === q.correct ? -1 : i)).filter((i) => i >= 0);
      onFinish(quiz.length - wrong.length, wrong);
    }
  };

  const retake = () => {
    setAnswers((prev) => Object.fromEntries(Object.entries(prev).filter(([key]) => !quiz.some((_, i) => key === `${course.id}-${i}`))));
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  return (
    <div className="max-w-[70ch]">
      <h2 className="text-2xl font-bold">Quiz</h2>
      <p className="mt-2 text-sm text-muted-foreground">Get {needed} of {quiz.length} right to pass. You can retake it as often as you like.</p>
      <ol className="mt-7 space-y-8">
        {quiz.map((q, i) => {
          const chosen = given[i];
          return (
            <li key={i}>
              <fieldset>
                <legend className="font-semibold leading-6">{i + 1}. {q.q}</legend>
                <div className="mt-3 space-y-2">
                  {q.options.map((option, o) => {
                    const right = chosen !== null && o === q.correct;
                    const wrong = chosen === o && o !== q.correct;
                    return (
                      <button
                        key={o}
                        type="button"
                        disabled={chosen !== null}
                        aria-pressed={chosen === o}
                        onClick={() => answer(i, o)}
                        className={cn(
                          "flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm",
                          right ? "border-success bg-success/10" : wrong ? "border-destructive bg-destructive/10" : "border-border",
                          chosen === null && "hover:border-primary hover:bg-secondary",
                        )}
                      >
                        {right ? <CheckCircle2 className="h-5 w-5 shrink-0 text-success" aria-label="Right answer" /> : wrong ? <XCircle className="h-5 w-5 shrink-0 text-destructive" aria-label="Wrong answer" /> : <span className="h-5 w-5 shrink-0 rounded-full border border-muted-foreground/60" aria-hidden="true" />}
                        {option}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            </li>
          );
        })}
      </ol>
      <div aria-live="polite">
        {finished && (
          <div className={cn("mt-8 flex flex-wrap items-center justify-between gap-4 rounded-xl p-5", score >= needed ? "bg-success/10" : "bg-accent/50")}>
            <p className="font-semibold">
              {score >= needed ? `You passed with ${score} of ${quiz.length}.` : `You got ${score} of ${quiz.length}. You need ${needed} to pass.`}
            </p>
            <button type="button" onClick={retake} className={secondaryButton}>Retake the quiz</button>
          </div>
        )}
      </div>
    </div>
  );
}
