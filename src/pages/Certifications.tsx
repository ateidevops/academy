import { useState } from "react";
import { Link, Navigate, NavLink, useParams } from "react-router-dom";
import { LoadError, Loading } from "@/components/admin/parts";
import Catalogue from "@/components/entry/Catalogue";
import CertificationDialog from "@/components/entry/CertificationDialog";
import MyList from "@/components/entry/MyList";
import Pathway from "@/components/entry/Pathway";
import ProgressPanel from "@/components/entry/ProgressPanel";
import ReadyBadge from "@/components/entry/ReadyBadge";
import RenewalNotice from "@/components/entry/RenewalNotice";
import PageFrame from "@/components/learn/PageFrame";
import { panel, primaryButton } from "@/components/learn/styles";
import { useAuth } from "@/hooks/useAuth";
import { useEntry } from "@/hooks/useEntry";
import { CATEGORIES, CERTIFICATIONS, CORE, REQUIRED, type Certification } from "@/lib/certifications";
import { cn } from "@/lib/utils";

const VIEWS = [
  { slug: "", label: "All certifications" },
  { slug: "pathway", label: "10-week pathway" },
  { slug: "mine", label: "My list" },
];

/** The outside certifications needed to join Atei Devops. Anyone can read them; signed-in learners also track their own. */
export default function Certifications() {
  const { view = "" } = useParams<{ view?: string }>();
  const { user } = useAuth();
  const { held, application } = useEntry();
  const [adding, setAdding] = useState<Certification | null>(null);
  const views = VIEWS.filter((v) => user || v.slug !== "mine");

  if (!views.some((v) => v.slug === view)) return <Navigate to={view === "mine" ? "/auth" : "/certifications"} replace />;

  const list = held.data ?? [];
  const heldIds = list.map((h) => h.certification_id);
  const error = held.error ?? application.error;
  const retry = () => {
    held.refetch();
    application.refetch();
  };
  // Adding on top of a list that isn't loaded could replace a saved date and link.
  const onAdd = held.data ? setAdding : undefined;

  return (
    <PageFrame
      title="Certifications"
      intro={`${CERTIFICATIONS.length} free certifications from Google, HubSpot, Semrush and others, in ${CATEGORIES.length} categories.`}
      action={application.data?.approved_at ? <ReadyBadge approvedAt={application.data.approved_at} /> : undefined}
    >
      <div className="mt-6 space-y-4">
        <p className={cn(panel, "p-5 text-sm leading-6")}>
          <strong>To join Atei Devops</strong> you need at least {REQUIRED} of them, including the {CORE.length} core ones and at least one from every category. Certificates older than 24 months have to be renewed where the provider offers it.
        </p>
        {!user && (
          <div className={cn(panel, "flex flex-wrap items-center justify-between gap-4 p-5 text-sm")}>
            <p>Create a free account to keep track of yours and send them in for approval.</p>
            <Link to="/auth" className={primaryButton}>Create an account</Link>
          </div>
        )}
        {user && error && <LoadError title="Couldn't load your certificates" error={error} retry={retry} />}
        {user && !error && !held.data && <Loading>Loading your certificates…</Loading>}
        {held.data && <><ProgressPanel held={list} /><RenewalNotice held={list} /></>}
      </div>

      <nav aria-label="Certifications" className="mt-8 flex overflow-x-auto border-b border-border [scrollbar-width:none]">
        {views.map((v) => (
          <NavLink key={v.slug} to={v.slug ? `/certifications/${v.slug}` : "/certifications"} end className={({ isActive }) => cn("-mb-px whitespace-nowrap border-b-4 px-4 pb-3 pt-2 text-sm font-medium outline-offset-[-3px]", isActive ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}>
            {v.label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-6">
        {view === "" && <Catalogue heldIds={new Set(heldIds)} onAdd={onAdd} />}
        {view === "pathway" && <Pathway heldIds={heldIds} onAdd={onAdd} />}
        {view === "mine" && held.data && application.data !== undefined && <MyList held={list} application={application.data} onEdit={setAdding} />}
      </div>
      <CertificationDialog certification={adding} held={list.find((h) => h.certification_id === adding?.id)} close={() => setAdding(null)} />
    </PageFrame>
  );
}
