import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import ProgramCertificate from "@/components/ProgramCertificate";
import ReviewStatusBadge from "@/components/ReviewStatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import { useProjectReviews } from "@/hooks/useProjectReviews";
import { CURRICULUM_PHASES } from "@/lib/flagshipCurriculum";
import { joinLink } from "@/lib/joinLink";
import { PROGRAM_WEEKS } from "@/lib/program";
import { programCompletion, PROGRAM_STATE_KEY, weekCompletion, type ProgramProgress } from "@/lib/programProgress";
import { cn } from "@/lib/utils";

const TONES = ["bg-pop-yellow", "bg-pop-mint", "bg-pop-pink", "bg-pop-blue text-white"];
/** First and last week of each phase, in the order of CURRICULUM_PHASES. */
const PHASE_WEEKS = [[1, 4], [5, 8], [9, 10], [11, 12]];

const lessonCount = PROGRAM_WEEKS.reduce((a, w) => a + w.lessons.length, 0);

/** The full 12-week curriculum with the learner's progress and, at the end, the certificate. */
export default function Program() {
  const { user } = useAuth();
  const [progress] = useCloudState<ProgramProgress>(PROGRAM_STATE_KEY, {});
  const { weeksDone, pct, next } = programCompletion(PROGRAM_WEEKS, progress);

  const { data: reviews = [] } = useProjectReviews();
  const { hash } = useLocation();

  useEffect(() => {
    document.title = "12-week program | Atei Devops Academy";
    if (hash === "#certificate") document.getElementById("certificate")?.scrollIntoView();
    else window.scrollTo({ top: 0, behavior: "instant" });
  }, [hash]);

  return (
    <div>
        <section className="border-b-2 border-ink bg-board">
          <div className="mx-auto max-w-6xl px-4 py-14 sm:px-6 sm:py-20">
            <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">Digital Marketing and Advertising Program</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-foreground/75">
              Take one practice brand through {PROGRAM_WEEKS.length} weeks of research, content, campaigns and reporting. There are {lessonCount} lessons, and you finish every week with a piece of work for your portfolio.
            </p>
            {!user ? (
              <div className="mt-8 max-w-xl rounded-3xl bg-card p-5 pop">
                <p className="text-sm leading-6">This is the plan for all {PROGRAM_WEEKS.length} weeks. Join the academy with a free account to open the lessons, projects and quizzes.</p>
                <Link to={joinLink("/program/week/1")} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                  Join the academy free <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            ) : (
              <div className="mt-8 max-w-xl rounded-3xl bg-card p-5 pop">
                <div className="flex items-center gap-3">
                  <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-secondary" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="Program progress">
                    <div className="h-full bg-pop-mint" style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-sm font-bold">{weeksDone} of {PROGRAM_WEEKS.length} weeks</span>
                </div>
                {next && (
                  <Link to={`/program/week/${next.week}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                    {pct > 0 ? `Continue week ${next.week}` : "Start week 1"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                )}
              </div>
            )}
          </div>
        </section>

        <div className="mx-auto max-w-6xl space-y-14 px-4 py-14 sm:px-6">
          <section id="certificate" className="scroll-mt-24">
            {weeksDone === PROGRAM_WEEKS.length ? (
              <ProgramCertificate progress={progress} />
            ) : (
              <div className="rounded-3xl border-2 border-dashed border-ink bg-card p-6 sm:p-8">
                <h2 className="font-display text-xl font-bold">How to earn the certificate</h2>
                <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">
                  In each week, finish all three lessons, submit the project and score at least 4 out of 5 in the quiz. The academy looks at every project and sends you feedback. When all 12 are approved you can download your certificate, add it to LinkedIn, and share a link that employers can check.
                </p>
              </div>
            )}
          </section>

          {CURRICULUM_PHASES.map((phase, i) => {
            const [from, to] = PHASE_WEEKS[i];
            return (
              <section key={phase.title}>
                <div className="flex flex-wrap items-center gap-3">
                  <span className={cn("rounded-full px-3 py-1 text-xs font-semibold pop-sm", TONES[i])}>{phase.weeks}</span>
                  <h2 className="font-display text-2xl font-extrabold sm:text-3xl">{phase.title}</h2>
                </div>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">You leave with: {phase.outcome}</p>
                <ul className="mt-6 grid gap-5 md:grid-cols-2">
                  {PROGRAM_WEEKS.filter((w) => w.week >= from && w.week <= to).map((w) => {
                    const done = weekCompletion(w, progress[w.week]);
                    const review = reviews.find((r) => r.week === w.week);
                    return (
                      <li key={w.week}>
                        <Link to={`/program/week/${w.week}`} className="flex h-full gap-4 rounded-3xl bg-card p-5 pop-sm pop-press">
                          <span className={cn("flex h-11 w-11 shrink-0 items-center justify-center rounded-full border-2 border-ink font-display text-base font-extrabold", done === 100 ? "bg-pop-mint" : "bg-secondary")}>
                            {done === 100 ? <Check className="h-5 w-5" strokeWidth={3} aria-label="Finished" /> : w.week}
                          </span>
                          <span className="min-w-0">
                            <span className="block font-display text-lg font-bold leading-snug">{w.title}</span>
                            <span className="mt-1 block text-sm leading-6 text-muted-foreground">{w.lessons.map((l) => l.title).join(". ")}.</span>
                            <span className="mt-3 block text-sm leading-6"><span className="font-semibold">You make: </span>{w.project.title}</span>
                            {done > 0 && done < 100 && <span className="mt-2 block text-xs font-bold text-primary">{done}% done</span>}
                            {review && <span className="mt-2 block"><ReviewStatusBadge status={review.status} /></span>}
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
    </div>
  );
}
