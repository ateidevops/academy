import { useState } from "react";
import { Loader2, ShieldAlert } from "lucide-react";
import { cn } from "@/lib/utils";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import AdminStudentsView from "@/components/AdminStudentsView";
import AdminCertificatesView from "@/components/AdminCertificatesView";
import AdminView from "@/components/AdminView";

const SECTIONS = [
  { id: "students", label: "Students" },
  { id: "certificates", label: "Certificates" },
  { id: "courses", label: "Course editor" },
] as const;

/** Admin-only area: student progress tracking and the course editor. */
export default function AdminPanel() {
  const { isAdmin, loading } = useIsAdmin();
  const [section, setSection] = useState<(typeof SECTIONS)[number]["id"]>("students");

  if (loading) {
    return (
      <p className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your access…
      </p>
    );
  }

  if (!isAdmin) {
    return (
      <div className="rounded-3xl bg-card p-8 pop">
        <ShieldAlert className="h-8 w-8 text-primary" aria-hidden="true" />
        <h1 className="mt-4 font-display text-2xl font-extrabold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">This area is for academy staff. Ask an administrator to give your account the admin role.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Admin</h1>
        <p className="mt-2 text-sm text-muted-foreground">Follow every student's course progress and manage the course library.</p>
        <div className="mt-5 inline-flex rounded-full bg-card p-1 pop-sm" role="tablist" aria-label="Admin sections">
          {SECTIONS.map((s) => (
            <button
              key={s.id}
              type="button"
              role="tab"
              aria-selected={section === s.id}
              onClick={() => setSection(s.id)}
              className={cn("rounded-full px-5 py-2 text-sm font-semibold", section === s.id ? "bg-ink text-background" : "text-muted-foreground hover:text-foreground")}
            >
              {s.label}
            </button>
          ))}
        </div>
      </header>
      {section === "students" ? <AdminStudentsView /> : section === "certificates" ? <AdminCertificatesView /> : <AdminView />}
    </div>
  );
}
