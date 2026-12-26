import { useState } from "react";
import { cn } from "@/lib/utils";
import { passScore } from "@/lib/passMark";
import type { ProgramWeek } from "@/lib/program";

/**
 * Weekly quiz. Nothing is marked until every question is answered. A failed try names the lesson to revisit
 * and keeps the answers hidden, and a pass shows the explanations.
 */
export default function WeekQuiz({ week, best, onScore }: { week: ProgramWeek; best: number; onScore: (score: number) => void }) {
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [score, setScore] = useState<number | null>(null);
  const total = week.quiz.length;
  const needed = passScore(total);
  const passed = score !== null && score >= needed;
  const answered = Object.keys(answers).length;

  const submit = () => {
    const result = week.quiz.filter((q, i) => answers[i] === q.correct).length;
    setScore(result);
    onScore(result);
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <p className="text-sm text-muted-foreground">
        Get {needed} of {total} right to pass. You can try as often as you like.
        {best > 0 && score === null && ` Your best so far is ${best} of ${total}.`}
      </p>
      <div className="mt-6 space-y-7">
        {week.quiz.map((q, i) => {
          const right = answers[i] === q.correct;
          return (
            <fieldset key={i} disabled={score !== null}>
              <legend className="font-semibold leading-6">{i + 1}. {q.q}</legend>
              <div className="mt-3 grid gap-2">
                {q.options.map((option, o) => {
                  const chosen = answers[i] === o;
                  return (
                    <label
                      key={o}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm leading-5",
                        score === null && "cursor-pointer hover:bg-secondary",
                        chosen ? "border-ink bg-secondary" : "border-border bg-card",
                        passed && o === q.correct && "border-ink bg-pop-mint text-ink",
                        score !== null && chosen && !right && "border-destructive bg-destructive/10",
                      )}
                    >
                      <input
                        type="radio"
                        name={`week-${week.week}-q${i}`}
                        checked={chosen}
                        onChange={() => setAnswers((prev) => ({ ...prev, [i]: o }))}
                        className="h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
                      />
                      {option}
                    </label>
                  );
                })}
              </div>
              {passed && <p className="mt-2 text-sm leading-6 text-muted-foreground">{q.why}</p>}
              {score !== null && !passed && !right && (
                <p className="mt-2 text-sm leading-6">Not quite. Look again at lesson {q.lesson + 1}, "{week.lessons[q.lesson].title}".</p>
              )}
            </fieldset>
          );
        })}
      </div>

      <div className="mt-7" aria-live="polite">
        {score === null ? (
          <>
            <button type="submit" disabled={answered < total} className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press disabled:opacity-50">
              Check my answers
            </button>
            {answered < total && <p className="mt-3 text-xs text-muted-foreground">{answered} of {total} answered</p>}
          </>
        ) : (
          <div className={cn("flex flex-wrap items-center justify-between gap-4 rounded-2xl border-2 border-ink p-5 text-ink", passed ? "bg-pop-mint" : "bg-pop-yellow")}>
            <p className="font-display text-lg font-bold">
              {score} of {total}. {passed ? "You passed." : `You need ${needed} to pass.`}
            </p>
            <button
              type="button"
              onClick={() => {
                setAnswers({});
                setScore(null);
              }}
              className="rounded-full bg-card px-5 py-2.5 text-sm font-semibold pop-sm pop-press"
            >
              Try again
            </button>
          </div>
        )}
      </div>
    </form>
  );
}
