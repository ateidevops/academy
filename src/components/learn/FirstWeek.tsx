import { Link } from "react-router-dom";
import { ArrowRight, Check } from "lucide-react";
import { panel } from "@/components/learn/styles";
import { useAuth } from "@/hooks/useAuth";
import type { CourseProgress } from "@/lib/courseProgress";
import { firstSteps, inFirstWeek } from "@/lib/firstWeek";
import type { CourseSection } from "@/lib/specializationCourses";
import { cn } from "@/lib/utils";

/** Leads a new learner to their first certificate. It goes away once they have one. */
export default function FirstWeek({ course, progress }: { course: CourseSection; progress?: CourseProgress }) {
  const { user } = useAuth();
  const steps = firstSteps(course, progress);
  const current = steps.findIndex((s) => !s.done);
  const done = steps.filter((s) => s.done).length;

  return (
    <section className={cn(panel, "mt-4 p-5 shadow-none sm:p-6")}>
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        <h2 className="text-xl font-bold">{inFirstWeek(user?.created_at) ? "Your first week" : "Your first certificate"}</h2>
        <p className="text-sm text-muted-foreground">{done} of {steps.length} done</p>
      </div>
      <ol className="mt-4 grid gap-x-8 md:grid-cols-2">
        {steps.map((s, i) => {
          const locked = s.id === "certificate" && i !== current;
          const row = (
            <>
              <span className={cn("flex h-7 w-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold", s.done ? "border-success bg-success text-white" : i === current ? "border-primary bg-primary text-primary-foreground" : "border-muted-foreground/50")}>
                {s.done ? <Check className="h-4 w-4" strokeWidth={3} aria-label="Done" /> : i + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-semibold leading-snug">{s.label}</span>
                <span className="mt-0.5 block text-xs text-muted-foreground">{s.detail}</span>
              </span>
              {i === current && <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />}
            </>
          );
          const look = "flex min-h-14 items-center gap-3 rounded-lg px-2 py-2 text-sm";
          return (
            <li key={s.id} aria-current={i === current ? "step" : undefined}>
              {locked ? <div className={look}>{row}</div> : <Link to={s.href} className={cn(look, "hover:bg-secondary", i === current && "bg-secondary")}>{row}</Link>}
            </li>
          );
        })}
      </ol>
    </section>
  );
}
