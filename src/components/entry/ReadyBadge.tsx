import { BadgeCheck } from "lucide-react";
import { formatDate } from "@/lib/certifications";

/** Shown once a super admin has approved the learner's certifications. */
export default function ReadyBadge({ approvedAt }: { approvedAt: string }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-pop-mint px-3.5 py-1.5 text-sm font-bold text-ink">
      <BadgeCheck className="h-5 w-5" aria-hidden="true" /> Atei Devops Ready
      <span className="font-medium">since {formatDate(approvedAt)}</span>
    </span>
  );
}
