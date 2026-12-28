import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { CURRICULUM_PHASES } from "@/lib/flagshipCurriculum";

const PHASE_TONES = ["bg-pop-yellow", "bg-pop-mint", "bg-pop-pink", "bg-pop-blue text-white"];

export default function FlagshipJourney() {
  return (
    <section id="curriculum" className="scroll-mt-24 border-t-2 border-ink bg-card">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">The 12-week program: one brand, start to finish.</h2>
            <p className="mt-5 text-base leading-7 text-muted-foreground">
              You adopt one practice brand and take it through research, content, campaigns and reporting. About 70% of your time goes into practical work, at 8 to 12 hours a week.
            </p>
          </div>
          <Link to="/program" className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press">
            See the program <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ol className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {CURRICULUM_PHASES.map((phase, phaseIndex) => (
            <li key={phase.title} className="flex flex-col overflow-hidden rounded-3xl bg-background pop">
              <div className={`border-b-2 border-ink p-5 ${PHASE_TONES[phaseIndex % PHASE_TONES.length]}`}>
                <div className="flex items-center justify-between gap-3">
                  <span className="font-display text-5xl font-extrabold leading-none">{phaseIndex + 1}</span>
                  <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-ink pop-sm">{phase.weeks}</span>
                </div>
                <h3 className="mt-4 font-display text-xl font-bold">{phase.title}</h3>
              </div>
              <div className="p-5">
                <p className="text-sm leading-6 text-muted-foreground">
                  <span className="font-semibold text-foreground">You leave with: </span>
                  {phase.outcome}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
