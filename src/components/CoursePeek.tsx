import { Link } from "react-router-dom";
import { ArrowRight, BookOpen, Lock } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { coursePath } from "@/lib/courseOutlines";
import { joinLink } from "@/lib/joinLink";
import { lessonVideo } from "@/lib/lessonVideos";
import { useModules } from "@/lib/moduleRegistry";

/** The courses visitors get a glimpse of. If a super admin hides one, another takes its place. */
const PEEK_IDS = ["digital-marketing", "strategy-growth", "advanced"];

/** A glimpse of three courses on the landing page. The full list is for members, in the learner area. */
export default function CoursePeek() {
  const { user } = useAuth();
  const { modules } = useModules();
  const chosen = PEEK_IDS.map((id) => modules.find((m) => m.id === id)).filter((m) => m !== undefined);
  const peek = [...chosen, ...modules.filter((m) => !PEEK_IDS.includes(m.id))].slice(0, PEEK_IDS.length);

  return (
    <section id="courses" className="scroll-mt-24">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="max-w-2xl">
          <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">A sneak peek inside.</h2>
          <p className="mt-4 text-base leading-7 text-muted-foreground">
            Here are {peek.length} of our {modules.length} courses. To study, join the academy with a free account. Then every lesson, video and quiz opens for you.
            {!user && <> Not ready yet? <Link to="/start" className="font-semibold text-primary underline underline-offset-4">Try one lesson first</Link>, or <Link to="/courses" className="font-semibold text-primary underline underline-offset-4">look through all {modules.length} courses</Link>.</>}
          </p>
        </div>

        <ul className="mt-10 grid gap-6 md:grid-cols-3">
          {peek.map((course) => {
            const video = lessonVideo(course.id);
            return (
              <li key={course.id}>
                <Link to={user ? `/course/${course.id}` : coursePath(course.id)} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card pop pop-press">
                  <div className="relative border-b-2 border-ink bg-secondary">
                    {video ? (
                      <img src={video.poster} alt="" width={960} height={540} loading="lazy" className="aspect-video w-full object-cover" />
                    ) : (
                      <span className="flex aspect-video items-center justify-center"><BookOpen className="h-12 w-12 text-primary" aria-hidden="true" /></span>
                    )}
                    {!user && (
                      <span className="absolute -bottom-4 right-5 inline-flex items-center gap-1.5 rounded-full bg-pop-yellow px-3 py-1.5 text-xs font-bold text-ink pop-sm">
                        <Lock className="h-3.5 w-3.5" aria-hidden="true" /> Members only
                      </span>
                    )}
                  </div>
                  <div className="flex flex-1 flex-col p-6 pt-7">
                    <h3 className="font-display text-xl font-bold leading-snug">{course.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{course.description}</p>
                    <span className="mt-auto inline-flex items-center gap-1.5 pt-5 text-sm font-semibold text-primary">
                      {user ? "Open course" : "See the outline"} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
                    </span>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>

        <div className="mt-12 flex flex-col items-start gap-6 rounded-3xl bg-pop-yellow p-6 text-ink pop sm:flex-row sm:items-center sm:justify-between sm:p-8">
          <p className="font-display text-2xl font-extrabold leading-tight">
            {user ? `All ${modules.length} courses are open to you.` : `${modules.length - peek.length} more courses open when you join.`}
          </p>
          <Link to={user ? "/app/courses" : joinLink()} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-background pop-press">
            {user ? "See all courses" : "Join the academy free"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </section>
  );
}
