import { Check } from "lucide-react";
import { panel } from "@/components/learn/styles";
import type { EntryStage } from "@/lib/entry";
import { STAGES, stageAbout } from "@/lib/stages";
import { cn } from "@/lib/utils";

/** Where the learner is in joining Atei Devops, after their certifications were approved. */
export default function StageTracker({ stage: s }: { stage: EntryStage }) {
  const current = STAGES.findIndex((x) => x.id === s.stage);
  return (
    <section aria-labelledby="stage-title" className={cn(panel, "p-5 sm:p-6")}>
      <h2 id="stage-title" className="text-xl font-bold">Your application to Atei Devops</h2>
      {s.stage !== "closed" && (
        <ol className="mt-5 grid gap-3 sm:grid-cols-5 sm:gap-2">
          {STAGES.map((x, i) => {
            const done = i < current || s.stage === "joined";
            const isCurrent = i === current;
            return (
              <li key={x.id} aria-current={isCurrent ? "step" : undefined} className={cn("flex items-center gap-3 text-sm sm:flex-col sm:items-start sm:border-t-4 sm:pt-3", i <= current ? "sm:border-primary" : "text-muted-foreground sm:border-muted")}>
                <span aria-hidden="true" className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-bold", done ? "bg-pop-mint text-ink" : isCurrent ? "bg-primary text-primary-foreground" : "border border-input")}>
                  {done ? <Check className="h-4 w-4" /> : i + 1}
                </span>
                <span className={cn(isCurrent && "font-bold")}>{x.label}{done && !isCurrent && <span className="sr-only"> (done)</span>}</span>
              </li>
            );
          })}
        </ol>
      )}
      <p className="mt-5 leading-7">{stageAbout(s.stage, s.offer_type)}</p>
      {s.note && (
        <div className="mt-4 rounded-xl bg-muted p-4 text-sm">
          <h3 className="font-bold">Message from the team</h3>
          <p className="mt-1 whitespace-pre-line break-words leading-6">{s.note}</p>
        </div>
      )}
    </section>
  );
}
