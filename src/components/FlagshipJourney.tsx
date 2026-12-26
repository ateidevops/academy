import { ArrowRight, Check, ChevronDown } from "lucide-react";
import { Link } from "react-router-dom";
import { CURRICULUM_PHASES, FLAGSHIP_WEEKS } from "@/lib/flagshipCurriculum";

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
            Open the full program <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <ol className="mt-14 grid gap-6 md:grid-cols-2 xl:grid-cols-4">
          {CURRICULUM_PHASES.map((phase, phaseIndex) => {
            const weeks = FLAGSHIP_WEEKS.filter((week) => {
              const [from, to] = phase.weeks.replace(/[^\d–-]/g, "").split(/[–-]/).map(Number);
              return week.week >= from && week.week <= to;
            });
            return (
              <li key={phase.title} className="flex flex-col overflow-hidden rounded-3xl bg-background pop">
                <div className={`border-b-2 border-ink p-5 ${PHASE_TONES[phaseIndex % PHASE_TONES.length]}`}>
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-display text-5xl font-extrabold leading-none">{phaseIndex + 1}</span>
                    <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-ink pop-sm">{phase.weeks}</span>
                  </div>
                  <h3 className="mt-4 font-display text-xl font-bold">{phase.title}</h3>
                </div>
                <div className="flex flex-1 flex-col p-4">
                  <p className="px-1 text-sm leading-6 text-muted-foreground">
                    <span className="font-semibold text-foreground">You leave with: </span>
                    {phase.outcome}
                  </p>
                  <div className="mt-4 space-y-2">
                    {weeks.map((week) => (
                      <details key={week.week} className="group/week rounded-2xl border-2 border-ink bg-card">
                        <summary className="flex cursor-pointer list-none items-center gap-3 rounded-2xl px-3 py-3 [&::-webkit-details-marker]:hidden">
                          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-secondary font-display text-xs font-bold">
                            {week.week}
                          </span>
                          <span className="flex-1 text-sm font-semibold leading-5">{week.title}</span>
                          <ChevronDown className="h-4 w-4 shrink-0 transition-transform group-open/week:rotate-180" aria-hidden="true" />
                        </summary>
                        <div className="border-t-2 border-dashed border-border px-4 pb-4 pt-3">
                          <p className="text-sm leading-6 text-muted-foreground">{week.summary}</p>
                          <ul className="mt-3 space-y-1.5">
                            {week.topics.map((topic) => (
                              <li key={topic} className="flex items-start gap-2 text-xs leading-5">
                                <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-primary" aria-hidden="true" /> {topic}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 rounded-xl bg-accent/60 p-3">
                            <p className="text-xs font-bold">This week you make</p>
                            <p className="mt-1 text-xs leading-5">{week.assignment}</p>
                          </div>
                          <Link to={`/program/week/${week.week}`} className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
                            Open week {week.week} <ArrowRight className="h-4 w-4" aria-hidden="true" />
                          </Link>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
