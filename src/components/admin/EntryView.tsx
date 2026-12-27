import { useState } from "react";
import { toast } from "sonner";
import AssignedLearners from "@/components/admin/AssignedLearners";
import StagesPanel from "@/components/admin/StagesPanel";
import { ChevronDown, ExternalLink } from "lucide-react";
import { Badge, ConfirmDialog, Empty, field, formatDay, LoadError, Loading, SearchBox, smallButton, type Confirmation } from "@/components/admin/parts";
import { panel, primaryButton, secondaryButton, textLink } from "@/components/learn/styles";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAdminChange, useApplications, usePeople } from "@/hooks/useAdminData";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { reviewEntry, sendStageEmail } from "@/lib/admin";
import { CATEGORIES, CORE, entryProgress, findCertification, formatDate, renewal } from "@/lib/certifications";
import type { EntryApplication, EntryStatus } from "@/lib/entry";
import { isWebLink } from "@/lib/programProgress";
import { cn } from "@/lib/utils";

const LABELS: Record<EntryStatus, { label: string; tone: "blue" | "yellow" | "plain" }> = {
  submitted: { label: "To review", tone: "yellow" },
  pending: { label: "Pending", tone: "plain" },
  approved: { label: "Approved", tone: "blue" },
};
const ORDER: EntryStatus[] = ["submitted", "pending", "approved"];

export default function EntryView() {
  const { user } = useAuth();
  const { isSuperAdmin } = useRole();
  const { data, error, refetch } = useApplications();
  const people = usePeople();
  const change = useAdminChange();
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<string | null>(null);
  const [ask, setAsk] = useState<Confirmation | null>(null);
  const [holding, setHolding] = useState<EntryApplication | null>(null);

  if (error) return <LoadError title="Couldn't load the certification lists" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading certification lists…</Loading>;

  const emails = new Map(people.data?.map((p) => [p.id, p.email]));
  const q = query.trim().toLowerCase();
  const shown = data
    .filter((a) => `${a.applicant_name} ${emails.get(a.user_id) ?? ""}`.toLowerCase().includes(q))
    .sort((a, b) => ORDER.indexOf(a.status) - ORDER.indexOf(b.status) || a.submitted_at.localeCompare(b.submitted_at));
  const waiting = data.filter((a) => a.status === "submitted").length;

  const approve = (a: EntryApplication) =>
    setAsk({
      title: `Approve ${a.applicant_name}?`,
      body: a.approved_at ? "They keep the Atei Devops Ready badge and their stage. Approve only after you've opened the proof links and seen their name on each certificate." : "They get the Atei Devops Ready badge and an email. Approve only after you've opened the proof links and seen their name on each certificate.",
      action: "Approve",
      run: () =>
        change.mutate({
          run: async () => {
            await reviewEntry(a.user_id, a.version, true);
            // This sends nothing if they already had the email about their current stage.
            await sendStageEmail(a.user_id).catch((error: Error) => toast.warning(error.message));
          },
          done: `${a.applicant_name} is Atei Devops Ready`,
        }),
    });

  return (
    <div className="space-y-10">
      <AssignedLearners applications={data} />
      <section>
        <div className="flex flex-wrap items-center gap-3">
          <div className="mr-auto">
            <h2 className="text-xl font-bold">{waiting === 0 ? "No lists to review" : `${waiting} ${waiting === 1 ? "list" : "lists"} to review`}</h2>
            <p className="mt-1 text-sm text-muted-foreground">Learners can send their list only when it meets every entry rule.{!isSuperAdmin && " Only a super admin can approve one."}</p>
          </div>
          <SearchBox value={query} onChange={setQuery} label="Search by name or email" />
        </div>
        <div className="mt-5">
          {shown.length === 0 ? (
            <Empty>{data.length === 0 ? "Nobody has sent in their certifications yet." : "Nobody matches."}</Empty>
          ) : (
            <ul className={cn(panel, "divide-y divide-border")}>
              {shown.map((a) => {
                const isOpen = open === a.user_id;
                const old = a.items.filter((i) => renewal(i.earned_on) === "old").length;
                return (
                  <li key={a.user_id}>
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 px-5 py-4 text-sm">
                      <div className="min-w-0 flex-1 basis-64">
                        <p className="text-base font-semibold">{a.applicant_name} <Badge tone={LABELS[a.status].tone}>{LABELS[a.status].label}</Badge> {a.status === "submitted" && a.approved_at && <Badge tone="blue">Approved before</Badge>} {old > 0 && <Badge tone="red">{old} to renew</Badge>}</p>
                        <p className="mt-0.5 break-words text-muted-foreground">{emails.get(a.user_id)}</p>
                      </div>
                      <p>{a.items.length} certificates, sent {formatDay(a.submitted_at)}</p>
                      <button type="button" aria-expanded={isOpen} onClick={() => setOpen(isOpen ? null : a.user_id)} className={smallButton} aria-label={`Certificates of ${a.applicant_name}`}>
                        Certificates <ChevronDown className={cn("h-4 w-4 transition-transform", isOpen && "rotate-180")} aria-hidden="true" />
                      </button>
                    </div>
                    {isOpen && (
                      <div className="border-t border-border bg-secondary/50 px-5 py-5 text-sm">
                        <Details application={a} />
                        {isSuperAdmin && a.user_id !== user?.id && (
                          <div className="mt-5 flex flex-wrap gap-3">
                            {a.status !== "approved" && <button type="button" disabled={change.isPending} onClick={() => approve(a)} className={primaryButton}>Approve</button>}
                            <button type="button" disabled={change.isPending} onClick={() => setHolding(a)} className={secondaryButton}>{a.status === "pending" ? "Change the note" : "Mark as pending"}</button>
                          </div>
                        )}
                        {isSuperAdmin && a.user_id === user?.id && <p className="mt-5 font-semibold">This is your own list. Another super admin has to review it.</p>}
                      </div>
                    )}
                  </li>
                );
              })}
            </ul>
          )}
        </div>
        <ConfirmDialog ask={ask} close={() => setAsk(null)} />
        <Dialog open={Boolean(holding)} onOpenChange={(o) => !o && setHolding(null)}>
          <DialogContent>
            {holding && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const note = String(new FormData(e.currentTarget).get("note")).trim();
                  if (note) change.mutate({ run: () => reviewEntry(holding.user_id, holding.version, false, note), done: "Marked as pending" }, { onSuccess: () => setHolding(null) });
                }}
              >
                <DialogHeader>
                  <DialogTitle>Mark {holding.applicant_name} as pending</DialogTitle>
                  <DialogDescription>They'll see your note on their list and can send it again.{holding.approved_at && " They lose the Atei Devops Ready badge until you approve them again."}</DialogDescription>
                </DialogHeader>
                <label htmlFor="entry-note" className="mt-5 block text-sm font-semibold">What needs fixing?</label>
                <textarea id="entry-note" name="note" rows={4} required maxLength={1000} defaultValue={holding.note ?? ""} placeholder="For example, the GA4 link doesn't show your name." className={cn(field, "mt-1.5")} />
                <div className="mt-6 flex justify-end gap-3">
                  <button type="button" onClick={() => setHolding(null)} className={secondaryButton}>Cancel</button>
                  <button type="submit" disabled={change.isPending} className={primaryButton}>Mark as pending</button>
                </div>
              </form>
            )}
          </DialogContent>
        </Dialog>
      </section>
      <StagesPanel applications={data} />
    </div>
  );
}

function Details({ application: a }: { application: EntryApplication }) {
  const { covered, missingCore } = entryProgress(a.items);
  const uses = new Map<string, number>();
  for (const i of a.items) uses.set(i.proof_url, (uses.get(i.proof_url) ?? 0) + 1);
  return (
    <>
      <p>
        {CORE.length - missingCore.length} of {CORE.length} core, {covered.size} of {CATEGORIES.length} categories.{" "}
        {isWebLink(a.linkedin_url) && <a href={a.linkedin_url} target="_blank" rel="noreferrer" className={textLink}>LinkedIn profile</a>}
      </p>
      {a.note && <blockquote className="mt-3 whitespace-pre-line break-words rounded-xl bg-card p-4">{a.note}</blockquote>}
      <ul className="mt-4 divide-y divide-border rounded-xl border border-border bg-card">
        {a.items.map((i) => {
          const c = findCertification(i.certification_id);
          return (
            <li key={i.certification_id} className="flex flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3">
              <p className="min-w-0 flex-1 basis-64 font-semibold">{c?.name ?? i.certification_id} {c?.core && <Badge tone="yellow">Core</Badge>} {renewal(i.earned_on) === "old" && <Badge tone="red">Over 24 months old</Badge>} {uses.get(i.proof_url)! > 1 && <Badge tone="red">Same link used twice</Badge>}</p>
              <p className="text-muted-foreground">{c?.categories.join(" and ")}, {formatDate(i.earned_on)}</p>
              {isWebLink(i.proof_url) && <a href={i.proof_url} target="_blank" rel="noreferrer" className={cn(textLink, "inline-flex items-center gap-1")} aria-label={`Open the proof for ${c?.name}`}>Open proof <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>}
            </li>
          );
        })}
      </ul>
    </>
  );
}
