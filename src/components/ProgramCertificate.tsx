import { Link } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import ClaimCertificate from "@/components/ClaimCertificate";
import ReviewStatusBadge from "@/components/ReviewStatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { useMyCertificates } from "@/hooks/useMyCertificates";
import { useProjectReviews } from "@/hooks/useProjectReviews";
import { PROGRAM_CERTIFICATE_ID } from "@/lib/certificateCatalog";
import { PROGRAM_WEEKS } from "@/lib/program";
import { PROGRAM_STATE_KEY, type ProgramProgress } from "@/lib/programProgress";
import { allApproved, approvedCount } from "@/lib/projectReviews";

/** Shown when the learner finished all 12 weeks: the projects still to be approved, then the certificate. */
export default function ProgramCertificate({ progress }: { progress: ProgramProgress }) {
  const { user } = useAuth();
  const { data: certificates } = useMyCertificates();
  const { data: reviews, error, refetch } = useProjectReviews();
  const issued = certificates?.some((c) => c.catalog_id === PROGRAM_CERTIFICATE_ID);

  if (!user || issued || (reviews && allApproved(reviews))) {
    return <ClaimCertificate catalogId={PROGRAM_CERTIFICATE_ID} title="the 12-week program" stateKey={PROGRAM_STATE_KEY} state={progress} />;
  }
  if (error) {
    return (
      <div role="alert" className="rounded-3xl bg-card p-6 text-sm pop-sm sm:p-8">
        <p className="font-semibold">{error.message}</p>
        <button type="button" onClick={() => refetch()} className="mt-3 font-semibold text-primary underline">Try again</button>
      </div>
    );
  }
  if (!reviews) {
    return <p className="flex items-center gap-2 text-sm"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Checking your project reviews…</p>;
  }

  const left = PROGRAM_WEEKS.map((week) => ({ week, review: reviews.find((r) => r.week === week.week) })).filter(({ review }) => review?.status !== "approved");
  const yours = left.some(({ review }) => review?.status !== "waiting");
  return (
    <div className="rounded-3xl bg-pop-yellow p-6 text-ink pop sm:p-8">
      <h2 className="font-display text-2xl font-extrabold">You finished all {PROGRAM_WEEKS.length} weeks</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6">
        {approvedCount(reviews)} of {PROGRAM_WEEKS.length} projects are approved. You can collect your certificate when they all are. {yours ? "Start with the ones that need something from you." : "There's nothing for you to do until then."}
      </p>
      <ul className="mt-5 divide-y divide-border rounded-2xl bg-card text-sm pop-sm">
        {left.map(({ week, review }) => (
          <li key={week.week}>
            <Link to={`/program/week/${week.week}#project`} className="flex flex-wrap items-center gap-x-4 gap-y-1 px-5 py-3 hover:underline">
              <span className="min-w-0 flex-1 basis-56 font-semibold">Week {week.week}: {week.project.title}</span>
              {review ? <ReviewStatusBadge status={review.status} /> : <span className="text-xs font-bold">Not sent for review</span>}
              <ArrowRight className="h-4 w-4 text-primary" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
