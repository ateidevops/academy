import { useEffect, useRef } from "react";
import { NavLink, Navigate, useParams } from "react-router-dom";
import { ShieldAlert } from "lucide-react";
import ActivityView from "@/components/admin/ActivityView";
import CertificatesView from "@/components/admin/CertificatesView";
import CoursesView from "@/components/admin/CoursesView";
import EntryView from "@/components/admin/EntryView";
import LearnersView from "@/components/admin/LearnersView";
import OverviewView from "@/components/admin/OverviewView";
import { Badge, Loading } from "@/components/admin/parts";
import PointsView from "@/components/admin/PointsView";
import ProjectsView from "@/components/admin/ProjectsView";
import TeamView from "@/components/admin/TeamView";
import { pageTitle } from "@/components/learn/styles";
import { useRole } from "@/hooks/useRole";
import { cn } from "@/lib/utils";

const SECTIONS = [
  { slug: "", label: "Overview", view: OverviewView },
  { slug: "learners", label: "Learners", view: LearnersView },
  { slug: "points", label: "Points", view: PointsView },
  { slug: "projects", label: "Projects", view: ProjectsView },
  { slug: "certificates", label: "Certificates", view: CertificatesView },
  { slug: "entry", label: "Joining Atei Devops", view: EntryView },
  { slug: "courses", label: "Courses", view: CoursesView, superOnly: true },
  { slug: "team", label: "Team", view: TeamView, superOnly: true },
  { slug: "activity", label: "Activity log", view: ActivityView, superOnly: true },
];

/** Where the academy is run from. Admins can look; super admins can also change things. */
export default function Admin() {
  const { section = "" } = useParams<{ section?: string }>();
  const { isAdmin, isSuperAdmin, loading } = useRole();
  const sections = SECTIONS.filter((s) => isSuperAdmin || !s.superOnly);
  const current = sections.find((s) => s.slug === section);

  useEffect(() => {
    document.title = `${current?.slug ? `${current.label} | Admin` : "Admin"} | Atei Devops Academy`;
  }, [current]);

  // On phones the tabs scroll sideways, so bring the current one into view.
  const tabs = useRef<HTMLElement>(null);
  useEffect(() => {
    const active = tabs.current?.querySelector<HTMLElement>("[aria-current]");
    if (active) tabs.current!.scrollLeft = active.offsetLeft - (tabs.current!.clientWidth - active.offsetWidth) / 2;
  }, [current]);

  if (loading) return <div className="px-6 py-10"><Loading>Checking your access…</Loading></div>;
  if (!isAdmin) {
    return (
      <div className="mx-auto max-w-lg px-6 py-20 text-center">
        <ShieldAlert className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
        <h1 className="mt-4 text-2xl font-bold">Admins only</h1>
        <p className="mt-2 text-sm text-muted-foreground">This area is for the academy team. A super admin can add your account to it.</p>
      </div>
    );
  }
  if (!current) return <Navigate to="/app/admin" replace />;

  return (
    <div className="mx-auto max-w-[1320px] px-4 pb-16 pt-8 sm:px-6 sm:pt-10">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className={pageTitle}>Admin</h1>
        <Badge tone="blue">{isSuperAdmin ? "Super admin" : "Admin"}</Badge>
      </div>
      <nav ref={tabs} aria-label="Admin sections" className="relative mt-6 flex overflow-x-auto border-b border-border [scrollbar-width:none]">
        {sections.map((s) => (
          <NavLink
            key={s.slug}
            to={s.slug ? `/app/admin/${s.slug}` : "/app/admin"}
            end
            className={({ isActive }) => cn("-mb-px whitespace-nowrap border-b-4 px-4 pb-3 pt-2 text-sm font-medium outline-offset-[-3px]", isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {s.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-8"><current.view /></div>
    </div>
  );
}
