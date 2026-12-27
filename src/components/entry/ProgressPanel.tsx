import { Check } from "lucide-react";
import { panel } from "@/components/learn/styles";
import { CATEGORIES, CORE, entryProgress, REQUIRED, type HeldCertification } from "@/lib/certifications";
import { cn } from "@/lib/utils";

/** "9 of 15", the core certifications still missing and the categories covered so far. */
export default function ProgressPanel({ held }: { held: HeldCertification[] }) {
  const { count, covered, missingCore } = entryProgress(held);
  return (
    <section aria-label="Your progress" className={cn(panel, "grid gap-6 p-6 md:grid-cols-3")}>
      <div>
        <h2 className="text-sm font-bold">Certifications</h2>
        <p className="mt-2 font-display text-4xl font-bold">{count} <span className="text-xl font-medium text-muted-foreground">of {REQUIRED}</span></p>
        <div role="progressbar" aria-label="Certifications" aria-valuemin={0} aria-valuemax={REQUIRED} aria-valuenow={Math.min(count, REQUIRED)} className="mt-3 h-2 overflow-hidden rounded-full bg-muted">
          <div className="h-full rounded-full bg-success" style={{ width: `${Math.min(100, (count / REQUIRED) * 100)}%` }} />
        </div>
      </div>
      <div>
        <h2 className="text-sm font-bold">Core: {CORE.length - missingCore.length} of {CORE.length}</h2>
        {missingCore.length === 0 ? (
          <p className="mt-2 text-sm">You hold every core certification.</p>
        ) : (
          <>
            <p className="mt-2 text-sm text-muted-foreground">Still missing:</p>
            <ul className="mt-1 list-disc space-y-0.5 pl-5 text-sm">{missingCore.map((c) => <li key={c.id}>{c.name}</li>)}</ul>
          </>
        )}
      </div>
      <div>
        <h2 className="text-sm font-bold">Categories: {covered.size} of {CATEGORIES.length}</h2>
        <ul className="mt-3 flex flex-wrap gap-2">
          {CATEGORIES.map((c) => {
            const done = covered.has(c.id);
            return (
              <li key={c.id} title={c.name} className={cn("inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold", done ? "border-transparent bg-pop-mint text-ink" : "border-input text-muted-foreground")}>
                {done && <Check className="h-3 w-3" aria-hidden="true" />} {c.id}<span className="sr-only"> {c.name}: {done ? "covered" : "not covered yet"}</span>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
