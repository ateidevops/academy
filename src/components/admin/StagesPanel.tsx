import { useState } from "react";
import { toast } from "sonner";
import { Badge, Empty, field, formatDay, LoadError, Loading, smallButton } from "@/components/admin/parts";
import { panel, primaryButton, secondaryButton } from "@/components/learn/styles";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAdminChange, usePeople, useStages } from "@/hooks/useAdminData";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { sendStageEmail, setStage } from "@/lib/admin";
import type { EntryApplication, EntryStage } from "@/lib/entry";
import { CLOSED_LABEL, nextStage, OFFER_LABELS, stageLabel, STAGES, type OfferType, type Stage } from "@/lib/stages";
import { cn } from "@/lib/utils";

const ORDER: Stage[] = [...STAGES.map((s) => s.id), "closed"];

/** Everyone whose certifications are approved, with the stage they reached. */
export default function StagesPanel({ applications }: { applications: EntryApplication[] }) {
  const { user } = useAuth();
  const { isSuperAdmin } = useRole();
  const { data, error, refetch } = useStages();
  const people = usePeople();
  const change = useAdminChange();
  const [moving, setMoving] = useState<{ name: string; stage: EntryStage } | null>(null);

  if (error) return <LoadError title="Couldn't load the joining stages" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading the joining stages…</Loading>;

  const emails = new Map(people.data?.map((p) => [p.id, p.email]));
  const names = new Map(applications.filter((a) => a.approved_at).map((a) => [a.user_id, a.applicant_name]));
  const shown = data.filter((s) => names.has(s.user_id)).sort((a, b) => ORDER.indexOf(a.stage) - ORDER.indexOf(b.stage) || a.changed_at.localeCompare(b.changed_at));

  return (
    <section>
      <h2 className="text-xl font-bold">Joining stages</h2>
      <p className="mt-1 text-sm text-muted-foreground">Everyone you approved. They see their stage on their Home page and get an email when it changes.{!isSuperAdmin && " Only a super admin can move someone."}</p>
      <div className="mt-5">
        {shown.length === 0 ? (
          <Empty>Nobody is approved yet.</Empty>
        ) : (
          <ul className={cn(panel, "divide-y divide-border")}>
            {shown.map((s) => {
              const name = names.get(s.user_id)!;
              const unsent = s.emailed_version !== s.version;
              return (
                <li key={s.user_id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 text-sm">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="text-base font-semibold">
                      {name} <Badge tone={s.stage === "closed" ? "plain" : "blue"}>{stageLabel(s.stage)}{s.offer_type && `: ${OFFER_LABELS[s.offer_type].toLowerCase()}`}</Badge> {unsent && <Badge tone="yellow">Email not sent</Badge>}
                    </p>
                    <p className="mt-0.5 break-words text-muted-foreground">{emails.get(s.user_id)}, since {formatDay(s.changed_at)}</p>
                    {s.note && <p className="mt-2 whitespace-pre-line break-words">{s.note}</p>}
                  </div>
                  {isSuperAdmin && s.user_id !== user?.id && (
                    <div className="flex flex-wrap gap-2">
                      {unsent && <button type="button" disabled={change.isPending} onClick={() => change.mutate({ run: () => sendStageEmail(s.user_id), done: `Email sent to ${name}` })} className={smallButton} aria-label={`Send the email to ${name}`}>Send email</button>}
                      <button type="button" disabled={change.isPending} onClick={() => setMoving({ name, stage: s })} className={smallButton} aria-label={`Change the stage of ${name}`}>Change stage</button>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        )}
      </div>
      <Dialog open={Boolean(moving)} onOpenChange={(open) => !open && setMoving(null)}>
        <DialogContent>{moving && <MoveForm {...moving} close={() => setMoving(null)} />}</DialogContent>
      </Dialog>
    </section>
  );
}

function MoveForm({ name, stage: from, close }: { name: string; stage: EntryStage; close: () => void }) {
  const change = useAdminChange();
  const [to, setTo] = useState<Stage>(nextStage(from.stage));
  const [offer, setOffer] = useState<OfferType | null>(from.offer_type);
  const [note, setNote] = useState(to === from.stage ? from.note ?? "" : "");
  const needsOffer = to === "offer" || to === "joined";

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        change.mutate(
          {
            run: async () => {
              await setStage(from.user_id, from.version, to, needsOffer ? offer : null, note);
              // The stage is saved by now, so a failed email is only a warning. The list offers to send it again.
              await sendStageEmail(from.user_id).catch((error: Error) => toast.warning(error.message));
            },
            done: `${name}: ${stageLabel(to)}`,
          },
          { onSuccess: close },
        );
      }}
    >
      <DialogHeader>
        <DialogTitle>Change the stage of {name}</DialogTitle>
        <DialogDescription>They get an email about it. Their replies go to your email address.</DialogDescription>
      </DialogHeader>
      <label htmlFor="stage-to" className="mt-5 block text-sm font-semibold">Stage</label>
      <select id="stage-to" value={to} onChange={(e) => setTo(e.target.value as Stage)} className={cn(field, "mt-1.5 h-11")}>
        {ORDER.map((id) => <option key={id} value={id}>{id === "closed" ? CLOSED_LABEL : stageLabel(id)}{id === from.stage && " (now)"}</option>)}
      </select>
      {needsOffer && (
        <fieldset className="mt-4">
          <legend className="text-sm font-semibold">They join as</legend>
          <div className="mt-2 flex flex-wrap gap-5 text-sm">
            {(Object.keys(OFFER_LABELS) as OfferType[]).map((type) => (
              <label key={type} className="flex items-center gap-2">
                <input type="radio" name="offer" required checked={offer === type} onChange={() => setOffer(type)} className="h-4 w-4 accent-[hsl(var(--primary))]" /> {OFFER_LABELS[type]}
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <label htmlFor="stage-note" className="mt-4 block text-sm font-semibold">Message to them (optional)</label>
      <textarea id="stage-note" rows={4} maxLength={1000} value={note} onChange={(e) => setNote(e.target.value)} placeholder="For example, the interview time and link, or what the test task is." className={cn(field, "mt-1.5")} />
      <div className="mt-6 flex justify-end gap-3">
        <button type="button" onClick={close} className={secondaryButton}>Cancel</button>
        <button type="submit" disabled={change.isPending} className={primaryButton}>{change.isPending ? "Saving…" : "Save and send email"}</button>
      </div>
    </form>
  );
}
