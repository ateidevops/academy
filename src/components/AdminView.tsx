import { useMemo, useState } from "react";
import { Plus, Trash2, RotateCcw, Save, X, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import type { CourseSection, CourseQuiz, CourseTerm, CourseCase } from "@/lib/specializationCourses";
import { useModules, BUILTIN_IDS, emptyModule, slugify } from "@/lib/moduleRegistry";
import ConversionDashboard from "@/components/ConversionDashboard";

const emptyQuiz = (): CourseQuiz => ({ q: "", options: ["", "", "", ""], correct: 0 });
const emptyTerm = (): CourseTerm => ({ question: "", answer: "" });
const emptyCase = (): CourseCase => ({ title: "", brand: "", challenge: "", strategy: "", results: "", takeaway: "" });

export default function AdminView() {
  const { modules, overlay, saveModule, deleteModule, resetModule } = useModules();
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState<CourseSection | null>(null);

  const isNew = editingId === "__new__";
  const customIds = useMemo(() => new Set(overlay.custom.map((c) => c.id)), [overlay.custom]);

  const startEdit = (m: CourseSection) => {
    setEditingId(m.id);
    setDraft(JSON.parse(JSON.stringify(m)) as CourseSection);
  };

  const startNew = () => {
    setEditingId("__new__");
    setDraft(emptyModule(""));
  };

  const patch = (p: Partial<CourseSection>) => setDraft((d) => (d ? { ...d, ...p } : d));

  const commit = () => {
    if (!draft) return;
    const title = draft.title.trim();
    if (!title) {
      toast.error("Give the module a title first");
      return;
    }
    const id = draft.id.trim() || slugify(title) || `module-${Date.now()}`;
    if (isNew && modules.some((m) => m.id === id)) {
      toast.error("A module with that name already exists");
      return;
    }
    saveModule({ ...draft, id, title });
    toast.success(isNew ? "Module created" : "Module saved");
    setEditingId(null);
    setDraft(null);
  };

  const remove = (m: CourseSection) => {
    deleteModule(m.id);
    toast.success(BUILTIN_IDS.has(m.id) ? "Module hidden from the academy" : "Module deleted");
    if (editingId === m.id) {
      setEditingId(null);
      setDraft(null);
    }
  };

  if (draft) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-xl sm:text-2xl font-display font-bold">
            {isNew ? "New module" : `Editing: ${draft.title || "Untitled"}`}
          </h2>
          <div className="flex gap-2">
            <Button variant="ghost" size="sm" onClick={() => { setDraft(null); setEditingId(null); }}>
              <X className="w-4 h-4 mr-1" /> Cancel
            </Button>
            <Button size="sm" onClick={commit}>
              <Save className="w-4 h-4 mr-1" /> Save
            </Button>
          </div>
        </div>

        <section className="bg-card border border-border rounded-xl p-4 space-y-3">
          <div>
            <Label>Title</Label>
            <Input value={draft.title} onChange={(e) => patch({ title: e.target.value })} placeholder="e.g. Email Marketing" />
          </div>
          <div>
            <Label>Short description</Label>
            <Input value={draft.description} onChange={(e) => patch({ description: e.target.value })} placeholder="One line shown on the course card" />
          </div>
          <div>
            <Label>Web address name</Label>
            <Input
              value={draft.id}
              disabled={!isNew}
              onChange={(e) => patch({ id: slugify(e.target.value) })}
              placeholder={slugify(draft.title) || "auto from title"}
            />
          </div>
        </section>

        <section className="bg-card border border-border rounded-xl p-4 space-y-2">
          <Label>Lessons</Label>
          <p className="text-xs text-muted-foreground">
            Use **bold** for a heading line and start bullet lines with •
          </p>
          <Textarea
            className="min-h-[280px] font-mono text-xs"
            value={draft.notes}
            onChange={(e) => patch({ notes: e.target.value })}
          />
        </section>

        <section className="bg-card border border-border rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between">
            <Label>Flashcards ({draft.terms.length})</Label>
            <Button size="sm" variant="outline" onClick={() => patch({ terms: [...draft.terms, emptyTerm()] })}>
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          </div>
          {draft.terms.map((t, i) => (
            <div key={i} className="grid gap-2 sm:grid-cols-[1fr_1fr_auto] items-start">
              <Input value={t.question} placeholder="Front" onChange={(e) => {
                const terms = [...draft.terms]; terms[i] = { ...t, question: e.target.value }; patch({ terms });
              }} />
              <Input value={t.answer} placeholder="Back" onChange={(e) => {
                const terms = [...draft.terms]; terms[i] = { ...t, answer: e.target.value }; patch({ terms });
              }} />
              <Button size="icon" variant="ghost" onClick={() => patch({ terms: draft.terms.filter((_, j) => j !== i) })}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
            </div>
          ))}
        </section>

        <section className="bg-card border border-border rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <Label>Quiz questions ({draft.quiz.length})</Label>
            <Button size="sm" variant="outline" onClick={() => patch({ quiz: [...draft.quiz, emptyQuiz()] })}>
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          </div>
          {draft.quiz.map((q, i) => (
            <div key={i} className="border border-border rounded-lg p-3 space-y-2">
              <div className="flex gap-2">
                <Input value={q.q} placeholder={`Question ${i + 1}`} onChange={(e) => {
                  const quiz = [...draft.quiz]; quiz[i] = { ...q, q: e.target.value }; patch({ quiz });
                }} />
                <Button size="icon" variant="ghost" onClick={() => patch({ quiz: draft.quiz.filter((_, j) => j !== i) })}>
                  <Trash2 className="w-4 h-4 text-destructive" />
                </Button>
              </div>
              <div className="grid gap-2 sm:grid-cols-2">
                {q.options.map((opt, oi) => (
                  <div key={oi} className="flex items-center gap-2">
                    <input
                      type="radio"
                      checked={q.correct === oi}
                      onChange={() => { const quiz = [...draft.quiz]; quiz[i] = { ...q, correct: oi }; patch({ quiz }); }}
                      aria-label={`Mark option ${oi + 1} correct`}
                    />
                    <Input value={opt} placeholder={`Option ${oi + 1}`} onChange={(e) => {
                      const quiz = [...draft.quiz];
                      const options = [...q.options]; options[oi] = e.target.value;
                      quiz[i] = { ...q, options }; patch({ quiz });
                    }} />
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-muted-foreground">Select the round button next to the correct answer.</p>
            </div>
          ))}
        </section>

        <section className="bg-card border border-border rounded-xl p-4 space-y-4">
          <div className="flex items-center justify-between">
            <Label>Case studies ({draft.caseStudies.length})</Label>
            <Button size="sm" variant="outline" onClick={() => patch({ caseStudies: [...draft.caseStudies, emptyCase()] })}>
              <Plus className="w-4 h-4 mr-1" /> Add
            </Button>
          </div>
          {draft.caseStudies.map((c, i) => {
            const set = (p: Partial<CourseCase>) => {
              const caseStudies = [...draft.caseStudies]; caseStudies[i] = { ...c, ...p }; patch({ caseStudies });
            };
            return (
              <div key={i} className="border border-border rounded-lg p-3 space-y-2">
                <div className="flex gap-2">
                  <Input value={c.brand} placeholder="Brand" onChange={(e) => set({ brand: e.target.value })} />
                  <Input value={c.title} placeholder="Title" onChange={(e) => set({ title: e.target.value })} />
                  <Button size="icon" variant="ghost" onClick={() => patch({ caseStudies: draft.caseStudies.filter((_, j) => j !== i) })}>
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
                <Textarea value={c.challenge} placeholder="Challenge" onChange={(e) => set({ challenge: e.target.value })} />
                <Textarea value={c.strategy} placeholder="Strategy" onChange={(e) => set({ strategy: e.target.value })} />
                <Textarea value={c.results} placeholder="Results" onChange={(e) => set({ results: e.target.value })} />
                <Textarea value={c.takeaway} placeholder="Takeaway" onChange={(e) => set({ takeaway: e.target.value })} />
              </div>
            );
          })}
        </section>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-xl sm:text-2xl font-display font-bold">Manage modules</h2>
          <p className="text-sm text-muted-foreground">Create, edit or remove modules, lessons and quizzes.</p>
        </div>
        <Button size="sm" onClick={startNew}>
          <Plus className="w-4 h-4 mr-1" /> New module
        </Button>
      </div>

      <ConversionDashboard />

      {overlay.hidden.length > 0 && (
        <div className="bg-card border border-border rounded-xl p-4">
          <p className="text-sm font-medium mb-2">Hidden modules</p>
          <div className="flex flex-wrap gap-2">
            {overlay.hidden.map((id) => (
              <Button key={id} size="sm" variant="outline" onClick={() => { resetModule(id); toast.success("Module restored"); }}>
                <RotateCcw className="w-3.5 h-3.5 mr-1" /> {id}
              </Button>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2">
        {modules.map((m) => {
          const custom = customIds.has(m.id);
          const edited = !!overlay.overrides[m.id];
          return (
            <div key={m.id} className="bg-card border border-border rounded-xl p-4 flex items-center gap-3">
              <button onClick={() => startEdit(m)} className="flex-1 text-left min-w-0">
                <div className="flex items-center gap-2">
                  <span className="font-medium truncate">{m.title}</span>
                  <span className={cn(
                    "text-[10px] px-1.5 py-0.5 rounded-full border",
                    custom ? "border-primary/40 text-primary" : "border-border text-muted-foreground",
                  )}>
                    {custom ? "custom" : edited ? "edited" : "built-in"}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground truncate">
                  {m.terms.length} flashcards · {m.quiz.length} quiz questions · {m.caseStudies.length} case studies
                </p>
              </button>
              {edited && !custom && (
                <Button size="sm" variant="ghost" onClick={() => { resetModule(m.id); toast.success("Reset to original"); }}>
                  <RotateCcw className="w-4 h-4" />
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={() => remove(m)}>
                <Trash2 className="w-4 h-4 text-destructive" />
              </Button>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
