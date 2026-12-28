import { useState } from "react";
import { ChevronDown, ExternalLink } from "lucide-react";
import { toast } from "sonner";
import { Badge, Empty, field, formatDay, LoadError, Loading, SearchBox, smallButton } from "@/components/admin/parts";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import { useAdminChange, usePeople, useProjects } from "@/hooks/useAdminData";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { personLabel, reviewProject, sendReviewEmail } from "@/lib/admin";
import { PROGRAM_WEEKS } from "@/lib/program";
import { isWebLink } from "@/lib/programProgress";
import { approvedCount, type ProjectReview, type ReviewStatus } from "@/lib/projectReviews";
import { cn } from "@/lib/utils";

const STEP = 50;
const LABELS: Record<ReviewStatus, { label: string; tone: "blue" | "yellow" | "plain" }> = {
  waiting: { label: "To review", tone: "yellow" },
  changes: { label: "Changes asked for", tone: "plain" },
  approved: { label: "Approved", tone: "blue" },
};
const key = (r: ProjectReview) => `${r.user_id} ${r.week}`;

/** The projects of the 12-week program that learners sent in, and the feedback on each. */
export default function ProjectsView() {
  const { isSuperAdmin } = useRole();
  const { data, error, refetch } = useProjects();
  const people = usePeople();
  const change = useAdminChange();
  const [query, setQuery] = useState("");
  const [show, setShow] = useState<ReviewStatus | "all">("waiting");
  const [open, setOpen] = useState<string | null>(null);
  const [limit, setLimit] = useState(STEP);

  if (error) return <LoadError title="Couldn't load the projects" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading projects…</Loading>;

  const learners = new Map(people.data?.map((p) => [p.id, p]));
  const nameOf = (r: ProjectReview) => {
    const person = learners.get(r.user_id);
    return person ? personLabel(person) : "Learner";
  };
  const q = query.trim().toLowerCase();
  const shown = data
    .filter((r) => (show === "all" || r.status === show) && `${nameOf(r)} ${learners.get(r.user_id)?.email ?? ""}`.toLowerCase().includes(q))
    // Work to review comes oldest first, everything else newest first.
    .sort((a, b) => (show === "waiting" ? a.submitted_at.localeCompare(b.submitted_at) || a.week - b.week : b.submitted_at.localeCompare(a.submitted_at) || b.week - a.week));
  const waiting = data.filter((r) => r.status === "waiting").length;

  return (
    <section>
      <div className="flex flex-wrap items-center gap-3">
        <div className="mr-auto">
          <h2 className="text-xl font-bold" aria-live="polite">{waiting === 0 ? "No projects to review" : `${waiting} ${waiting === 1 ? "project" : "projects"} to review`}</h2>
          <p className="mt-1 text-sm text-muted-foreground">A learner gets the 12-week certificate only when all {PROGRAM_WEEKS.length} projects are approved.{!isSuperAdmin && " Only a super admin can review one."}</p>
        </div>
        <SearchBox value={query} onChange={setQuery} label="Search by name or email" />
        <select aria-label="Show" value={show} onChange={(e) => setShow(e.target.value as ReviewStatus | "all")} className="h-10 rounded-full border border-input bg-card px-4 text-sm font-medium">
          {(Object.keys(LABELS) as ReviewStatus[]).map((s) => <option key={s} value={s}>{LABELS[s].label}</option>)}
          <option value="all">All projects</option>
        </select>
      </div>
      <div className="mt-5">
        {shown.length === 0 ? (
          <Empty>{data.length === 0 ? "Nobody has sent in a project yet." : q ? "Nobody matches." : show === "waiting" ? "You're up to date. New projects appear here when learners send them." : "No projects here."}</Empty>
        ) : (
          <ul className={cn(panel, "divide-y divide-border")}>
            {shown.slice(0, limit).map((r) => {
              const id = key(r);
              const isOpen = open === id;
              const name = nameOf(r);
              const unsent = r.status !== "waiting" && r.emailed_version !== r.version;
              return (
                <li key={id}>
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm">
                    <div className="min-w-0 flex-1 basis-64">
                      <p className="text-base font-semibold">
                        {name} <Badge tone={LABELS[r.status].tone}>{LABELS[r.status].label}</Badge> {r.status === "waiting" && r.feedback && <Badge>Sent again</Badge>} {unsent && <Badge tone="yellow">Email not sent</Badge>}
                      </p>
                      <p className="mt-0.5 break-words">Week {r.week}: {PROGRAM_WEEKS.find((w) => w.week === r.week)?.project.title}</p>
                      <p className="mt-0.5 break-words text-muted-foreground">{learners.get(r.user_id)?.email}</p>
                    </div>
                    <p className="text-muted-foreground">Sent {formatDay(r.submitted_at)}</p>
                    {unsent && isSuperAdmin && <button type="button" disabled={change.isPending} onClick={() => change.mutate({ run: () => sendReviewEmail(r.user_id, r.week), done: `Email sent to ${name}` })} className={smallButton} aria-label={`Send the email to ${name} about week ${r.week}`}>Send email</button>}
                    <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : id)} className={smallButton} aria-label={`Week ${r.week} project of ${name}`}>
                      {r.status === "waiting" && isSuperAdmin ? "Review" : "Details"} <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                    </button>
                  </div>
                  {/* A new version starts with a fresh form. */}
                  {isOpen && <Details key={r.version} review={r} name={name} approved={approvedCount(data.filter((x) => x.user_id === r.user_id))} close={() => setOpen(null)} />}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      {shown.length > limit && <button type="button" onClick={() => setLimit(limit + STEP)} className={cn(smallButton, "mt-4")}>Show more</button>}
    </section>
  );
}

function Details({ review: r, name, approved, close }: { review: ProjectReview; name: string; approved: number; close: () => void }) {
  const { user } = useAuth();
  const { isSuperAdmin } = useRole();
  const change = useAdminChange();
  const [feedback, setFeedback] = useState(r.status === "waiting" ? "" : r.feedback ?? "");
  const week = PROGRAM_WEEKS.find((w) => w.week === r.week);
  const own = r.user_id === user?.id;
  const inputId = `feedback-${r.user_id}-${r.week}`;

  const decide = (approve: boolean) =>
    change.mutate(
      {
        run: async () => {
          await reviewProject(r.user_id, r.week, r.version, approve, feedback);
          // The review is saved by now, so a failed email is only a warning. The list offers to send it again.
          await sendReviewEmail(r.user_id, r.week).catch((error: Error) => toast.warning(error.message));
        },
        done: approve ? `Week ${r.week} approved for ${name}` : `Feedback sent to ${name}`,
      },
      { onSuccess: close },
    );

  return (
    <div className="border-t border-border bg-secondary/50 px-5 py-5 text-sm">
      {isWebLink(r.link) && (
        <a href={r.link} target="_blank" rel="noreferrer" className={secondaryButton}>
          Open the work <ExternalLink className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
      <p className="mt-2 break-all text-xs text-muted-foreground">{r.link}</p>
      {r.notes && <><h3 className="mt-5 font-bold">What {name} would improve next time</h3><p className="mt-1 whitespace-pre-line break-words leading-6">{r.notes}</p></>}
      {week && (
        <>
          <h3 className="mt-5 font-bold">What a good submission has</h3>
          <ul className="mt-1 list-disc space-y-1 pl-5 leading-6">{week.project.checklist.map((c) => <li key={c}>{c}</li>)}</ul>
          <details className="mt-3">
            <summary className={cn(textLink, "cursor-pointer")}>Read the full brief</summary>
            <ol className="mt-2 list-decimal space-y-1 pl-5 leading-6">{week.project.steps.map((s) => <li key={s}>{s}</li>)}</ol>
          </details>
        </>
      )}
      {r.feedback && (r.status === "waiting" || !isSuperAdmin || own) && (
        <><h3 className="mt-5 font-bold">{r.status === "waiting" ? "Feedback on the earlier version" : "Feedback"}</h3><p className="mt-1 whitespace-pre-line break-words leading-6">{r.feedback}</p></>
      )}
      <p className="mt-5 text-muted-foreground">{approved} of {PROGRAM_WEEKS.length} projects approved for this learner.</p>
      {isSuperAdmin && own && <p className="mt-3 font-semibold">This is your own project. Another super admin has to review it.</p>}
      {isSuperAdmin && !own && (
        <form
          className="mt-5"
          onSubmit={(e) => {
            e.preventDefault();
            decide(false);
          }}
        >
          <label htmlFor={inputId} className="block font-semibold">Feedback to {name}</label>
          <p id={`${inputId}-help`} className="text-xs text-muted-foreground">They see it on the project page and get it by email. You can leave it empty when you approve.</p>
          <textarea id={inputId} aria-describedby={`${inputId}-help`} rows={4} required maxLength={2000} value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="For example, the customer map is clear. Add a cost for each channel." className={cn(field, "mt-1.5")} />
          <div className="mt-3 flex flex-wrap gap-3">
            <button type="button" disabled={change.isPending} onClick={() => decide(true)} className={primaryButton}>{r.status === "approved" ? "Save feedback" : "Approve"}</button>
            <button type="submit" disabled={change.isPending} className={secondaryButton}>Ask for changes</button>
          </div>
        </form>
      )}
    </div>
  );
}
