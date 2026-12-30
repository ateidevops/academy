import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, Search, Send } from "lucide-react";
import ProjectChangesNotice from "@/components/ProjectChangesNotice";
import { Sparkle } from "@/components/Doodles";
import RenewalNotice from "@/components/entry/RenewalNotice";
import StageTracker from "@/components/entry/StageTracker";
import { MotifArt, type Motif } from "@/components/learn/CourseArt";
import NextUp from "@/components/learn/NextUp";
import { ItemGrid } from "@/components/learn/ItemCard";
import { pageTitle, textLink } from "@/components/learn/styles";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useEntry, useEntryAccess } from "@/hooks/useEntry";
import { useLearnerName } from "@/hooks/useLearnerName";
import { useLearning } from "@/hooks/useLearning";
import { usePlan } from "@/hooks/useTrialCarryOver";
import { askAcademy } from "@/lib/askAcademy";
import type { LearningItem } from "@/lib/learningItems";
import { PROGRAM_WEEKS } from "@/lib/program";
import { programCompletion } from "@/lib/programProgress";

const ROW = 4;
const tabList = "h-auto w-full justify-start gap-0 overflow-x-auto rounded-none border-b border-border bg-transparent p-0 [scrollbar-width:none]";
const tab =
  "-mb-px rounded-none border-b-4 border-transparent px-4 pb-3 pt-2 text-sm font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:bg-transparent data-[state=active]:text-foreground data-[state=active]:shadow-none sm:px-7";

export default function Home() {
  const { firstName } = useLearnerName();
  const { held, application, stage } = useEntry();
  const { isInvited, canOpen } = useEntryAccess();
  const { program, courses, exercises, programProgress } = useLearning();

  const { plan } = usePlan();

  useEffect(() => {
    document.title = "Home | Atei Devops Academy";
  }, []);

  const inProgress = [program, ...courses].filter((i) => i.started && i.pct < 100).slice(0, ROW);
  const { next } = programCompletion(PROGRAM_WEEKS, programProgress);
  const fits = [...(plan?.course ? [plan.course] : []), ...(next?.goDeeper ?? [])];
  const recommended = courses.filter((c) => !c.started).sort((a, b) => Number(fits.includes(b.id)) - Number(fits.includes(a.id)));
  const openExercises = exercises.filter((e) => e.pct < 100);

  const shelves: { id: string; label: string; intro: string; items: LearningItem[]; empty: string; all: { to: string; label: string } }[] = [
    { id: "exercises", label: "Exercises", intro: "Put your skills into practice with a project from each week of the program.", items: openExercises, empty: "You finished every exercise.", all: { to: "/program", label: "Show all exercises" } },
    {
      id: "recommended",
      label: "Recommended for you",
      intro: next && fits.length > 0 ? `Courses you haven't started, beginning with those that go with week ${next.week} of the program.` : "Courses you haven't started yet.",
      items: recommended,
      empty: "You've started every course.",
      all: { to: "/app/courses", label: "Show all courses" },
    },
    { id: "core", label: "Core courses", intro: "The basics every marketer needs.", items: courses.filter((c) => c.tag === "Core"), empty: "", all: { to: "/app/courses", label: "Show all courses" } },
    { id: "specializations", label: "Specializations", intro: "Go deep on one part of the job.", items: courses.filter((c) => c.tag === "Specialization"), empty: "", all: { to: "/app/courses", label: "Show all courses" } },
  ];

  return (
    <div className="p-0 sm:p-4">
      <div className="bg-card sm:rounded-2xl sm:shadow-sm">
        <div className="mx-auto max-w-[1288px] px-4 pb-16 pt-8 sm:px-6 sm:pt-12">
          <h1 className={pageTitle}>{firstName ? `Hi, ${firstName}!` : "Hi there!"}</h1>
          <NextUp />

          <section className="mt-12 grid gap-10 border-b border-border pb-12 lg:grid-cols-[1.08fr_1fr] lg:gap-16">
            <div className="min-w-0">
              <h2 className="text-xl font-bold">What would you like to learn?</h2>
              <p className="mt-2 max-w-xl leading-7">Ask a question to get an answer from our lessons and find the course that teaches it.</p>
              <Finder />
            </div>
            <HeroArt />
          </section>

          {isInvited && application.data === null && (
            <section className="mt-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-ink p-5 text-white">
              <div>
                <h2 className="text-lg font-bold">You've been chosen to apply to Atei Devops</h2>
                <p className="mt-1 text-sm text-white/85">See the certifications you need, keep track of yours and send them in.</p>
              </div>
              <Link to="/certifications" className="rounded-full bg-white px-5 py-2 text-sm font-semibold text-ink hover:bg-white/90 focus-visible:outline-white">See the certifications</Link>
            </section>
          )}
          {application.data?.approved_at && stage.data && <div className="mt-8"><StageTracker stage={stage.data} /></div>}
          {canOpen && held.data && <div className="mt-8 empty:hidden"><RenewalNotice held={held.data} link /></div>}

          <div className="mt-8 empty:hidden"><ProjectChangesNotice /></div>

          {inProgress.length > 0 && (
            <section className="pt-12">
              <h2 className="text-xl font-bold">Pick up where you left off</h2>
              <p className="mt-2 text-sm">Jump back into a course you started.</p>
              <div className="mt-5"><ItemGrid items={inProgress} /></div>
            </section>
          )}

          <Tabs defaultValue="exercises" className="pt-12">
            <TabsList className={tabList} aria-label="Browse the academy">
              {shelves.map((s) => <TabsTrigger key={s.id} value={s.id} className={tab}>{s.label}</TabsTrigger>)}
            </TabsList>
            {shelves.map((s) => (
              <TabsContent key={s.id} value={s.id} className="mt-6">
                <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
                  <p>{s.items.length > 0 ? s.intro : s.empty}</p>
                  <Link to={s.all.to} className={textLink}>{s.all.label}</Link>
                </div>
                <div className="mt-5"><ItemGrid items={s.items.slice(0, ROW)} /></div>
              </TabsContent>
            ))}
          </Tabs>
        </div>
      </div>
    </div>
  );
}

const field = "h-[60px] w-full rounded-2xl border border-muted-foreground/40 bg-card pl-4 pr-16 text-[15px] shadow-sm placeholder:text-muted-foreground";
const fieldButton = "absolute right-3 top-2.5 flex h-10 w-10 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90";

function Finder() {
  const navigate = useNavigate();
  const { modules, find } = useLearning();
  const [question, setQuestion] = useState("");
  const [asked, setAsked] = useState("");
  const result = useMemo(() => askAcademy(asked, modules, PROGRAM_WEEKS), [asked, modules]);
  const courses = result.courseIds.map(find).filter((c) => c !== undefined);
  const nothing = result.answers.length === 0 && courses.length === 0 && result.lessons.length === 0;

  return (
    <Tabs defaultValue="ask" className="mt-8">
      <TabsList className={tabList} aria-label="Find something to learn">
        <TabsTrigger value="ask" className={tab}>Ask the academy</TabsTrigger>
        <TabsTrigger value="search" className={tab}>Search</TabsTrigger>
      </TabsList>
      <TabsContent value="ask" className="mt-6">
        <form
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            setAsked(question.trim());
          }}
        >
          <input value={question} onChange={(e) => setQuestion(e.target.value)} required aria-label="Your question" placeholder="For example, what is SEO?" className={field} />
          <button type="submit" aria-label="Ask" className={fieldButton}><Send className="h-4 w-4" aria-hidden="true" /></button>
        </form>
        <div aria-live="polite">
          {asked && (
            <div className="mt-5 space-y-5 rounded-2xl bg-muted p-5 text-sm">
              {nothing && (
                <p className="leading-6">
                  Our lessons don't cover "{asked}" in those words. Try a topic such as SEO or branding, or <Link to="/app/courses" className={textLink}>see all courses</Link>.
                </p>
              )}
              {result.answers.length > 0 && (
                <dl className="space-y-4">
                  {result.answers.map((a) => (
                    <div key={a.question}>
                      <dt className="font-bold">{a.question}</dt>
                      <dd className="mt-1 leading-6">{a.answer}</dd>
                      <dd className="mt-1 text-xs text-muted-foreground">From <Link to={`/course/${a.courseId}`} className={textLink}>{a.courseTitle}</Link></dd>
                    </div>
                  ))}
                </dl>
              )}
              {(courses.length > 0 || result.lessons.length > 0) && (
                <div>
                  <h2 className="text-sm font-bold tracking-normal">Where to learn it</h2>
                  <ul className="mt-2 space-y-1">
                    {courses.map((c) => <ResultLink key={c.id} to={c.href} title={c.title} note="Course" />)}
                    {result.lessons.map((l) => <ResultLink key={l.href} to={l.href} title={l.title} note={`Program, week ${l.week}`} />)}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </TabsContent>
      <TabsContent value="search" className="mt-6">
        <form
          role="search"
          className="relative"
          onSubmit={(e) => {
            e.preventDefault();
            navigate(`/app/courses?q=${encodeURIComponent(String(new FormData(e.currentTarget).get("q")).trim())}`);
          }}
        >
          <input type="search" name="q" required aria-label="Search courses" placeholder="Search courses" className={field} />
          <button type="submit" aria-label="Search" className={fieldButton}><Search className="h-4 w-4" aria-hidden="true" /></button>
        </form>
      </TabsContent>
    </Tabs>
  );
}

function ResultLink({ to, title, note }: { to: string; title: string; note: string }) {
  return (
    <li>
      <Link to={to} className="flex items-center gap-3 rounded-lg bg-card px-3 py-2.5 hover:bg-secondary">
        <span className="min-w-0 flex-1 font-semibold">{title}</span>
        <span className="shrink-0 text-xs text-muted-foreground">{note}</span>
        <ArrowRight className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
      </Link>
    </li>
  );
}

const BOARD: { motif: Motif; place: string }[] = [
  { motif: "megaphone", place: "left-[8%] top-[9%] w-[36%] -rotate-6 bg-pop-yellow" },
  { motif: "chart", place: "right-[9%] top-[7%] w-[34%] rotate-3 bg-pop-mint" },
  { motif: "phone", place: "bottom-[8%] left-[13%] w-[32%] rotate-3 bg-pop-pink" },
  { motif: "target", place: "bottom-[7%] right-[8%] w-[35%] -rotate-3 bg-white" },
];

/** A pinned-up campaign board, in place of a stock photo. */
function HeroArt() {
  return (
    <div aria-hidden="true" className="relative hidden aspect-[5/3] self-start overflow-hidden rounded-2xl bg-pop-blue lg:block">
      {BOARD.map((b) => (
        <div key={b.motif} className={`absolute rounded-xl p-3 shadow-lg ${b.place}`}><MotifArt motif={b.motif} className="w-full" /></div>
      ))}
      <Sparkle className="absolute left-[46%] top-[42%] w-9 text-white" />
    </div>
  );
}
