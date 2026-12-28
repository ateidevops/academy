import { useId, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink } from "lucide-react";
import { Badge, ConfirmDialog, field, smallButton, type Confirmation } from "@/components/admin/parts";
import { panel, primaryButton, textLink } from "@/components/learn/styles";
import { useCloudState } from "@/hooks/useCloudState";
import { useEntryChange } from "@/hooks/useEntry";
import { useLearnerName } from "@/hooks/useLearnerName";
import { DEFAULT_PROFILE, type ProfileDetails } from "@/lib/careerData";
import { entryProgress, findCertification, formatDate, renewal, REQUIRED, type Certification, type HeldCertification } from "@/lib/certifications";
import { removeHeld, sameList, submitApplication, type EntryApplication } from "@/lib/entry";
import { isWebLink } from "@/lib/programProgress";
import { cn } from "@/lib/utils";

interface Props {
  held: HeldCertification[];
  application: EntryApplication | null;
  onEdit: (c: Certification) => void;
}

/** The learner's certificates, and the form that sends them in. */
export default function MyList({ held, application, onEdit }: Props) {
  const change = useEntryChange();
  const [ask, setAsk] = useState<Confirmation | null>(null);
  const rows = held.map((h) => ({ h, c: findCertification(h.certification_id)! })).filter((r) => r.c).sort((a, b) => Number(Boolean(b.c.core)) - Number(Boolean(a.c.core)) || a.c.categories[0].localeCompare(b.c.categories[0]));

  return (
    <div className="space-y-8">
      <Status held={held} application={application} />
      <section>
        <h2 className="text-xl font-bold">My certificates</h2>
        {rows.length === 0 ? (
          <p className="mt-3 text-sm">Your list is empty. Find a certification you hold under <Link to="/certifications" className={textLink}>All certifications</Link> and choose "I have this".</p>
        ) : (
          <ul className={cn(panel, "mt-3 divide-y divide-border")}>
            {rows.map(({ h, c }) => {
              const due = renewal(h.earned_on);
              return (
                <li key={c.id} className="flex flex-wrap items-center gap-x-6 gap-y-3 px-5 py-4 text-sm">
                  <div className="min-w-0 flex-1 basis-64">
                    <p className="font-semibold">{c.name} {c.core && <Badge tone="yellow">Core</Badge>} {due && <Badge tone={due === "old" ? "red" : "plain"}>{due === "old" ? "Renew" : "Renew soon"}</Badge>}</p>
                    <p className="mt-0.5 text-muted-foreground">{c.categories.join(" and ")}, earned {formatDate(h.earned_on)}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <a href={h.proof_url} target="_blank" rel="noreferrer" className={smallButton} aria-label={`Open the proof for ${c.name}`}>Proof <ExternalLink className="h-4 w-4" aria-hidden="true" /></a>
                    <button type="button" onClick={() => onEdit(c)} className={smallButton} aria-label={`Edit ${c.name}`}>Edit</button>
                    <button
                      type="button"
                      disabled={change.isPending}
                      onClick={() => setAsk({ title: `Remove ${c.name}?`, body: "Its date and proof link are deleted from your list. You can add it again later.", action: "Remove", run: () => change.mutate({ run: () => removeHeld(c.id), done: "Removed from your list" }) })}
                      className={cn(smallButton, "text-destructive")}
                      aria-label={`Remove ${c.name}`}
                    >
                      Remove
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </section>
      <Submit held={held} application={application} />
      <ConfirmDialog ask={ask} close={() => setAsk(null)} />
    </div>
  );
}

function Status({ held, application }: { held: HeldCertification[]; application: EntryApplication | null }) {
  if (!application) return null;
  const changed = !sameList(held, application.items);
  const text = {
    submitted: { title: "Waiting for a review", body: `You sent ${application.items.length} certificates on ${formatDate(application.submitted_at)}. The Atei Devops team will check the links.` },
    approved: { title: "Approved", body: `The Atei Devops team approved your certificates on ${formatDate(application.approved_at ?? application.submitted_at)}.` },
    pending: { title: "Pending: something needs fixing", body: "Fix what the note says, then send your list again." },
  }[application.status];
  return (
    <section role="status" className={cn(panel, "p-5 text-sm", application.status === "pending" && "border-destructive")}>
      <h2 className="text-lg font-bold">{text.title}</h2>
      <p className="mt-1">{text.body}</p>
      {application.note && <blockquote className="mt-3 whitespace-pre-line break-words rounded-xl bg-muted p-4">{application.note}</blockquote>}
      {changed && application.status !== "pending" && <p className="mt-3 font-semibold">You've changed your list since you sent it. Send it again so the team sees the changes.</p>}
    </section>
  );
}

function Submit({ held, application }: { held: HeldCertification[]; application: EntryApplication | null }) {
  const id = useId();
  const { fullName } = useLearnerName();
  const [profile] = useCloudState<ProfileDetails>("cmo-profile", DEFAULT_PROFILE);
  const change = useEntryChange();
  const [typedName, setName] = useState<string>();
  const [typedLinkedin, setLinkedin] = useState<string>();
  const [listed, setListed] = useState(false);
  const [problem, setProblem] = useState("");
  const { count, ready, missingCore, missingCategories } = entryProgress(held);
  const name = typedName ?? application?.applicant_name ?? fullName;
  const linkedin = typedLinkedin ?? application?.linkedin_url ?? profile.linkedin ?? "";

  if (application && application.status !== "pending" && sameList(held, application.items)) return null;
  if (!ready) {
    return (
      <section className={cn(panel, "p-5 text-sm")}>
        <h2 className="text-lg font-bold">Before you can send your list</h2>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          {count < REQUIRED && <li>Add {REQUIRED - count} more {REQUIRED - count === 1 ? "certification" : "certifications"}.</li>}
          {missingCore.length > 0 && <li>Earn the core {missingCore.length === 1 ? "certification" : "certifications"} you're missing: {missingCore.map((c) => c.name).join("; ")}.</li>}
          {missingCategories.length > 0 && <li>Cover {missingCategories.length === 1 ? "this category" : "these categories"}: {missingCategories.map((c) => `${c.id} ${c.name}`).join("; ")}.</li>}
        </ul>
      </section>
    );
  }
  return (
    <form
      className={cn(panel, "p-5 text-sm")}
      onSubmit={(e) => {
        e.preventDefault();
        const isLinkedin = isWebLink(linkedin) && /(^|\.)linkedin\.com$/.test(new URL(linkedin.trim()).hostname);
        const issue = isLinkedin ? "" : "Enter the full address of your LinkedIn profile, starting with https://";
        setProblem(issue);
        if (!issue) change.mutate({ run: () => submitApplication(name, linkedin), done: "Your list is with the Atei Devops team" });
      }}
    >
      <h2 className="text-lg font-bold">{application ? "Send your updated list" : "You meet every entry rule. Send your list"}</h2>
      <p className="mt-1">The Atei Devops team will see your name, email address, LinkedIn profile, certificates and proof links.</p>
      <div className="mt-4 grid gap-4 font-semibold sm:grid-cols-2">
        <div>
          <label htmlFor={`${id}-name`}>Your name, as on the certificates</label>
          <input id={`${id}-name`} required minLength={2} maxLength={80} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} className={cn(field, "mt-1.5 h-11 font-normal")} />
        </div>
        <div>
          <label htmlFor={`${id}-linkedin`}>LinkedIn profile</label>
          <input id={`${id}-linkedin`} required maxLength={300} placeholder="https://www.linkedin.com/in/your-name" value={linkedin} onChange={(e) => setLinkedin(e.target.value)} aria-invalid={Boolean(problem)} aria-describedby={problem ? `${id}-problem` : undefined} className={cn(field, "mt-1.5 h-11 font-normal")} />
          {problem && <p id={`${id}-problem`} role="alert" className="mt-1.5 font-normal text-destructive">{problem}</p>}
        </div>
      </div>
      <label className="mt-4 flex items-start gap-3">
        <input type="checkbox" required checked={listed} onChange={(e) => setListed(e.target.checked)} className="mt-0.5 h-4 w-4 accent-[hsl(var(--primary))]" />
        <span>All of these are listed under "Licenses & certifications" on my LinkedIn profile, with their verification links.</span>
      </label>
      <button type="submit" disabled={change.isPending} className={cn(primaryButton, "mt-5")}>{change.isPending ? "Sending…" : "Send for review"}</button>
    </form>
  );
}
