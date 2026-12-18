import { ArrowRight, Check, ChevronDown, Clock3, GraduationCap, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { CURRICULUM_PHASES, FLAGSHIP_WEEKS } from "@/lib/flagshipCurriculum";

export default function FlagshipJourney() {
  return (
    <section id="curriculum" className="scroll-mt-24 overflow-hidden">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 lg:py-24">
        <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">The flagship program</span>
            <h2 className="mt-3 max-w-xl font-display text-3xl font-bold leading-tight sm:text-4xl">Twelve weeks from learning to a portfolio you can show</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-muted-foreground">
              Follow one practice brand through research, strategy, content, campaigns and measurement—then present your work with confidence.
            </p>
            <Link to="/auth" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-primary hover:gap-3 transition-all">
              Start your learning journey <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: Clock3, value: "8–12", label: "hours each week" },
              { icon: GraduationCap, value: "12", label: "weekly modules" },
              { icon: BookOpenIcon, value: "30%", label: "guided theory" },
              { icon: Sparkles, value: "70%", label: "practical work" },
            ].map((stat) => (
              <div key={stat.label} className="rounded-2xl border border-border bg-card/70 p-4">
                <stat.icon className="h-4 w-4 text-primary" aria-hidden="true" />
                <p className="mt-4 font-display text-2xl font-bold">{stat.value}</p>
                <p className="mt-1 text-[10px] leading-4 text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-12 space-y-6 before:absolute before:bottom-6 before:left-3 before:top-6 before:w-px before:bg-border md:mt-16 md:space-y-8 md:before:left-1/2">
          {CURRICULUM_PHASES.map((phase, phaseIndex) => {
            const weeks = FLAGSHIP_WEEKS.filter((week) => week.phase === phase.title);
            const isLeft = phaseIndex % 2 === 0;
            return (
              <article
                key={phase.title}
                className={`relative ml-8 md:ml-0 md:w-[calc(50%-2.25rem)] ${isLeft ? "md:mr-auto" : "md:ml-auto"}`}
              >
                <span
                  aria-hidden="true"
                  className={`absolute -left-[2.25rem] top-5 flex h-7 w-7 items-center justify-center rounded-full border border-primary/50 bg-background text-[10px] font-bold text-primary md:-left-[2.75rem] ${!isLeft ? "md:left-auto md:-right-[2.75rem]" : "md:left-auto md:right-[-2.75rem]"}`}
                >
                  0{phaseIndex + 1}
                </span>
                <div className="rounded-2xl border border-border bg-card/75 p-4 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">{phase.weeks}</p>
                      <h3 className="mt-1 font-display text-lg font-semibold">{phase.title}</h3>
                    </div>
                    <span className="rounded-full bg-secondary px-2.5 py-1 text-[10px] text-muted-foreground">{weeks.length} weeks</span>
                  </div>
                  <p className="mt-2 text-xs leading-5 text-muted-foreground">{phase.outcome}</p>
                  <div className="mt-4 space-y-2">
                    {weeks.map((week) => (
                      <details key={week.week} className="group/week rounded-xl border border-border/80 bg-background/50 open:bg-secondary/25">
                        <summary className="flex cursor-pointer list-none items-center gap-3 px-3 py-3 [&::-webkit-details-marker]:hidden">
                          <span className="shrink-0 rounded-md bg-primary/10 px-2 py-1 text-[9px] font-bold uppercase tracking-wide text-primary">
                            Week {String(week.week).padStart(2, "0")}
                          </span>
                          <span className="flex-1 text-xs font-medium">{week.title}</span>
                          <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open/week:rotate-180" aria-hidden="true" />
                        </summary>
                        <div className="border-t border-border/70 px-4 pb-4 pt-3">
                          <p className="text-xs leading-5 text-muted-foreground">{week.summary}</p>
                          <p className="mt-3 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Focus areas</p>
                          <ul className="mt-2 grid gap-1.5 sm:grid-cols-2">
                            {week.topics.map((topic) => (
                              <li key={topic} className="flex items-start gap-2 text-[11px] leading-4 text-muted-foreground">
                                <Check className="mt-0.5 h-3 w-3 shrink-0 text-primary" aria-hidden="true" /> {topic}
                              </li>
                            ))}
                          </ul>
                          <div className="mt-3 rounded-lg bg-secondary/60 p-3">
                            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-primary">Practical assignment</p>
                            <p className="mt-1 text-xs leading-5">{week.assignment}</p>
                          </div>
                        </div>
                      </details>
                    ))}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function BookOpenIcon(props: React.ComponentProps<typeof GraduationCap>) {
  return <GraduationCap {...props} />;
}