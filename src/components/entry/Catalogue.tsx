import { useState } from "react";
import { Check, ExternalLink, Info, Plus } from "lucide-react";
import { Badge, SearchBox, smallButton } from "@/components/admin/parts";
import { panel } from "@/components/learn/styles";
import { CATEGORIES, CERTIFICATIONS, CORE, type Certification } from "@/lib/certifications";
import { cn } from "@/lib/utils";

interface Props {
  heldIds: Set<string>;
  /** Missing until the learner's list has loaded. */
  onAdd?: (c: Certification) => void;
}

export default function Catalogue({ heldIds, onAdd }: Props) {
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const matches = (c: Certification) => `${c.name} ${c.provider} ${c.skills}`.toLowerCase().includes(q);
  const groups = CATEGORIES.map((category) => ({ category, items: CERTIFICATIONS.filter((c) => c.categories.includes(category.id) && matches(c)) })).filter((g) => g.items.length > 0);

  return (
    <div>
      {!q && (
        <section className="rounded-2xl bg-ink p-5 text-white sm:p-6">
          <h2 className="text-xl font-bold">Start with the {CORE.length} core certifications</h2>
          <p className="mt-1 text-sm text-white/85">You need all of them to join Atei Devops.</p>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {CORE.map((c) => (
              <li key={c.id}>
                <a href={`#${c.id}`} className="flex h-full items-start gap-3 rounded-xl bg-white/10 p-4 text-sm font-semibold hover:bg-white/20 focus-visible:outline-white">
                  <span className="mt-0.5 rounded-full bg-pop-yellow px-2 py-0.5 text-xs font-bold text-ink">{c.categories[0]}</span>
                  <span className="min-w-0 flex-1">{c.name}</span>
                  {heldIds.has(c.id) && <Check className="h-5 w-5 shrink-0 text-[hsl(var(--pop-mint))]" aria-label="On your list" />}
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-8"><SearchBox value={query} onChange={setQuery} label="Search certifications" /></div>
      {groups.length === 0 && <p className="mt-6 text-sm text-muted-foreground">No certification matches "{query}".</p>}
      {groups.map(({ category, items }) => (
        <section key={category.id} className="mt-8" aria-labelledby={`category-${category.id}`}>
          <p className="text-xs font-semibold text-muted-foreground">{category.track}</p>
          <h2 id={`category-${category.id}`} className="text-xl font-bold">{category.id} {category.name}</h2>
          <ul className={cn(panel, "mt-3 divide-y divide-border")}>
            {items.map((c) => {
              // A certification in two categories appears twice, but an id can be used only once on a page.
              const first = c.categories[0] === category.id;
              const mine = heldIds.has(c.id);
              return (
                <li key={c.id} id={first ? c.id : undefined} className={cn("flex scroll-mt-20 flex-wrap items-start gap-x-6 gap-y-3 px-5 py-4", c.core && "bg-accent/25")}>
                  <div className="min-w-0 flex-1 basis-72 text-sm">
                    <h3 className="text-base font-semibold">{c.name} {c.core && <Badge tone="yellow">Core</Badge>}</h3>
                    <p className="mt-0.5 text-muted-foreground">{c.provider}, {c.time}</p>
                    <p className="mt-1.5">{c.skills}</p>
                    {c.categories.length > 1 && <p className="mt-1.5 text-muted-foreground">In {c.categories.join(" and ")}. It counts as one certification.</p>}
                    {c.note && <p className="mt-1.5 flex gap-2 text-muted-foreground"><Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" /> {c.note}</p>}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={c.url} target="_blank" rel="noreferrer" className={smallButton} aria-label={`Open ${c.name} on the provider's site`}>Open <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                    {mine ? (
                      <span className="inline-flex min-h-9 items-center gap-1.5 px-2 text-sm font-semibold text-success"><Check className="h-4 w-4" aria-hidden="true" /> On your list</span>
                    ) : (
                      onAdd && <button type="button" onClick={() => onAdd(c)} className={smallButton} aria-label={`Add your ${c.name}`}><Plus className="h-4 w-4" aria-hidden="true" /> I have this</button>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
      <p className="mt-8 max-w-3xl text-sm text-muted-foreground">
        These courses belong to their providers, who can rename, move or retire them. Links were last checked in December 2026. If a course has been retired, Atei Devops accepts its direct replacement from the same provider.
      </p>
    </div>
  );
}
