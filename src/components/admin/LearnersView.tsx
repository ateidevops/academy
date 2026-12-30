import { Fragment, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { ChevronDown, Download } from "lucide-react";
import { Badge, ConfirmDialog, Empty, formatDay, LoadError, Loading, SearchBox, smallButton, td, th, type Confirmation } from "@/components/admin/parts";
import { panel } from "@/components/learn/styles";
import { useAdminChange, useInvitations, usePeople } from "@/hooks/useAdminData";
import { useRole } from "@/hooks/useRole";
import { personLabel, ROLE_LABELS, setInvited, setSuspended, toCsv } from "@/lib/admin";
import { reminderStatus } from "@/lib/confirmReminder";
import { useModules } from "@/lib/moduleRegistry";
import { isActive, isQuiet, withStats, type PersonStats } from "@/lib/peopleStats";
import { PROGRAM_WEEKS } from "@/lib/program";
import { cn } from "@/lib/utils";

const STEP = 50;

const FILTERS: { id: string; label: string; test: (p: PersonStats) => boolean }[] = [
  { id: "all", label: "Everyone", test: () => true },
  { id: "active", label: "Active this week", test: (p) => isActive(p) },
  { id: "quiet", label: "Quiet for 2 weeks", test: (p) => isQuiet(p) },
  { id: "unconfirmed", label: "Email not confirmed", test: (p) => !p.confirmed },
  { id: "suspended", label: "Suspended", test: (p) => p.suspended },
];

const SORTS: { id: string; label: string; compare: (a: PersonStats, b: PersonStats) => number }[] = [
  { id: "newest", label: "Newest first", compare: (a, b) => b.joined.localeCompare(a.joined) },
  { id: "active", label: "Recently active", compare: (a, b) => (b.lastActive ?? "").localeCompare(a.lastActive ?? "") },
  { id: "completed", label: "Most courses finished", compare: (a, b) => b.completed - a.completed || b.courses.length - a.courses.length },
  { id: "name", label: "Name", compare: (a, b) => personLabel(a).localeCompare(personLabel(b)) },
];

function download(people: PersonStats[]) {
  const rows = people.map((p) => [p.name, p.email, p.joined.slice(0, 10), p.lastActive?.slice(0, 10) ?? "", p.courses.length, p.completed, p.programWeeks, p.suspended ? "Suspended" : p.confirmed ? "Open" : "Email not confirmed"]);
  const csv = toCsv([["Name", "Email", "Joined", "Last active", "Courses started", "Courses finished", "Program weeks finished", "Account"], ...rows]);
  // The mark at the start makes Excel read accented names correctly.
  const url = URL.createObjectURL(new Blob(["\ufeff", csv], { type: "text/csv" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `academy-learners-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export default function LearnersView() {
  const { isSuperAdmin } = useRole();
  const { modules } = useModules();
  const { data, error, refetch } = usePeople();
  const invitations = useInvitations();
  const change = useAdminChange();
  const [params, setParams] = useSearchParams();
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState(SORTS[0]);
  const [limit, setLimit] = useState(STEP);
  const [open, setOpen] = useState<string | null>(null);
  const [ask, setAsk] = useState<Confirmation | null>(null);
  const filter = FILTERS.find((f) => f.id === params.get("show")) ?? FILTERS[0];

  const people = useMemo(() => withStats(data ?? [], modules), [data, modules]);

  if (error) return <LoadError title="Couldn't load learners" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading learners…</Loading>;

  const invited = new Set(invitations.data?.map((i) => i.user_id));
  const q = query.trim().toLowerCase();
  const shown = people.filter((p) => filter.test(p) && `${p.name} ${p.email}`.toLowerCase().includes(q)).sort(sort.compare);

  const toggleSuspended = (p: PersonStats) => {
    if (p.suspended) return change.mutate({ run: () => setSuspended(p.id, false), done: "Account restored" });
    setAsk({
      title: `Suspend ${personLabel(p)}?`,
      body: "They'll be signed out within an hour and can't sign in again. Their progress and certificates are kept, and you can restore the account at any time.",
      action: "Suspend",
      run: () => change.mutate({ run: () => setSuspended(p.id, true), done: "Account suspended" }),
    });
  };

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="mr-auto text-xl font-bold" aria-live="polite">{shown.length === people.length ? `${people.length} ${people.length === 1 ? "account" : "accounts"}` : `${shown.length} of ${people.length} accounts`}</h2>
        <SearchBox value={query} onChange={setQuery} label="Search by name or email" />
        <select aria-label="Show" value={filter.id} onChange={(e) => setParams(e.target.value === "all" ? {} : { show: e.target.value }, { replace: true })} className="h-10 rounded-full border border-input bg-card px-4 text-sm font-medium">
          {FILTERS.map((f) => <option key={f.id} value={f.id}>{f.label}</option>)}
        </select>
        <select aria-label="Sort by" value={sort.id} onChange={(e) => setSort(SORTS.find((s) => s.id === e.target.value)!)} className="h-10 rounded-full border border-input bg-card px-4 text-sm font-medium">
          {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
        </select>
        <button type="button" disabled={shown.length === 0} onClick={() => download(shown)} className={cn(smallButton, "min-h-10")}><Download className="h-4 w-4" aria-hidden="true" /> Download list</button>
      </div>

      <div className="mt-5">
        {shown.length === 0 ? (
          <Empty>{people.length === 0 ? "Nobody has signed up yet." : "Nobody matches."}</Empty>
        ) : (
          <div className={cn(panel, "relative overflow-x-auto")}>
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead className="border-b border-border text-xs text-muted-foreground">
                <tr>
                  <th scope="col" className={th}>Learner</th>
                  <th scope="col" className={th}>Courses finished</th>
                  <th scope="col" className={th}>12-week program</th>
                  <th scope="col" className={th}>Joined</th>
                  <th scope="col" className={th}>Last active</th>
                  <th scope="col" className={th}><span className="sr-only">Details</span></th>
                </tr>
              </thead>
              <tbody>
                {shown.slice(0, limit).map((p) => {
                  const isOpen = open === p.id;
                  const reminder = reminderStatus(p);
                  return (
                    <Fragment key={p.id}>
                      <tr className="border-t border-border first:border-0">
                        <td className={td}>
                          <p className="font-semibold">
                            {personLabel(p)} {p.role !== "student" && <Badge tone="blue">{ROLE_LABELS[p.role]}</Badge>} {p.suspended && <Badge tone="red">Suspended</Badge>}{" "}
                            {invited.has(p.id) && <Badge>Joining Atei Devops</Badge>} {!p.confirmed && <Badge tone="yellow">Email not confirmed</Badge>}{" "}
                            {reminder && <span className="whitespace-nowrap text-xs font-medium text-muted-foreground">{reminder}</span>}
                          </p>
                          {p.name && <p className="text-xs text-muted-foreground">{p.email}</p>}
                        </td>
                        <td className={td}>{p.completed} <span className="text-muted-foreground">of {p.courses.length} started</span></td>
                        <td className={td}>{p.programWeeks} <span className="text-muted-foreground">of {PROGRAM_WEEKS.length} weeks</span></td>
                        <td className={cn(td, "whitespace-nowrap")}>{formatDay(p.joined)}</td>
                        <td className={cn(td, "whitespace-nowrap")}>{formatDay(p.lastActive)}</td>
                        <td className={cn(td, "text-right")}>
                          <button type="button" onClick={() => setOpen(isOpen ? null : p.id)} aria-expanded={isOpen} aria-label={`Details for ${personLabel(p)}`} className={smallButton}>
                            Details <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                      {isOpen && (
                        <tr className="bg-secondary/50">
                          <td colSpan={6} className="p-5">
                            <Details person={p} />
                            {isSuperAdmin && p.role === "student" && (
                              <div className="mt-5 flex flex-wrap gap-2">
                                {invitations.data && !invited.has(p.id) && !p.suspended && (
                                  <button type="button" disabled={change.isPending} onClick={() => change.mutate({ run: () => setInvited(p.id, true), done: `Certifications assigned to ${personLabel(p)}` })} className={smallButton}>
                                    Assign certifications to join Atei Devops
                                  </button>
                                )}
                                <button type="button" disabled={change.isPending} onClick={() => toggleSuspended(p)} className={cn(smallButton, !p.suspended && "text-destructive")}>
                                  {p.suspended ? "Restore account" : "Suspend account"}
                                </button>
                              </div>
                            )}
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
      </div>
      {shown.length > limit && <button type="button" onClick={() => setLimit(limit + STEP)} className={cn(smallButton, "mt-4")}>Show more</button>}
      <ConfirmDialog ask={ask} close={() => setAsk(null)} />
    </section>
  );
}

function Details({ person }: { person: PersonStats }) {
  const quizzes = [...(person.quizzes ?? [])].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
  return (
    <div className="grid gap-6 md:grid-cols-2">
      <div>
        <h3 className="text-sm font-bold">Courses</h3>
        {person.courses.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">Hasn't started a course yet.</p>
        ) : (
          <ul className="mt-2 space-y-2 text-sm">
            {person.courses.map((c) => (
              <li key={c.id} className="flex items-center gap-3">
                <span className="min-w-0 flex-1 truncate">{c.title}</span>
                <span className="h-2 w-28 overflow-hidden rounded-full bg-muted" aria-hidden="true"><span className="block h-full rounded-full bg-success" style={{ width: `${c.pct}%` }} /></span>
                <span className="w-10 text-right font-semibold">{c.pct}%</span>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h3 className="text-sm font-bold">Latest quizzes</h3>
        {quizzes.length === 0 ? (
          <p className="mt-2 text-sm text-muted-foreground">No quizzes taken.</p>
        ) : (
          <ul className="mt-2 space-y-2 text-sm">
            {quizzes.map((a) => (
              <li key={a.id} className="flex justify-between gap-3"><span className="min-w-0 truncate">{a.sectionTitle}</span><span className="shrink-0 font-semibold">{a.score}/{a.total}</span></li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
