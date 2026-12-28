import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { PROGRAM_WEEKS } from "@/lib/program";
import { programCompletion, PROGRAM_STATE_KEY, type ProgramProgress } from "@/lib/programProgress";
import { useCloudState } from "@/hooks/useCloudState";

/** Where the learner is in the 12-week program, with a link to the next unfinished week. */
export default function ProgramCard() {
  const [progress] = useCloudState<ProgramProgress>(PROGRAM_STATE_KEY, {});
  const { weeksDone, pct, next } = programCompletion(PROGRAM_WEEKS, progress);
  return (
    <section className="rounded-3xl bg-pop-blue p-6 text-white pop" aria-labelledby="program-card-title">
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
        <div className="min-w-0 flex-1">
          <h2 id="program-card-title" className="font-display text-xl font-extrabold">The 12-week program</h2>
          <p className="mt-1 text-sm text-white/85">
            {next ? (pct > 0 ? `Next up, week ${next.week}: ${next.title}` : "Lessons, a project and a quiz each week, with a certificate at the end.") : "You finished every week."}
          </p>
          <div className="mt-4 flex items-center gap-3">
            <div className="h-3 flex-1 overflow-hidden rounded-full border-2 border-ink bg-white" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label="12-week program progress">
              <div className="h-full bg-pop-mint" style={{ width: `${pct}%` }} />
            </div>
            <span className="text-sm font-bold">{weeksDone} of {PROGRAM_WEEKS.length} weeks</span>
          </div>
        </div>
        <Link
          to={next && pct > 0 ? `/program/week/${next.week}` : "/program"}
          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-card px-5 py-2.5 text-sm font-semibold text-ink pop-sm pop-press"
        >
          {!next ? "Certificate and reviews" : pct > 0 ? "Continue" : "See the program"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
