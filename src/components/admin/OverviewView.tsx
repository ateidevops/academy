import { useMemo } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { ActivityList } from "@/components/admin/ActivityView";
import BackupCard from "@/components/admin/BackupCard";
import TrialFunnel from "@/components/admin/TrialFunnel";
import { formatDay, LoadError, Loading, td, th } from "@/components/admin/parts";
import { panel, textLink } from "@/components/learn/styles";
import { useActivity, useApplications, useCertificates, usePeople, useProjects } from "@/hooks/useAdminData";
import { useRole } from "@/hooks/useRole";
import { personLabel } from "@/lib/admin";
import { fetchConversionStats } from "@/lib/analyticsTrack";
import { useModules } from "@/lib/moduleRegistry";
import { isActive, isQuiet, withStats } from "@/lib/peopleStats";
import { cn } from "@/lib/utils";

const MONTH = 30 * 864e5;
const RECENT = 5;

export default function OverviewView() {
  const { isSuperAdmin } = useRole();
  const { modules } = useModules();
  const { data, error, refetch } = usePeople();
  const certificates = useCertificates();
  const applications = useApplications();
  const projects = useProjects();
  const visits = useQuery({ queryKey: ["admin", "visits"], queryFn: fetchConversionStats });
  const activity = useActivity(RECENT, isSuperAdmin);

  const people = useMemo(() => withStats(data ?? [], modules), [data, modules]);
  const popular = useMemo(() => {
    const counts = modules.map((m) => {
      const marks = people.flatMap((p) => p.courses.filter((c) => c.id === m.id));
      return { id: m.id, title: m.title, started: marks.length, finished: marks.filter((c) => c.pct >= 100).length };
    });
    return counts.filter((c) => c.started > 0).sort((a, b) => b.started - a.started || b.finished - a.finished);
  }, [people, modules]);

  if (error) return <LoadError title="Couldn't load the academy's numbers" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading the academy's numbers…</Loading>;

  const valid = certificates.data?.filter((c) => !c.revoked_at);
  const quiet = people.filter((p) => isQuiet(p)).length;
  const waiting = applications.data?.filter((a) => a.status === "submitted").length ?? 0;
  const toReview = projects.data?.filter((r) => r.status === "waiting").length ?? 0;
  const unconfirmed = people.filter((p) => !p.confirmed).length;
  const newest = [...people].sort((a, b) => b.joined.localeCompare(a.joined)).slice(0, RECENT);
  const joinedThisMonth = people.filter((p) => Date.now() - Date.parse(p.joined) < MONTH).length;

  const tiles = [
    { label: "Accounts", value: people.length, note: `${joinedThisMonth} joined in the last 30 days` },
    { label: "Active this week", value: people.filter((p) => isActive(p)).length, note: "Studied or saved something in the last 7 days" },
    { label: "Certificates", value: valid?.length ?? "–", note: valid ? `${valid.filter((c) => Date.now() - Date.parse(c.issued_at) < MONTH).length} in the last 30 days` : certificates.error ? "Couldn't be loaded" : "Loading…" },
    { label: "Home page visits", value: visits.data?.views30d ?? "–", note: visits.data ? "In the last 30 days" : visits.error ? "Couldn't be loaded" : "Loading…" },
  ];

  return (
    <div className="space-y-10">
      <dl className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {tiles.map((t) => (
          <div key={t.label} className={cn(panel, "flex flex-col p-5")}>
            <dt className="text-sm font-semibold">{t.label}</dt>
            <dd className="mt-2 font-display text-4xl font-bold">{t.value}</dd>
            <dd className="mt-1 text-xs text-muted-foreground">{t.note}</dd>
          </div>
        ))}
      </dl>

      {(toReview > 0 || waiting > 0 || quiet > 0 || unconfirmed > 0) && (
        <section>
          <h2 className="text-xl font-bold">Worth a look</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {toReview > 0 && <li><Link to="/app/admin/projects" className={textLink}>{toReview} {toReview === 1 ? "project is" : "projects are"} waiting for a review</Link></li>}
            {waiting > 0 && <li><Link to="/app/admin/entry" className={textLink}>{waiting} {waiting === 1 ? "certification list is" : "certification lists are"} waiting for a review</Link></li>}
            {quiet > 0 && <li><Link to="/app/admin/learners?show=quiet" className={textLink}>{quiet} {quiet === 1 ? "learner hasn't" : "learners haven't"} studied for 2 weeks</Link></li>}
            {unconfirmed > 0 && <li><Link to="/app/admin/learners?show=unconfirmed" className={textLink}>{unconfirmed} {unconfirmed === 1 ? "account hasn't" : "accounts haven't"} confirmed their email address</Link></li>}
          </ul>
        </section>
      )}

      <TrialFunnel />

      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section>
          <h2 className="text-xl font-bold">Newest accounts</h2>
          <ul className={cn(panel, "mt-4 divide-y divide-border")}>
            {newest.map((p) => (
              <li key={p.id} className="flex items-baseline justify-between gap-4 px-5 py-3.5 text-sm">
                <span className="min-w-0 truncate font-semibold">{personLabel(p)}</span>
                <span className="shrink-0 text-xs text-muted-foreground">{formatDay(p.joined)}</span>
              </li>
            ))}
          </ul>
          <Link to="/app/admin/learners" className={cn(textLink, "mt-3 inline-block text-sm")}>See everyone</Link>
        </section>
        <section>
          <h2 className="text-xl font-bold">Most popular courses</h2>
          {popular.length === 0 ? (
            <p className="mt-4 text-sm text-muted-foreground">Nobody has started a course yet.</p>
          ) : (
            <div className={cn(panel, "mt-4 overflow-x-auto")}>
              <table className="w-full text-left text-sm">
                <thead className="border-b border-border text-xs text-muted-foreground">
                  <tr><th scope="col" className={th}>Course</th><th scope="col" className={th}>Started</th><th scope="col" className={th}>Finished</th></tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {popular.slice(0, RECENT).map((c) => <tr key={c.id}><td className={cn(td, "font-semibold")}>{c.title}</td><td className={td}>{c.started}</td><td className={td}>{c.finished}</td></tr>)}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {isSuperAdmin && <BackupCard />}

      {isSuperAdmin && activity.data && activity.data.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold">Latest changes</h2>
          <ActivityList rows={activity.data} />
          <Link to="/app/admin/activity" className={cn(textLink, "mt-3 inline-block text-sm")}>See the activity log</Link>
        </section>
      )}
    </div>
  );
}
