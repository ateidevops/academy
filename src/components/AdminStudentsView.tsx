import { Fragment, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { ChevronDown, Loader2, Search } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { cn } from "@/lib/utils";
import { useModules } from "@/lib/moduleRegistry";
import type { QuizAttempt } from "@/lib/careerData";
import { courseCompletion, type CourseProgress } from "@/components/KnowledgeCenterView";

interface StudentRecord {
  id: string;
  name: string;
  email: string;
  joined: string;
  progress: Record<string, CourseProgress>;
  quizzes: QuizAttempt[];
  lastActive?: string;
}

type SortKey = "lastActive" | "avg" | "completed" | "name";

async function loadStudents(): Promise<StudentRecord[]> {
  const [profiles, states] = await Promise.all([
    supabase.from("profiles").select("id, full_name, email, created_at"),
    supabase.from("user_state").select("user_id, key, value, updated_at").in("key", ["cmo-kc-progress", "cmo-quiz-history"]),
  ]);
  if (profiles.error) throw profiles.error;
  if (states.error) throw states.error;

  const byId = new Map<string, StudentRecord>();
  for (const p of profiles.data ?? []) {
    byId.set(p.id, {
      id: p.id,
      name: p.full_name?.trim() || "",
      email: p.email ?? "",
      joined: p.created_at,
      progress: {},
      quizzes: [],
    });
  }
  for (const row of states.data ?? []) {
    const s = byId.get(row.user_id);
    if (!s) continue;
    if (row.key === "cmo-kc-progress") s.progress = (row.value ?? {}) as unknown as Record<string, CourseProgress>;
    if (row.key === "cmo-quiz-history") s.quizzes = Array.isArray(row.value) ? (row.value as unknown as QuizAttempt[]) : [];
    if (!s.lastActive || row.updated_at > s.lastActive) s.lastActive = row.updated_at;
  }
  return [...byId.values()];
}

function formatDate(iso?: string) {
  return iso ? new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" }) : "Never";
}

/** Admin view of every learner's course progress. Reads are allowed by the admin RLS policies. */
export default function AdminStudentsView() {
  const { modules } = useModules();
  const { data, isLoading, error, refetch, isFetching } = useQuery({ queryKey: ["admin-students"], queryFn: loadStudents });
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<SortKey>("lastActive");
  const [open, setOpen] = useState<string | null>(null);

  const students = useMemo(() => {
    return (data ?? []).map((s) => {
      const perCourse = modules.map((m) => ({ module: m, pct: courseCompletion(m, s.progress[m.id]) }));
      const started = perCourse.filter((c) => c.pct > 0).length;
      const completed = perCourse.filter((c) => c.pct >= 100).length;
      const avg = perCourse.length ? Math.round(perCourse.reduce((a, c) => a + c.pct, 0) / perCourse.length) : 0;
      return { ...s, perCourse, started, completed, avg };
    });
  }, [data, modules]);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = q ? students.filter((s) => `${s.name} ${s.email}`.toLowerCase().includes(q)) : students;
    return [...list].sort((a, b) => {
      if (sort === "name") return (a.name || a.email).localeCompare(b.name || b.email);
      if (sort === "avg") return b.avg - a.avg;
      if (sort === "completed") return b.completed - a.completed;
      return (b.lastActive ?? "").localeCompare(a.lastActive ?? "");
    });
  }, [students, query, sort]);

  const weekAgo = new Date(Date.now() - 7 * 864e5).toISOString();
  const activeThisWeek = students.filter((s) => (s.lastActive ?? "") >= weekAgo).length;
  const totalCompletions = students.reduce((a, s) => a + s.completed, 0);

  const courseStats = useMemo(
    () =>
      modules
        .map((m) => {
          const pcts = students.map((s) => courseCompletion(m, s.progress[m.id]));
          return { module: m, started: pcts.filter((p) => p > 0).length, completed: pcts.filter((p) => p >= 100).length };
        })
        .sort((a, b) => b.started - a.started),
    [modules, students],
  );

  if (isLoading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading students…
      </p>
    );
  }

  if (error) {
    return (
      <div className="rounded-3xl border-2 border-destructive bg-destructive/10 p-6">
        <p className="font-display text-lg font-bold">Couldn't load student progress</p>
        <p className="mt-1 text-sm">
          Make sure the admin roles database update has been applied and your account has the admin role. Error: {(error as Error).message}
        </p>
        <button type="button" onClick={() => refetch()} className="mt-4 rounded-full bg-card px-5 py-2 text-sm font-semibold pop-sm">
          Try again
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <section className="grid gap-4 sm:grid-cols-3" aria-label="Summary">
        <Tile tone="bg-pop-blue text-white" value={students.length} label="Registered students" />
        <Tile tone="bg-pop-yellow" value={activeThisWeek} label="Active in the last 7 days" />
        <Tile tone="bg-pop-mint" value={totalCompletions} label="Course completions" />
      </section>

      <section>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h2 className="font-display text-xl font-bold">Students</h2>
          <div className="flex flex-wrap gap-2">
            <label className="relative">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search by name or email"
                aria-label="Search students"
                className="h-10 w-60 rounded-full bg-card pl-9 pr-4 text-sm pop-sm focus:outline-none"
              />
            </label>
            <select
              value={sort}
              onChange={(e) => setSort(e.target.value as SortKey)}
              aria-label="Sort students"
              className="h-10 rounded-full bg-card px-4 text-sm font-medium pop-sm"
            >
              <option value="lastActive">Recently active</option>
              <option value="avg">Highest progress</option>
              <option value="completed">Most completed</option>
              <option value="name">Name</option>
            </select>
            <button type="button" onClick={() => refetch()} disabled={isFetching} className="h-10 rounded-full bg-card px-4 text-sm font-semibold pop-sm disabled:opacity-60">
              {isFetching ? "Refreshing…" : "Refresh"}
            </button>
          </div>
        </div>

        {shown.length === 0 ? (
          <p className="mt-6 rounded-3xl border-2 border-dashed border-ink bg-card p-8 text-center text-sm text-muted-foreground">
            {students.length === 0 ? "No students have signed up yet." : `No student matches "${query}".`}
          </p>
        ) : (
          <div className="mt-5 overflow-x-auto rounded-3xl bg-card pop-sm">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="border-b-2 border-ink text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className="px-5 py-3 font-semibold">Student</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Overall</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Started</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Completed</th>
                  <th scope="col" className="px-3 py-3 font-semibold">Last active</th>
                  <th scope="col" className="px-3 py-3"><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody>
                {shown.map((s) => {
                  const isOpen = open === s.id;
                  return (
                    <Fragment key={s.id}>
                      <tr className="border-b border-border last:border-0">
                        <td className="px-5 py-3">
                          <p className="font-semibold">{s.name || s.email || "Unnamed learner"}</p>
                          {s.name && s.email && <p className="text-xs text-muted-foreground">{s.email}</p>}
                        </td>
                        <td className="px-3 py-3">
                          <div className="flex items-center gap-2">
                            <div className="h-2.5 w-20 overflow-hidden rounded-full border border-ink bg-secondary">
                              <div className="h-full bg-pop-blue" style={{ width: `${s.avg}%` }} />
                            </div>
                            <span className="font-semibold">{s.avg}%</span>
                          </div>
                        </td>
                        <td className="px-3 py-3">{s.started}/{modules.length}</td>
                        <td className="px-3 py-3">{s.completed}</td>
                        <td className="px-3 py-3 text-muted-foreground">{formatDate(s.lastActive)}</td>
                        <td className="px-3 py-3 text-right">
                          <button
                            type="button"
                            onClick={() => setOpen(isOpen ? null : s.id)}
                            aria-expanded={isOpen}
                            className="inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold hover:bg-secondary"
                          >
                            Courses <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="border-b border-border bg-secondary/40">
                          <td colSpan={6} className="px-5 py-4">
                            <StudentDetail student={s} />
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section>
        <h2 className="font-display text-xl font-bold">Courses</h2>
        <p className="mt-1 text-sm text-muted-foreground">How many students have started and finished each course.</p>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {courseStats.map((c) => (
            <li key={c.module.id} className="rounded-2xl bg-card p-4 pop-sm">
              <p className="font-semibold leading-snug">{c.module.title}</p>
              <p className="mt-1 text-xs text-muted-foreground">
                <strong className="text-foreground">{c.started}</strong> started, <strong className="text-foreground">{c.completed}</strong> completed
              </p>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}

function StudentDetail({ student }: { student: StudentRecord & { perCourse: { module: { id: string; title: string }; pct: number }[] } }) {
  const started = student.perCourse.filter((c) => c.pct > 0);
  const quizzes = [...student.quizzes].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  return (
    <div className="grid gap-6 md:grid-cols-[1.4fr_1fr]">
      <div>
        <p className="text-xs font-semibold text-muted-foreground">Joined {formatDate(student.joined)}</p>
        {started.length === 0 ? (
          <p className="mt-2 text-sm">Hasn't started any course yet.</p>
        ) : (
          <ul className="mt-2 space-y-2">
            {started.map((c) => (
              <li key={c.module.id} className="flex items-center gap-3 text-sm">
                <span className="min-w-0 flex-1 truncate">{c.module.title}</span>
                <div className="h-2.5 w-28 overflow-hidden rounded-full border border-ink bg-card">
                  <div className={cn("h-full", c.pct >= 100 ? "bg-pop-mint" : "bg-pop-blue")} style={{ width: `${c.pct}%` }} />
                </div>
                <span className="w-10 text-right font-semibold">{c.pct}%</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <p className="text-xs font-semibold text-muted-foreground">Latest quizzes</p>
        {quizzes.length === 0 ? (
          <p className="mt-2 text-sm">No quizzes taken.</p>
        ) : (
          <ul className="mt-2 space-y-1.5 text-sm">
            {quizzes.map((q) => (
              <li key={q.id} className="flex justify-between gap-3">
                <span className="min-w-0 truncate">{q.sectionTitle}</span>
                <span className="shrink-0 font-semibold">{q.score}/{q.total}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Tile({ tone, value, label }: { tone: string; value: number; label: string }) {
  return (
    <div className={cn("rounded-3xl p-5 pop-sm", tone)}>
      <p className="font-display text-3xl font-extrabold">{value}</p>
      <p className="mt-1 text-sm font-medium opacity-80">{label}</p>
    </div>
  );
}
