import { Link } from "react-router-dom";
import ClaimCertificate from "@/components/ClaimCertificate";
import { primaryButton, secondaryButton } from "@/components/learn/styles";
import { useLearnerName } from "@/hooks/useLearnerName";
import { useMyCertificates } from "@/hooks/useMyCertificates";
import type { QuizAttempt } from "@/lib/careerData";
import { catalogEntry } from "@/lib/certificateCatalog";
import { formatIssued } from "@/lib/certificates";
import { COURSE_STATE_KEY, type CourseProgress } from "@/lib/courseProgress";
import type { CourseSection } from "@/lib/specializationCourses";

/** Shown when every step is done: the best quiz score, and the certificate to collect or open. */
export default function CourseResult({ course, attempt, progress, onReview }: {
  course: CourseSection;
  attempt?: QuizAttempt;
  progress: Record<string, CourseProgress>;
  onReview: () => void;
}) {
  const { firstName } = useLearnerName();
  const { data: certificates } = useMyCertificates();
  const issued = certificates?.find((c) => c.catalog_id === course.id && !c.revoked_at);

  return (
    <div className="mx-auto max-w-2xl py-4">
      <div className="flex flex-col items-center gap-8 sm:flex-row sm:gap-12">
        <Burst />
        <div>
          <h2 className="text-2xl font-semibold">{firstName ? `Congratulations, ${firstName}.` : "Congratulations!"}</h2>
          <p className="mt-3 text-sm leading-6">
            {attempt ? `You passed the ${course.title} quiz on ${formatIssued(attempt.at)}.` : `You finished ${course.title}.`}
          </p>
          {attempt && <p className="mt-2 text-sm">Your best score is {attempt.score}/{attempt.total}.</p>}
          <div className="mt-5 flex flex-wrap gap-3">
            {issued && <Link to={`/certificate/${issued.code}`} className={primaryButton}>Show certificate</Link>}
            {course.quiz.length > 0 && <button type="button" onClick={onReview} className={secondaryButton}>Review or retake the quiz</button>}
          </div>
        </div>
      </div>
      {!issued && catalogEntry(course.id) && (
        <div className="mt-10"><ClaimCertificate catalogId={course.id} title={course.title} stateKey={COURSE_STATE_KEY} state={progress} /></div>
      )}
    </div>
  );
}

const RAYS = Array.from({ length: 16 }, (_, i) => i);

function Burst() {
  return (
    <svg viewBox="-70 -70 140 140" aria-hidden="true" className="w-32 shrink-0" strokeWidth={3} strokeLinecap="round">
      {RAYS.map((i) => (
        <g key={i} transform={`rotate(${i * 22.5})`}>
          <path d={i % 2 ? "M0-34V-46" : "M0-26V-44"} stroke="hsl(var(--primary))" />
          <path d={i % 2 ? "M0-46V-58" : "M0-44V-66"} stroke={`hsl(var(--${i % 4 ? "pop-pink" : "pop-mint"}))`} />
        </g>
      ))}
      <path d="M0-17C3-5 5-3 17 0 5 3 3 5 0 17-3 5-5 3-17 0-5-3-3-5 0-17z" fill="hsl(var(--primary))" />
    </svg>
  );
}
