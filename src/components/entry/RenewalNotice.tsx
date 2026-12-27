import { Link } from "react-router-dom";
import { CalendarClock } from "lucide-react";
import { textLink } from "@/components/learn/styles";
import { findCertification, formatDate, renewal, renewBy, VALID_MONTHS, type HeldCertification } from "@/lib/certifications";

/** Lists certificates that passed 24 months, or will within 60 days. Shows nothing when there are none. */
export default function RenewalNotice({ held, link = false }: { held: HeldCertification[]; link?: boolean }) {
  const due = held.filter((h) => renewal(h.earned_on)).sort((a, b) => a.earned_on.localeCompare(b.earned_on));
  if (due.length === 0) return null;
  return (
    <section aria-label="Certificates to renew" className="flex gap-4 rounded-2xl border border-ink/20 bg-accent/40 p-5 text-sm">
      <CalendarClock className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <h2 className="text-base font-bold">{due.length === 1 ? "A certificate needs renewing" : `${due.length} certificates need renewing`}</h2>
        <p className="mt-1">Renew each one after {VALID_MONTHS} months where the provider offers it, then update its date and link.</p>
        <ul className="mt-2 space-y-1">
          {due.map((h) => (
            <li key={h.certification_id}>
              <strong>{findCertification(h.certification_id)?.name}</strong> {renewal(h.earned_on) === "old" ? "passed" : "reaches"} {VALID_MONTHS} months on {formatDate(renewBy(h.earned_on))}
            </li>
          ))}
        </ul>
        {link && <Link to="/certifications/mine" className={`mt-3 inline-block ${textLink}`}>Update my list</Link>}
      </div>
    </section>
  );
}
