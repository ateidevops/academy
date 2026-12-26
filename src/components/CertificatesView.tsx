import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import ProgramCard from "@/components/ProgramCard";
import CertificateCanvas from "@/components/CertificateCanvas";
import { courseCompletion, type CourseProgress } from "@/components/KnowledgeCenterView";
import { useCloudState } from "@/hooks/useCloudState";
import { useMyCertificates } from "@/hooks/useMyCertificates";
import { catalogEntry } from "@/lib/certificateCatalog";
import { formatIssued } from "@/lib/certificates";
import { useModules } from "@/lib/moduleRegistry";

/** The learner's certificates: earned, waiting to be collected, and how close the rest are. */
export default function CertificatesView() {
  const { modules } = useModules();
  const [progress] = useCloudState<Record<string, CourseProgress>>("cmo-kc-progress", {});
  const { data: certificates = [], isLoading, error, refetch } = useMyCertificates();

  const valid = certificates.filter((c) => !c.revoked_at);
  const open = modules
    .filter((m) => catalogEntry(m.id) && !certificates.some((c) => c.catalog_id === m.id))
    .map((m) => ({ module: m, pct: courseCompletion(m, progress[m.id]) }));
  const ready = open.filter((c) => c.pct >= 100);
  const close = open.filter((c) => c.pct > 0 && c.pct < 100).sort((a, b) => b.pct - a.pct).slice(0, 5);

  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">Certificates</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Finish a course's lesson, flashcards and case studies, and score 80% in its quiz to earn its certificate. The 12-week program has its own.
        </p>
      </header>

      <ProgramCard />

      {ready.length > 0 && !error && (
        <section>
          <h2 className="font-display text-xl font-bold">Ready to collect</h2>
          <ul className="mt-4 space-y-3">
            {ready.map(({ module: m }) => (
              <li key={m.id} className="flex flex-wrap items-center justify-between gap-3 rounded-3xl bg-pop-yellow p-5 text-ink pop-sm">
                <span className="font-display text-lg font-bold">{m.title}</span>
                <Link to={`/course/${m.id}#certificate`} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground pop-sm pop-press">
                  Get certificate <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section>
        <h2 className="font-display text-xl font-bold">Earned</h2>
        {isLoading ? (
          <p className="mt-4 flex items-center gap-2 text-sm text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading your certificates…
          </p>
        ) : error ? (
          <div className="mt-4 rounded-3xl border-2 border-destructive bg-destructive/10 p-6">
            <p className="text-sm font-medium">Your certificates couldn't be loaded. Your course progress is safe.</p>
            <button type="button" onClick={() => refetch()} className="mt-4 rounded-full bg-card px-5 py-2 text-sm font-semibold pop-sm">Try again</button>
          </div>
        ) : valid.length === 0 ? (
          <p className="mt-4 rounded-3xl border-2 border-dashed border-ink bg-card p-8 text-center text-sm text-muted-foreground">
            No certificates yet. The first course you finish will put one here.
          </p>
        ) : (
          <ul className="mt-4 grid gap-5 sm:grid-cols-2">
            {valid.map((c) => (
              <li key={c.id}>
                <Link to={`/certificate/${c.code}`} className="block overflow-hidden rounded-3xl bg-card pop pop-press">
                  <CertificateCanvas cert={c} className="border-b-2 border-ink" />
                  <span className="block p-4">
                    <span className="block font-display text-lg font-bold leading-snug">{c.title}</span>
                    <span className="mt-1 block text-xs text-muted-foreground">Issued {formatIssued(c.issued_at)}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {close.length > 0 && (
        <section>
          <h2 className="font-display text-xl font-bold">In progress</h2>
          <ul className="mt-4 divide-y-2 divide-border overflow-hidden rounded-3xl bg-card pop-sm">
            {close.map(({ module: m, pct }) => (
              <li key={m.id}>
                <Link to={`/course/${m.id}`} className="flex items-center justify-between gap-4 px-5 py-3 text-sm hover:bg-secondary">
                  <span className="min-w-0 truncate font-medium">{m.title}</span>
                  <span className="shrink-0 font-bold">{pct}%</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
