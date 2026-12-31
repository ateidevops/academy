import { useEffect } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowRight, Check, Lock } from "lucide-react";
import SiteFooter from "@/components/SiteFooter";
import SiteHeader from "@/components/SiteHeader";
import { useAuth } from "@/hooks/useAuth";
import { caseHeadline, COURSE_COPY, coursePath, courseTopic, lessonHeadings } from "@/lib/courseOutlines";
import { joinLink } from "@/lib/joinLink";
import { courseMinutes, formatMinutes } from "@/lib/learningItems";
import { lessonVideo } from "@/lib/lessonVideos";
import { useModules } from "@/lib/moduleRegistry";
import { passScore } from "@/lib/passMark";
import type { CourseSection } from "@/lib/specializationCourses";

/** What a course covers, for visitors and search engines. It shows headings and questions; the lessons are for members. */
export default function CourseOutline() {
  const { courseId } = useParams<{ courseId: string }>();
  const { modules, isLoading } = useModules();
  const course = modules.find((m) => m.id === courseId);

  useEffect(() => window.scrollTo({ top: 0, behavior: "instant" }), [courseId]);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />
      <main className="flex-1">
        {course ? <Outline course={course} others={modules.filter((m) => m.id !== course.id)} /> : !isLoading && <Missing />}
      </main>
      <SiteFooter />
    </div>
  );
}

/** A super admin can hide a course after its page was built, so ask search engines to drop the page. */
function Missing() {
  useEffect(() => {
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex";
    document.head.append(robots);
    return () => robots.remove();
  }, []);
  return (
    <div className="mx-auto max-w-xl px-4 py-28 text-center">
      <h1 className="font-display text-4xl font-extrabold">We don't have that course.</h1>
      <Link to="/courses" className="mt-8 inline-flex rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press">See all courses</Link>
    </div>
  );
}

function Outline({ course, others }: { course: CourseSection; others: CourseSection[] }) {
  const { user } = useAuth();
  const video = lessonVideo(course.id);
  const headings = lessonHeadings(course);
  const topic = courseTopic(course.id);
  const related = [...others.filter((m) => courseTopic(m.id) === topic), ...others.filter((m) => courseTopic(m.id) !== topic)].slice(0, 3);
  const study = user ? `/course/${course.id}` : joinLink(`/course/${course.id}`);
  const cta = user ? "Open the course" : "Join free to study";

  useEffect(() => {
    // Courses added by a super admin have no title of their own in publicPages.
    if (!COURSE_COPY[course.id]) document.title = `${course.title} | Atei Devops Academy`;
  }, [course]);

  return (
    <>
      <section className="border-b-2 border-ink bg-board">
        <div className="mx-auto grid max-w-7xl gap-12 px-4 py-12 sm:px-6 sm:py-16 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <Link to="/courses" className="text-sm font-semibold text-primary underline underline-offset-4">All courses</Link>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">{course.title}</h1>
            <p className="mt-5 max-w-[56ch] text-base leading-7 text-foreground/75 sm:text-lg sm:leading-8">{COURSE_COPY[course.id]?.intro ?? course.description}</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to={study} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press">
                {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              {!user && <Link to="/start" className="inline-flex items-center justify-center rounded-full bg-card px-6 py-3.5 text-sm font-semibold pop pop-press">Try a free lesson first</Link>}
            </div>
            <p className="mt-7 text-sm text-muted-foreground">
              Takes about {formatMinutes(courseMinutes(course))}. Online, at your own pace.
            </p>
          </div>
          {video && (
            <figure className="overflow-hidden rounded-3xl bg-card pop-lg">
              <img src={video.poster} alt="" width={960} height={540} className="aspect-video w-full border-b-2 border-ink object-cover" />
              <figcaption className="flex items-center gap-2 px-5 py-4 text-sm font-semibold">
                {!user && <Lock className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />} First video: {video.title}
              </figcaption>
            </figure>
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl space-y-20 px-4 py-16 sm:px-6 sm:py-20">
        {headings.length > 0 && (
          <section className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">What the lesson covers</h2>
            <ul className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
              {headings.map((h) => (
                <li key={h} className="flex gap-3 text-base leading-7">
                  <Check className="mt-1.5 h-4 w-4 shrink-0 text-primary" strokeWidth={3} aria-hidden="true" /> {h}
                </li>
              ))}
            </ul>
          </section>
        )}

        {course.caseStudies.length > 0 && (
          <section>
            <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Case studies you'll read</h2>
            <ul className="mt-7 grid gap-6 md:grid-cols-3">
              {course.caseStudies.map((c, i) => (
                <li key={c.title} className={`rounded-3xl p-6 text-ink pop ${["bg-pop-yellow", "bg-pop-mint", "bg-pop-pink"][i % 3]}`}>
                  <p className="text-sm font-semibold">{c.brand}</p>
                  <h3 className="mt-2 font-display text-2xl font-extrabold leading-tight">{caseHeadline(c.title)}</h3>
                </li>
              ))}
            </ul>
          </section>
        )}

        {course.terms.length > 0 && (
          <section className="grid gap-8 lg:grid-cols-[0.7fr_1.3fr]">
            <div>
              <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Questions you'll be able to answer</h2>
              <p className="mt-4 text-sm leading-6 text-muted-foreground">Each one is a flashcard in the course.</p>
            </div>
            <ul className="grid gap-x-8 sm:grid-cols-2">
              {course.terms.map((t) => <li key={t.question} className="border-b border-border py-3 text-base leading-6">{t.question}</li>)}
            </ul>
          </section>
        )}

        <section className="flex flex-col items-start gap-6 rounded-3xl bg-pop-blue p-7 text-white pop sm:p-10 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="font-display text-3xl font-extrabold leading-tight">Finish with a certificate</h2>
            <p className="mt-3 max-w-[60ch] text-base leading-7 text-white/85">
              {course.quiz.length > 0 && <>Work through every step and get at least {passScore(course.quiz.length)} of the {course.quiz.length} quiz questions right, and try again as often as you like. </>}
              Your certificate has its own number and a link that employers can check.
            </p>
          </div>
          <Link to={study} className="inline-flex shrink-0 items-center gap-2 rounded-full bg-pop-yellow px-6 py-3.5 text-sm font-semibold text-ink pop-sm pop-press">
            {cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </section>

        <section>
          <h2 className="font-display text-3xl font-extrabold leading-tight sm:text-4xl">Courses that go well with it</h2>
          <ul className="mt-7 grid gap-6 md:grid-cols-3">
            {related.map((m) => (
              <li key={m.id}>
                <Link to={coursePath(m.id)} className="block h-full rounded-3xl bg-card p-6 pop-sm pop-press">
                  <h3 className="font-display text-xl font-bold leading-snug">{m.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{m.description}</p>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
