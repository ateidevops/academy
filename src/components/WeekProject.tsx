import { useEffect, useState } from "react";
import { CheckCircle2, ExternalLink } from "lucide-react";
import type { ProgramWeek } from "@/lib/program";
import { isWebLink, type WeekProgress } from "@/lib/programProgress";

type Project = NonNullable<WeekProgress["project"]>;

/** The weekly brief and submission: a link to the work, checked by the learner against the list. */
export default function WeekProject({ week, saved, onSave }: { week: ProgramWeek; saved?: Project; onSave: (project: Project) => void }) {
  const [draft, setDraft] = useState<Project>(saved ?? { link: "", notes: "", checked: [] });
  const [problem, setProblem] = useState("");
  const { checklist, steps, title } = week.project;

  // Saved work can arrive from the account after the page has opened.
  useEffect(() => {
    if (saved) setDraft(saved);
  }, [saved]);

  const submit = () => {
    if (!isWebLink(draft.link)) return setProblem("Paste the full link to your work, starting with https://");
    if (draft.checked.length < checklist.length) return setProblem("Tick every item in the checklist. If one isn't true yet, improve the work first.");
    setProblem("");
    onSave({ ...draft, link: draft.link.trim(), notes: draft.notes.trim(), submittedAt: new Date().toISOString() });
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-foreground/85 marker:font-semibold marker:text-primary">
        {steps.map((s) => (
          <li key={s} className="pl-1">{s}</li>
        ))}
      </ol>

      <fieldset className="mt-7">
        <legend className="text-sm font-semibold">Check your work before you submit</legend>
        <div className="mt-3 space-y-2">
          {checklist.map((item, i) => (
            <label key={item} className="flex cursor-pointer items-start gap-3 text-sm leading-6">
              <input
                type="checkbox"
                checked={draft.checked.includes(i)}
                onChange={(e) => {
                  const on = e.target.checked;
                  setDraft((d) => ({ ...d, checked: on ? [...d.checked, i] : d.checked.filter((c) => c !== i) }));
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="project-link" className="mt-6 block text-sm font-semibold">Link to your work</label>
      <input
        id="project-link"
        type="url"
        inputMode="url"
        value={draft.link}
        onChange={(e) => setDraft((d) => ({ ...d, link: e.target.value }))}
        placeholder="https://drive.google.com/…"
        aria-describedby="project-link-help"
        className="input-field mt-2 w-full"
      />
      <p id="project-link-help" className="mt-1.5 text-xs text-muted-foreground">Google Drive, Canva, a blog or a social post. Set it so that anyone with the link can view it.</p>

      <label htmlFor="project-notes" className="mt-5 block text-sm font-semibold">What would you improve next time? (optional)</label>
      <textarea
        id="project-notes"
        rows={3}
        maxLength={2000}
        value={draft.notes}
        onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
        className="input-field mt-2 w-full"
      />

      {problem && <p role="alert" className="mt-4 text-sm font-medium text-destructive">{problem}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" className="rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press">
          {saved?.submittedAt ? "Update submission" : "Submit project"}
        </button>
        {saved?.submittedAt && (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" /> Submitted
            {isWebLink(saved.link) && (
              <a href={saved.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline">
                Open it <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </p>
        )}
      </div>
    </form>
  );
}
