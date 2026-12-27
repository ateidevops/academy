import { useState } from "react";
import { ChevronDown, Search } from "lucide-react";
import { ItemGrid } from "@/components/learn/ItemCard";
import { panel, secondaryButton } from "@/components/learn/styles";
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Switch } from "@/components/ui/switch";
import type { LearningItem } from "@/lib/learningItems";

const PROGRESS = ["All", "Not started", "In progress", "Completed"];

const progressOf = (i: LearningItem) => (i.pct >= 100 ? "Completed" : i.started ? "In progress" : "Not started");

/** Filter bar and card grid, shared by My learning and All courses. */
export default function ItemBrowser({ items, searchLabel, query, onQuery, startedOnly = false }: {
  items: LearningItem[];
  searchLabel: string;
  query: string;
  onQuery: (query: string) => void;
  startedOnly?: boolean;
}) {
  const [progress, setProgress] = useState("All");
  const [type, setType] = useState("All");
  const [earnedOnly, setEarnedOnly] = useState(false);

  const words = query.toLowerCase().split(/\s+/).filter(Boolean);
  const shown = items.filter((i) => {
    const text = `${i.title} ${i.description} ${i.tag}`.toLowerCase();
    return words.every((w) => text.includes(w)) && (progress === "All" || progressOf(i) === progress) && (type === "All" || i.tag === type) && (!earnedOnly || i.certificate);
  });
  const reset = () => {
    onQuery("");
    setProgress("All");
    setType("All");
    setEarnedOnly(false);
  };

  return (
    <>
      <p className="mt-6 text-sm" aria-live="polite">{shown.length === items.length ? `${items.length} ${items.length === 1 ? "result" : "results"}` : `${shown.length} of ${items.length} results`}</p>
      <div className={`mt-4 flex flex-wrap items-center gap-x-6 gap-y-3 p-4 ${panel}`}>
        <div className="relative w-full sm:w-72">
          <input
            type="search"
            value={query}
            onChange={(e) => onQuery(e.target.value)}
            aria-label={searchLabel}
            placeholder={searchLabel}
            className="h-10 w-full rounded-full border border-muted-foreground/60 bg-card pl-4 pr-10 text-sm placeholder:text-muted-foreground"
          />
          <Search className="pointer-events-none absolute right-4 top-3 h-4 w-4 text-muted-foreground" aria-hidden="true" />
        </div>
        <span className="hidden text-sm text-muted-foreground sm:block">Filter by:</span>
        <label className="flex items-center gap-3 text-sm font-semibold">
          Certificate earned <Switch checked={earnedOnly} onCheckedChange={setEarnedOnly} />
        </label>
        <Filter label="Progress" value={progress} options={startedOnly ? PROGRESS.filter((p) => p !== "Not started") : PROGRESS} onChange={setProgress} />
        <Filter label="Content type" value={type} options={["All", ...new Set(items.map((i) => i.tag))]} onChange={setType} />
      </div>
      <div className="mt-6">
        {shown.length > 0 ? (
          <ItemGrid items={shown} />
        ) : (
          <div className="py-12 text-center">
            <h2 className="text-lg font-bold">Nothing matches</h2>
            <p className="mt-1 text-sm text-muted-foreground">Try a broader word, or clear the filters.</p>
            <button type="button" onClick={reset} className={`mt-4 ${secondaryButton}`}>Clear filters</button>
          </div>
        )}
      </div>
    </>
  );
}

function Filter({ label, value, options, onChange }: { label: string; value: string; options: string[]; onChange: (v: string) => void }) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex min-h-10 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold">
        {value === "All" ? label : `${label}: ${value}`} <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-52">
        <DropdownMenuRadioGroup value={value} onValueChange={onChange}>
          {options.map((o) => <DropdownMenuRadioItem key={o} value={o}>{o}</DropdownMenuRadioItem>)}
        </DropdownMenuRadioGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
