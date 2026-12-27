import { useState } from "react";
import { Badge, ConfirmDialog, field, LoadError, Loading, smallButton, type Confirmation } from "@/components/admin/parts";
import { panel, primaryButton } from "@/components/learn/styles";
import { useAdminChange, usePeople } from "@/hooks/useAdminData";
import { useAuth } from "@/hooks/useAuth";
import { personLabel, ROLE_LABELS, setRole, type Person, type Role } from "@/lib/admin";
import { cn } from "@/lib/utils";

export default function TeamView() {
  const { user } = useAuth();
  const { data, error, refetch } = usePeople();
  const change = useAdminChange();
  const [email, setEmail] = useState("");
  const [role, setNewRole] = useState<Role>("admin");
  const [problem, setProblem] = useState("");
  const [ask, setAsk] = useState<Confirmation | null>(null);

  if (error) return <LoadError title="Couldn't load the team" error={error} retry={refetch} />;
  if (!data) return <Loading>Loading the team…</Loading>;

  const team = data.filter((p) => p.role !== "student").sort((a, b) => b.role.localeCompare(a.role) || personLabel(a).localeCompare(personLabel(b)));

  const give = (p: Person, next: Role) =>
    setAsk({
      title: next === "student" ? `Remove ${personLabel(p)} from the team?` : `Make ${personLabel(p)} ${next === "admin" ? "an admin" : "a super admin"}?`,
      body:
        (next === "student"
          ? "They keep their account and their own courses, but can no longer open the admin area."
          : next === "admin"
            ? `${p.email} will see every learner's name, email address and progress, and all certificates.`
            : `${p.email} will have the same control as you: courses, certificates, accounts and the team, including your own role.`) + (p.id === user?.id ? " This is your own account." : ""),
      action: next === "student" ? "Remove" : "Confirm",
      run: () => change.mutate({ run: () => setRole(p.id, next), done: next === "student" ? "Removed from the team" : `Now ${next === "admin" ? "an admin" : "a super admin"}` }, { onSuccess: () => setEmail("") }),
    });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_360px]">
      <section>
        <h2 className="text-xl font-bold">Team</h2>
        <ul className={cn(panel, "mt-5 divide-y divide-border")}>
          {team.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center gap-3 px-5 py-4">
              <div className="min-w-0 flex-1 basis-52">
                <p className="truncate font-semibold">{personLabel(p)}{p.id === user?.id && " (you)"}</p>
                {p.name && <p className="truncate text-xs text-muted-foreground">{p.email}</p>}
              </div>
              <Badge tone={p.role === "super_admin" ? "blue" : "plain"}>{ROLE_LABELS[p.role]}</Badge>
              <button type="button" disabled={change.isPending} onClick={() => give(p, p.role === "admin" ? "super_admin" : "admin")} className={smallButton} aria-label={`Make ${personLabel(p)} ${p.role === "admin" ? "a super admin" : "an admin"}`}>
                {p.role === "admin" ? "Make super admin" : "Make admin"}
              </button>
              <button type="button" disabled={change.isPending} onClick={() => give(p, "student")} className={cn(smallButton, "text-destructive")} aria-label={`Remove ${personLabel(p)} from the team`}>Remove</button>
            </li>
          ))}
        </ul>
        <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
          <div><dt className="font-bold">Admin</dt><dd className="mt-1 text-muted-foreground">Sees learners, their progress, certificates and visitor numbers. Can't change anything.</dd></div>
          <div><dt className="font-bold">Super admin</dt><dd className="mt-1 text-muted-foreground">Also edits courses, withdraws certificates, suspends accounts and chooses the team.</dd></div>
        </dl>
      </section>

      <form
        className={cn(panel, "p-5")}
        onSubmit={(e) => {
          e.preventDefault();
          const person = data.find((p) => p.email.toLowerCase() === email.trim().toLowerCase());
          const issue = !person ? "No account uses this email address. Ask them to sign up first." : person.role === role ? `They're already ${role === "admin" ? "an admin" : "a super admin"}.` : "";
          setProblem(issue);
          if (!issue) give(person!, role);
        }}
      >
        <h2 className="text-lg font-bold">Add someone</h2>
        <label htmlFor="team-email" className="mt-4 block text-sm font-semibold">Email address they signed up with</label>
        <input id="team-email" type="email" required value={email} onChange={(e) => { setEmail(e.target.value); setProblem(""); }} aria-describedby={problem ? "team-problem" : undefined} className={cn(field, "mt-1.5 h-11")} />
        <label htmlFor="team-role" className="mt-4 block text-sm font-semibold">Role</label>
        <select id="team-role" value={role} onChange={(e) => setNewRole(e.target.value as Role)} className={cn(field, "mt-1.5 h-11")}>
          <option value="admin">Admin</option>
          <option value="super_admin">Super admin</option>
        </select>
        {problem && <p id="team-problem" role="alert" className="mt-3 text-sm font-medium text-destructive">{problem}</p>}
        <button type="submit" disabled={change.isPending} className={cn(primaryButton, "mt-5 w-full")}>Add to the team</button>
      </form>
      <ConfirmDialog ask={ask} close={() => setAsk(null)} />
    </div>
  );
}
