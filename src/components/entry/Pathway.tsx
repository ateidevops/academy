import { Check, Circle, Plus } from "lucide-react";
import { Badge, smallButton } from "@/components/admin/parts";
import { panel, textLink } from "@/components/learn/styles";
import { findCertification, matchPathway, PATHWAY, type Certification } from "@/lib/certifications";
import { cn } from "@/lib/utils";

/** The curriculum's three phases, week by week. Steps tick themselves off from the learner's list. */
export default function Pathway({ heldIds, onAdd }: { heldIds: string[]; onAdd?: (c: Certification) => void }) {
  const done = matchPathway(heldIds);
  const current = PATHWAY.flatMap((p) => p.weeks).find((w) => w.steps.some((s) => !done.has(s)))?.week;

  return (
    <div>
      <p className="max-w-3xl text-sm leading-6">
        Follow this plan for 4 to 6 hours a week, a little more in weeks 1 and 7, and you'll meet every entry rule in about 10 weeks. You can swap anything that isn't core for another certification in the same category.
      </p>
      {PATHWAY.map((phase, i) => (
        <section key={phase.name} className="mt-8">
          <h2 className="text-xl font-bold">Phase {i + 1}: {phase.name}</h2>
          <p className="text-sm text-muted-foreground">Weeks {phase.weeks[0].week} to {phase.weeks[phase.weeks.length - 1].week}</p>
          <ol className={cn(panel, "mt-3 divide-y divide-border")}>
            {phase.weeks.map((w) => (
              <li key={w.week} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:gap-6">
                <p className="w-28 shrink-0 font-semibold">Week {w.week} {heldIds.length > 0 && w.week === current && <Badge tone="blue">Next</Badge>}</p>
                <ul className="min-w-0 flex-1 space-y-3 text-sm">
                  {w.steps.map((s, n) => {
                    const match = done.get(s);
                    const options = s.options.map((id) => findCertification(id)!);
                    const swapped = match && options.length > 0 && !options.includes(match);
                    return (
                      <li key={n} className="flex flex-wrap items-center gap-x-3 gap-y-2">
                        {match ? <Check className="h-5 w-5 shrink-0 text-success" aria-label="Done" /> : <Circle className="h-5 w-5 shrink-0 text-muted-foreground" aria-label="To do" />}
                        <div className="min-w-0 flex-1 basis-56">
                          {options.length === 0 ? (
                            <p className="font-semibold">{match ? match.name : "An elective in your focus area"}</p>
                          ) : (
                            <p className="font-semibold">
                              {options.map((c, o) => (
                                <span key={c.id}>{o > 0 && " or "}<a href={c.url} target="_blank" rel="noreferrer" className={textLink}>{c.name}</a></span>
                              ))}{" "}
                              {options[0].core && <Badge tone="yellow">Core</Badge>}
                            </p>
                          )}
                          <p className="text-muted-foreground">
                            {options.length === 0 ? "Any certification you haven't used yet" : swapped ? `Swapped for ${match.name}` : `${options[0].provider}, ${options[0].time}`}
                          </p>
                        </div>
                        {!match && onAdd && options.map((c) => (
                          <button key={c.id} type="button" onClick={() => onAdd(c)} className={smallButton} aria-label={`Add your ${c.name}`}>
                            <Plus className="h-4 w-4" aria-hidden="true" /> {options.length > 1 ? (c.id === "google-ads-video" ? "I have Video" : "I have Display") : "I have this"}
                          </button>
                        ))}
                      </li>
                    );
                  })}
                </ul>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
