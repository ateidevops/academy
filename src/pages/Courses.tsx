import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BookOpen } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/hooks/useAuth";
import { COURSE_TOPICS, coursePath, courseTopic } from "@/lib/courseOutlines";
import { joinLink } from "@/lib/joinLink";
import { courseMinutes, formatMinutes } from "@/lib/learningItems";
import { lessonVideo } from "@/lib/lessonVideos";
import { useModules } from "@/lib/moduleRegistry";

/** Every course, for visitors. Each one opens its public outline. */
export default function Courses() {
  const { user } = useAuth();
  const { modules } = useModules();

  useEffect(() => window.scrollTo({ top: 0, behavior: "instant" }), []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b-2 border-ink bg-board">
          <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20">
            <h1 className="max-w-3xl font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">Marketing courses you can finish in an evening.</h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-foreground/75">
              There are {modules.length} short courses, each with a lesson, flashcards, real case studies, a quiz and a certificate. Look through any outline, then join free to study.
            </p>
            <Link to={user ? "/app/courses" : joinLink()} className="mt-8 inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press">
              {user ? "Go to my courses" : "Join the academy free"} <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        </section>

        <div className="mx-auto max-w-7xl space-y-16 px-4 py-14 sm:px-6 sm:py-20">
          {COURSE_TOPICS.map((topic) => {
            const courses = modules.filter((m) => courseTopic(m.id) === topic);
            if (courses.length === 0) return null;
            return (
              <section key={topic}>
                <h2 className="font-display text-3xl font-extrabold sm:text-4xl">{topic}</h2>
                <ul className="mt-7 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {courses.map((course) => {
                    const video = lessonVideo(course.id);
                    return (
                      <li key={course.id}>
                        <Link to={coursePath(course.id)} className="group flex h-full flex-col overflow-hidden rounded-3xl bg-card pop pop-press">
                          <div className="border-b-2 border-ink bg-secondary">
                            {video ? (
                              <img src={video.poster} alt="" width={960} height={540} loading="lazy" className="aspect-video w-full object-cover" />
                            ) : (
                              <span className="flex aspect-video items-center justify-center"><BookOpen className="h-12 w-12 text-primary" aria-hidden="true" /></span>
                            )}
                          </div>
                          <div className="flex flex-1 flex-col p-6">
                            <h3 className="font-display text-xl font-bold leading-snug">{course.title}</h3>
                            <p className="mt-2 text-sm leading-6 text-muted-foreground">{course.description}</p>
                            <p className="mt-auto pt-5 text-sm font-semibold text-primary">{formatMinutes(courseMinutes(course))}</p>
                          </div>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </section>
            );
          })}
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
