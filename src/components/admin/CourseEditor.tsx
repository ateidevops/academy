import { useEffect, useState, type ReactNode } from "react";
import { Plus, Trash2 } from "lucide-react";
import { ConfirmDialog, field, smallButton } from "@/components/admin/parts";
import { panel, primaryButton, secondaryButton } from "@/components/learn/styles";
import { useAdminChange } from "@/hooks/useAdminData";
import { courseProblem, saveCourse, slugify, tidyCourse } from "@/lib/admin";
import type { CourseCase, CourseSection } from "@/lib/specializationCourses";
import { cn } from "@/lib/utils";

const CASE_PARTS: { key: keyof CourseCase; label: string; long?: boolean }[] = [
  { key: "brand", label: "Brand" },
  { key: "title", label: "Title" },
  { key: "challenge", label: "Challenge", long: true },
  { key: "strategy", label: "Strategy", long: true },
  { key: "results", label: "Results", long: true },
  { key: "takeaway", label: "What to take from it", long: true },
];

const replaceAt = <T,>(list: T[], index: number, value: T) => list.map((item, i) => (i === index ? value : item));
const without = <T,>(list: T[], index: number) => list.filter((_, i) => i !== index);

function Labelled({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <label className="block text-sm font-semibold">
      {label}
      {hint && <span className="mt-0.5 block text-xs font-normal text-muted-foreground">{hint}</span>}
      <span className="mt-1.5 block font-normal">{children}</span>
    </label>
  );
}

function Group({ title, add, onAdd, children }: { title: string; add: string; onAdd: () => void; children: ReactNode }) {
  return (
    <section className={cn(panel, "space-y-4 p-5")}>
      <h3 className="text-lg font-bold">{title}</h3>
      {children}
      <button type="button" onClick={onAdd} className={smallButton}><Plus className="h-4 w-4" aria-hidden="true" /> {add}</button>
    </section>
  );
}

function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} title={label} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-destructive hover:bg-destructive/10">
      <Trash2 className="h-4 w-4" aria-hidden="true" />
    </button>
  );
}

/** Edits one course, or creates one when it arrives without an id. */
export default function CourseEditor({ course, takenIds, close }: { course: CourseSection; takenIds: string[]; close: () => void }) {
  const [draft, setDraft] = useState(course);
  const [problem, setProblem] = useState("");
  const [leaving, setLeaving] = useState(false);
  const change = useAdminChange();
  const isNew = !course.id;
  const dirty = draft !== course;
  const patch = (p: Partial<CourseSection>) => {
    setDraft((d) => ({ ...d, ...p }));
    setProblem("");
  };

  // The course may have been opened from far down the list.
  useEffect(() => window.scrollTo({ top: 0, behavior: "instant" }), []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const save = () => {
    const ready = tidyCourse(draft);
    if (isNew) ready.id = slugify(ready.title);
    const issue =
      courseProblem(ready) ??
      (!ready.id ? "Use at least one letter or number in the title." : undefined) ??
      (isNew && (takenIds.includes(ready.id) || ready.id === "program-12-week") ? "Another course already uses this title. Choose a different one." : undefined);
    setProblem(issue ?? "");
    if (!issue) change.mutate({ run: () => saveCourse(ready), done: isNew ? "Course is live" : "Changes are live" }, { onSuccess: close, onError: (e) => setProblem(e.message) });
  };

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        save();
      }}
    >
      <h2 className="text-xl font-bold">{isNew ? "New course" : `Edit ${course.title}`}</h2>

      <section className={cn(panel, "space-y-4 p-5")}>
        <Labelled label="Title" hint="Printed on new certificates. Certificates already issued keep the old title."><input value={draft.title} maxLength={120} onChange={(e) => patch({ title: e.target.value })} className={field} /></Labelled>
        <Labelled label="Short description" hint="One line on the course card."><input value={draft.description} onChange={(e) => patch({ description: e.target.value })} className={field} /></Labelled>
        <Labelled label="Lesson" hint="Put **two stars** around a line to make it a heading. Start a line with • for a point.">
          <textarea value={draft.notes} onChange={(e) => patch({ notes: e.target.value })} className={cn(field, "min-h-[320px] leading-6")} />
        </Labelled>
      </section>

      <Group title={`Flashcards (${draft.terms.length})`} add="Add a flashcard" onAdd={() => patch({ terms: [...draft.terms, { question: "", answer: "" }] })}>
        {draft.terms.map((t, i) => (
          <div key={i} className="flex items-start gap-2">
            <div className="grid flex-1 gap-2 sm:grid-cols-[1fr_2fr]">
              <textarea rows={2} aria-label={`Flashcard ${i + 1}, front`} placeholder="Front" value={t.question} onChange={(e) => patch({ terms: replaceAt(draft.terms, i, { ...t, question: e.target.value }) })} className={field} />
              <textarea rows={2} aria-label={`Flashcard ${i + 1}, back`} placeholder="Back" value={t.answer} onChange={(e) => patch({ terms: replaceAt(draft.terms, i, { ...t, answer: e.target.value }) })} className={field} />
            </div>
            <RemoveButton label={`Remove flashcard ${i + 1}`} onClick={() => patch({ terms: without(draft.terms, i) })} />
          </div>
        ))}
      </Group>

      <Group title={`Case studies (${draft.caseStudies.length})`} add="Add a case study" onAdd={() => patch({ caseStudies: [...draft.caseStudies, { brand: "", title: "", challenge: "", strategy: "", results: "", takeaway: "" }] })}>
        {draft.caseStudies.map((c, i) => (
          <fieldset key={i} className="rounded-xl border border-border p-4">
            <legend className="sr-only">Case study {i + 1}</legend>
            <div className="mb-2 flex items-center justify-between"><p className="text-sm font-bold">Case study {i + 1}</p><RemoveButton label={`Remove case study ${i + 1}`} onClick={() => patch({ caseStudies: without(draft.caseStudies, i) })} /></div>
            <div className="grid gap-3 sm:grid-cols-2">
              {CASE_PARTS.map(({ key, label, long }) => {
                const props = { value: c[key], className: field, onChange: (e: { target: { value: string } }) => patch({ caseStudies: replaceAt(draft.caseStudies, i, { ...c, [key]: e.target.value }) }) };
                return <Labelled key={key} label={label}>{long ? <textarea rows={4} {...props} /> : <input {...props} />}</Labelled>;
              })}
            </div>
          </fieldset>
        ))}
      </Group>

      <Group title={`Quiz (${draft.quiz.length})`} add="Add a question" onAdd={() => patch({ quiz: [...draft.quiz, { q: "", options: ["", "", "", ""], correct: 0 }] })}>
        <p className="text-sm text-muted-foreground">Mark the correct answer with the round button. Learners need 80% to pass.</p>
        {draft.quiz.map((q, i) => (
          <fieldset key={i} className="rounded-xl border border-border p-4">
            <legend className="sr-only">Question {i + 1}</legend>
            <div className="flex items-start gap-2">
              <textarea rows={2} aria-label={`Question ${i + 1}`} placeholder={`Question ${i + 1}`} value={q.q} onChange={(e) => patch({ quiz: replaceAt(draft.quiz, i, { ...q, q: e.target.value }) })} className={cn(field, "font-semibold")} />
              <RemoveButton label={`Remove question ${i + 1}`} onClick={() => patch({ quiz: without(draft.quiz, i) })} />
            </div>
            <div className="mt-3 grid gap-2 sm:grid-cols-2">
              {q.options.map((option, o) => (
                <div key={o} className="flex items-center gap-2">
                  <input type="radio" name={`question-${i}`} checked={q.correct === o} onChange={() => patch({ quiz: replaceAt(draft.quiz, i, { ...q, correct: o }) })} aria-label={`Question ${i + 1}: answer ${o + 1} is correct`} className="h-4 w-4 accent-[hsl(var(--primary))]" />
                  <input aria-label={`Question ${i + 1}, answer ${o + 1}`} placeholder={`Answer ${o + 1}`} value={option} onChange={(e) => patch({ quiz: replaceAt(draft.quiz, i, { ...q, options: replaceAt(q.options, o, e.target.value) }) })} className={field} />
                </div>
              ))}
            </div>
          </fieldset>
        ))}
      </Group>

      <div className={cn(panel, "sticky bottom-4 flex flex-wrap items-center justify-end gap-3 p-4")}>
        {problem && <p role="alert" className="mr-auto text-sm font-medium text-destructive">{problem}</p>}
        <button type="button" onClick={() => (dirty ? setLeaving(true) : close())} className={secondaryButton}>Cancel</button>
        <button type="submit" disabled={change.isPending || !dirty} className={primaryButton}>{change.isPending ? "Saving…" : "Save for everyone"}</button>
      </div>
      <ConfirmDialog ask={leaving ? { title: "Leave without saving?", body: "Your changes to this course will be lost.", action: "Leave", run: close } : null} close={() => setLeaving(false)} />
    </form>
  );
}
