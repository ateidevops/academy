import { useState } from "react";
import { Link } from "react-router-dom";
import { Plus } from "lucide-react";
import CourseEditor from "@/components/admin/CourseEditor";
import { Badge, ConfirmDialog, LoadError, Loading, SearchBox, smallButton, type Confirmation } from "@/components/admin/parts";
import { panel, primaryButton } from "@/components/learn/styles";
import { useAdminChange } from "@/hooks/useAdminData";
import { emptyCourse, resetCourse, setCourseHidden } from "@/lib/admin";
import { useModules, type ManagedCourse } from "@/lib/moduleRegistry";
import type { CourseSection } from "@/lib/specializationCourses";
import { cn } from "@/lib/utils";

const count = (n: number, one: string, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export default function CoursesView() {
  const { managed, isLoading, error } = useModules();
  const change = useAdminChange();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<CourseSection | null>(null);
  const [ask, setAsk] = useState<Confirmation | null>(null);

  if (isLoading) return <Loading>Loading courses…</Loading>;
  // Editing on top of a list that failed to load could overwrite someone's saved changes.
  if (error) return <LoadError title="Couldn't load the saved courses" error={error} retry={() => window.location.reload()} />;
  if (editing) return <CourseEditor course={editing} takenIds={managed.map((m) => m.course.id)} close={() => setEditing(null)} />;

  const q = query.trim().toLowerCase();
  const shown = managed.filter((m) => m.course.title.toLowerCase().includes(q));

  const hide = ({ course }: ManagedCourse) =>
    setAsk({
      title: `Hide ${course.title}?`,
      body: "It disappears from the site for every learner. Their progress and certificates are kept, and you can show it again at any time.",
      action: "Hide",
      run: () => change.mutate({ run: () => setCourseHidden(course.id, true), done: "Course hidden" }),
    });
  const reset = ({ course }: ManagedCourse) =>
    setAsk({
      title: `Put back the original ${course.title}?`,
      body: "Every edit made to this course is deleted, for all learners. This can't be undone.",
      action: "Put back the original",
      run: () => change.mutate({ run: () => resetCourse(course.id), done: "Original course is back" }),
    });

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h2 className="text-xl font-bold">{managed.length} courses</h2>
          <p className="mt-1 text-sm text-muted-foreground">Changes go live for every learner as soon as you save.</p>
        </div>
        <SearchBox value={query} onChange={setQuery} label="Search courses" />
        <button type="button" onClick={() => setEditing(emptyCourse())} className={primaryButton}><Plus className="h-4 w-4" aria-hidden="true" /> New course</button>
      </div>
      <ul className={cn(panel, "mt-5 divide-y divide-border")}>
        {shown.map((m) => {
          const { course, hidden, kind } = m;
          return (
            <li key={course.id} className="flex flex-wrap items-center gap-2 px-5 py-4">
              <div className="min-w-0 flex-1 basis-64">
                <p className="font-semibold">
                  {hidden ? course.title : <Link to={`/course/${course.id}`} className="hover:underline">{course.title}</Link>} {hidden && <Badge tone="yellow">Hidden</Badge>} {kind === "edited" && <Badge>Edited</Badge>} {kind === "custom" && <Badge tone="blue">Added</Badge>}
                </p>
                <p className="mt-0.5 text-xs text-muted-foreground">{count(course.terms.length, "flashcard")}, {count(course.quiz.length, "quiz question")}, {count(course.caseStudies.length, "case study", "case studies")}</p>
              </div>
              {kind === "edited" && <button type="button" disabled={change.isPending} onClick={() => reset(m)} className={smallButton} aria-label={`Put back the original ${course.title}`}>Undo edits</button>}
              {hidden ? (
                <button type="button" disabled={change.isPending} onClick={() => change.mutate({ run: () => setCourseHidden(course.id, false), done: "Course visible again" })} className={smallButton} aria-label={`Show ${course.title}`}>Show</button>
              ) : (
                <button type="button" disabled={change.isPending} onClick={() => hide(m)} className={smallButton} aria-label={`Hide ${course.title}`}>Hide</button>
              )}
              <button type="button" onClick={() => setEditing(course)} className={smallButton} aria-label={`Edit ${course.title}`}>Edit</button>
            </li>
          );
        })}
        {shown.length === 0 && <li className="p-8 text-center text-sm text-muted-foreground">No course matches "{query}".</li>}
      </ul>
      <ConfirmDialog ask={ask} close={() => setAsk(null)} />
    </section>
  );
}
