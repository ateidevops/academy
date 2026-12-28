import type { ReviewStatus } from "@/lib/projectReviews";
import { cn } from "@/lib/utils";

const STATUS: Record<ReviewStatus, { label: string; tone: string }> = {
  waiting: { label: "Waiting for review", tone: "bg-secondary text-foreground" },
  changes: { label: "Changes needed", tone: "bg-pop-yellow text-ink" },
  approved: { label: "Project approved", tone: "bg-pop-mint text-ink" },
};

export default function ReviewStatusBadge({ status }: { status: ReviewStatus }) {
  return <span className={cn("inline-block whitespace-nowrap rounded-full px-2.5 py-0.5 text-xs font-bold", STATUS[status].tone)}>{STATUS[status].label}</span>;
}
