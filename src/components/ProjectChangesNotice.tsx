import { Link } from "react-router-dom";
import { MessageSquareText } from "lucide-react";
import { textLink } from "@/components/learn/styles";
import { useProjectReviews } from "@/hooks/useProjectReviews";
import { PROGRAM_WEEKS } from "@/lib/program";

/** Lists the projects that came back with feedback. Shows nothing when there are none. */
export default function ProjectChangesNotice() {
  const { data = [] } = useProjectReviews();
  const back = data.filter((r) => r.status === "changes");
  if (back.length === 0) return null;
  return (
    <section aria-labelledby="project-changes" className="flex gap-4 rounded-2xl border border-ink/20 bg-accent/40 p-5 text-sm">
      <MessageSquareText className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      <div className="min-w-0">
        <h2 id="project-changes" className="text-base font-bold">{back.length === 1 ? "A project needs changes" : `${back.length} projects need changes`}</h2>
        <p className="mt-1">Read the feedback, improve your work and send it again.</p>
        <ul className="mt-2 space-y-1">
          {back.map((r) => <li key={r.week}><Link to={`/program/week/${r.week}#project`} className={textLink}>Week {r.week}: {PROGRAM_WEEKS.find((w) => w.week === r.week)?.project.title}</Link></li>)}
        </ul>
      </div>
    </section>
  );
}
