import { useState } from "react";
import { Badge, ConfirmDialog, Empty, field, formatDay, LoadError, Loading, smallButton, type Confirmation } from "@/components/admin/parts";
import { panel, primaryButton } from "@/components/learn/styles";
import { useAdminChange, useInvitations, usePeople } from "@/hooks/useAdminData";
import { useRole } from "@/hooks/useRole";
import { personLabel, setInvited, type Person } from "@/lib/admin";
import type { EntryApplication } from "@/lib/entry";
import { cn } from "@/lib/utils";

const STATUS: Record<EntryApplication["status"], string> = { submitted: "Sent for review", pending: "Pending", approved: "Approved" };

/** The learners who can see the certifications because they want to join Atei Devops. */
export default function AssignedLearners({ applications }: { applications: EntryApplication[] }) {
  const { isSuperAdmin } = useRole();
  const people = usePeople();
  const invitations = useInvitations();
  const change = useAdminChange();
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState("");
  const [ask, setAsk] = useState<Confirmation | null>(null);

  const error = people.error ?? invitations.error;
  if (error) return <LoadError title="Couldn't load the assigned learners" error={error} retry={() => { people.refetch(); invitations.refetch(); }} />;
  if (!people.data || !invitations.data) return <Loading>Loading assigned learners…</Loading>;

  const byId = new Map(people.data.map((p) => [p.id, p]));
  const assigned = invitations.data.flatMap((i) => (byId.has(i.user_id) ? [{ person: byId.get(i.user_id)!, since: i.invited_at }] : []));
  const status = new Map(applications.map((a) => [a.user_id, a.status]));
  const learners = people.data.filter((p) => p.role === "student" && !p.suspended && !assigned.some((a) => a.person.id === p.id));

  const remove = (p: Person) =>
    setAsk({
      title: `Take the certifications back from ${personLabel(p)}?`,
      body: "They can no longer open the certifications or send a list. What they saved is kept, and comes back if you assign them again.",
      action: "Take back",
      run: () => change.mutate({ run: () => setInvited(p.id, false), done: "Certifications taken back" }),
    });

  return (
    <section className={cn("grid items-start gap-8", isSuperAdmin && "lg:grid-cols-[1fr_360px]")}>
      <div className="min-w-0">
        <h2 className="text-xl font-bold">Assigned learners</h2>
        <p className="mt-1 text-sm text-muted-foreground">Only these learners and the admin team can see the certifications.{!isSuperAdmin && " A super admin can assign them."}</p>
        <div className="mt-5">
          {assigned.length === 0 ? (
            <Empty>Nobody yet.</Empty>
          ) : (
            <ul className={cn(panel, "divide-y divide-border")}>
              {assigned.map(({ person: p, since }) => (
                <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-4 text-sm">
                  <div className="min-w-0 flex-1 basis-52">
                    <p className="truncate text-base font-semibold">{personLabel(p)}</p>
                    <p className="truncate text-muted-foreground">{p.name && `${p.email}, `}assigned {formatDay(since)}</p>
                  </div>
                  <Badge>{status.has(p.id) ? STATUS[status.get(p.id)!] : "List not sent yet"}</Badge>
                  {isSuperAdmin && <button type="button" disabled={change.isPending} onClick={() => remove(p)} className={cn(smallButton, "text-destructive")} aria-label={`Take the certifications back from ${personLabel(p)}`}>Take back</button>}
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
      {isSuperAdmin && (
        <form
          className={cn(panel, "p-5")}
          onSubmit={(e) => {
            e.preventDefault();
            const typed = email.trim().toLowerCase();
            const person = people.data.find((p) => p.email.toLowerCase() === typed);
            const issue = !person
              ? "No account uses this email address. Ask them to join the academy first."
              : person.role !== "student"
                ? "They're on the admin team, so they can already see the certifications."
                : person.suspended
                  ? "This account is suspended. Restore it first."
                  : assigned.some((a) => a.person.id === person.id) ? "The certifications are already assigned to them." : "";
            setProblem(issue);
            if (!issue) change.mutate({ run: () => setInvited(person!.id, true), done: `Certifications assigned to ${personLabel(person!)}` }, { onSuccess: () => setEmail("") });
          }}
        >
          <h2 className="text-lg font-bold">Assign to a learner</h2>
          <p className="mt-1 text-sm text-muted-foreground">For someone in the academy who wants to join Atei Devops.</p>
          <label htmlFor="assign-email" className="mt-4 block text-sm font-semibold">Email address they signed up with</label>
          <input id="assign-email" type="email" list="assign-learners" autoComplete="off" required value={email} onChange={(e) => { setEmail(e.target.value); setProblem(""); }} aria-describedby={problem ? "assign-problem" : undefined} className={cn(field, "mt-1.5 h-11")} />
          <datalist id="assign-learners">{learners.map((p) => <option key={p.id} value={p.email}>{p.name}</option>)}</datalist>
          {problem && <p id="assign-problem" role="alert" className="mt-3 text-sm font-medium text-destructive">{problem}</p>}
          <button type="submit" disabled={change.isPending} className={cn(primaryButton, "mt-5 w-full")}>Assign</button>
        </form>
      )}
      <ConfirmDialog ask={ask} close={() => setAsk(null)} />
    </section>
  );
}
