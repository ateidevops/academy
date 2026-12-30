import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, Award, BarChart3, Brain, Check, ClipboardCheck, GraduationCap, Map, Sparkles, Trophy, UserCircle2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { trackPageView } from "@/lib/analyticsTrack";
import { joinLink } from "@/lib/joinLink";
import { useModules } from "@/lib/moduleRegistry";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import CoursePeek from "@/components/CoursePeek";
import FlagshipJourney from "@/components/FlagshipJourney";
import CertificateStack from "@/components/CertificateStack";
import { Bulb, DoodleStar, LoopArrow, Megaphone, Sparkle, Squiggle, Zigzag } from "@/components/Doodles";

const TICKER = ["Short lessons", "Hand-drawn videos", "Flashcards", "Brand case studies", "Quizzes", "Weekly projects", "Certificates", "Free to join"];

const FEATURES = [
  { icon: Map, title: "Career roadmap", desc: "Six phases from specialist to CMO, with skills you tick off as you master them.", tone: "bg-pop-yellow" },
  { icon: GraduationCap, title: "Knowledge center", desc: "Full courses, notes, flashcards and real brand case studies across 12+ tracks.", tone: "bg-pop-mint" },
  { icon: Brain, title: "Study lab", desc: "Spaced repetition, quiz history, focus timers and certification tracking.", tone: "bg-pop-pink" },
  { icon: BarChart3, title: "Analytics", desc: "Habit heatmaps, completion trends and weekly KPI charts that keep you honest.", tone: "bg-pop-yellow" },
  { icon: Sparkles, title: "AI coach", desc: "Campaign critiques, interview prep and LinkedIn posts written from your progress.", tone: "bg-pop-mint" },
  { icon: Trophy, title: "Achievements", desc: "20+ badges for streaks, skills mastered, portfolio work and consistency.", tone: "bg-pop-pink" },
];

const CERT_STEPS = [
  { icon: GraduationCap, title: "Finish the lessons", desc: "Work through the notes, flashcards and brand case studies for a course." },
  { icon: ClipboardCheck, title: "Pass the quiz", desc: "Score 80% or more in the course quiz. Retake it whenever you like, and weak areas go into your study lab." },
  { icon: Award, title: "Collect your certificate", desc: "Add your name, then download it as a PDF or image. Every one has its own number." },
  { icon: UserCircle2, title: "Show it off", desc: "Add it to LinkedIn and your CV. Employers can open the link and see that it is genuine." },
];

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    note: "forever",
    features: ["All specialization courses", "Flashcards and self-marked quizzes", "Daily execution plan and streaks", "Progress saved to your account"],
    cta: "Start learning",
    highlight: false,
  },
  {
    name: "Professional",
    price: "KES 2,500",
    note: "per month",
    features: ["Everything in Starter", "AI coach and campaign critiques", "Spaced repetition study lab", "Portfolio and PDF career report", "Certification tracker"],
    cta: "Go professional",
    highlight: true,
  },
  {
    name: "Academy cohort",
    price: "KES 18,000",
    note: "12-week program",
    features: ["Everything in Professional", "Live mentor reviews", "Mock interviews and CV clinic", "Cohort accountability group", "Completion certificate"],
    cta: "Apply for a seat",
    highlight: false,
  },
];

export default function Landing() {
  const { user } = useAuth();
  const { modules } = useModules();
  const appLink = user ? "/app" : joinLink();
  const flashcards = modules.reduce((total, course) => total + course.terms.length, 0);
  const caseStudies = modules.reduce((total, course) => total + course.caseStudies.length, 0);

  useEffect(() => {
    trackPageView("/");
    // Most visitors go to the questions next, so have them ready.
    import("@/pages/Start").catch(() => undefined);
  }, []);

  return (
    <div className="flex min-h-screen flex-col bg-background">
      <SiteHeader />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden bg-board">
          <div className="mx-auto grid max-w-7xl gap-16 px-4 pb-20 pt-14 sm:px-6 sm:pt-20 lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-10 lg:pb-28">
            <div>
              <p className="inline-flex items-center gap-2 rounded-full bg-card px-3 py-1.5 text-xs font-semibold pop-sm">
                <span className="h-2 w-2 rounded-full bg-pop-mint" aria-hidden="true" /> Certified courses in advertising and marketing
              </p>
              <h1 className="mt-7 max-w-[13ch] font-display text-5xl font-extrabold leading-[0.95] tracking-[-0.035em] [font-stretch:85%] sm:text-7xl lg:text-[5.5rem]">
                Learn advertising by{" "}
                <span className="relative inline-block">
                  making ads.
                  <Squiggle className="absolute -bottom-3 left-0 h-5 w-full text-pop-pink sm:-bottom-4 sm:h-6" />
                </span>
              </h1>
              <p className="mt-7 max-w-[52ch] text-base leading-7 text-foreground/75 sm:text-lg sm:leading-8">
                Atei is a school of advertising and marketing for people who want to do the work. Take short course modules, ship a real campaign piece every week, and earn a certificate for each track you finish.
              </p>
              <div className="relative mt-9 flex flex-col gap-3 sm:flex-row">
                <div className="pointer-events-none absolute -top-12 left-[25rem] hidden flex-col items-start xl:flex" aria-hidden="true">
                  <span className="ml-8 rotate-[-6deg] font-hand text-2xl font-semibold leading-none text-primary">look inside</span>
                  <LoopArrow className="mt-1 h-14 w-16 -scale-x-100 text-ink" />
                </div>
                <Link to={user ? "/app" : "/start"} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-semibold text-primary-foreground pop pop-press">
                  {user ? "Continue learning" : "Try a free lesson"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/#courses" className="inline-flex items-center justify-center rounded-full bg-card px-6 py-3.5 text-sm font-semibold pop pop-press">
                  Take a sneak peek
                </Link>
              </div>
              <p className="mt-7 text-sm text-muted-foreground">
                {!user && <>Four quick questions, then your first lesson. No account needed.<br /></>}
                {flashcards} flashcards and {caseStudies} real brand case studies inside, free to start.
              </p>
            </div>

            <div className="relative">
              <Megaphone className="pointer-events-none absolute -left-14 -top-24 hidden h-20 w-24 -rotate-12 text-primary lg:block" />
              <Sparkle className="pointer-events-none absolute -top-16 right-10 h-14 w-14 text-pop-pink" />
              <DoodleStar className="pointer-events-none absolute -bottom-8 left-4 h-12 w-12 rotate-12 text-[hsl(var(--pop-mint))]" />
              <CertificateStack />
            </div>
          </div>
        </section>

        {/* Ticker: the one ambient motion on the page */}
        <div className="overflow-hidden border-y-2 border-ink bg-pop-yellow py-3" aria-hidden="true">
          <div className="marquee-track flex w-max gap-8 whitespace-nowrap font-display text-lg font-bold">
            {[...TICKER, ...TICKER, ...TICKER, ...TICKER].map((title, i) => (
              <span key={i} className="flex items-center gap-8">
                {title}
                <span className="text-xl">✺</span>
              </span>
            ))}
          </div>
        </div>

        <CoursePeek />
        <FlagshipJourney />

        {/* Certificates */}
        <section id="certificates" className="scroll-mt-24 border-y-2 border-ink bg-pop-blue text-white">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
            <div className="relative max-w-2xl">
              <Bulb className="pointer-events-none absolute -right-24 -top-4 hidden h-24 w-20 rotate-12 text-[hsl(var(--pop-yellow))] md:block" />
              <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">Every course ends with something to show.</h2>
              <p className="mt-5 text-base leading-7 text-white/80">
                Certificates here are earned by doing the work, and they live where employers and clients will see them.
              </p>
            </div>
            <ol className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {CERT_STEPS.map((step, i) => (
                <li key={step.title} className="relative rounded-3xl bg-card p-6 text-ink pop">
                  <span className="absolute -top-4 right-5 flex h-9 w-9 items-center justify-center rounded-full bg-pop-yellow font-display text-sm font-extrabold pop-sm">
                    {i + 1}
                  </span>
                  <step.icon className="h-7 w-7 text-primary" aria-hidden="true" />
                  <h3 className="mt-5 font-display text-xl font-bold">{step.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">{step.desc}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Dashboard features */}
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">Your study desk, all in one place.</h2>
              <p className="mt-5 max-w-md text-base leading-7 text-muted-foreground">
                Sign in and everything you need to keep going is on one dashboard: what to study today, what you have shipped, and what comes next.
              </p>
              <Link to={appLink} className="mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-6 py-3.5 text-sm font-semibold text-background pop-press" style={{ boxShadow: "4px 4px 0 hsl(var(--pop-pink))" }}>
                {user ? "Open the dashboard" : "Join to open yours"} <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <ul className="grid gap-x-8 gap-y-9 sm:grid-cols-2">
              {FEATURES.map((f) => (
                <li key={f.title} className="flex gap-4">
                  <span className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl pop-sm ${f.tone}`}>
                    <f.icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h3 className="font-display text-lg font-bold">{f.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-muted-foreground">{f.desc}</p>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="scroll-mt-24 border-t-2 border-ink bg-secondary/60">
          <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
            <h2 className="flex flex-wrap items-center gap-x-4 font-display text-4xl font-extrabold sm:text-5xl">
              Start free. Upgrade for coaching.
              <Zigzag className="h-6 w-24 text-pop-pink" />
            </h2>
            <p className="mt-4 text-base text-muted-foreground">Prices in Kenyan shillings.</p>
            <div className="mt-12 grid gap-6 md:grid-cols-3 md:items-start">
              {PLANS.map((p) => (
                <div
                  key={p.name}
                  className={`relative flex flex-col rounded-3xl p-7 pop ${p.highlight ? "bg-pop-blue text-white md:-translate-y-4 md:rotate-[-1deg]" : "bg-card"}`}
                >
                  {p.highlight && (
                    <span className="absolute -top-4 right-6 rotate-[4deg] rounded-full bg-pop-yellow px-3 py-1 text-xs font-bold text-ink pop-sm">
                      Most popular
                    </span>
                  )}
                  <h3 className="font-display text-xl font-bold">{p.name}</h3>
                  <p className="mt-4 font-display text-4xl font-extrabold">{p.price}</p>
                  <p className={`text-sm ${p.highlight ? "text-white/75" : "text-muted-foreground"}`}>{p.note}</p>
                  <ul className="mt-6 flex-1 space-y-2.5">
                    {p.features.map((f) => (
                      <li key={f} className={`flex gap-2.5 text-sm ${p.highlight ? "text-white/90" : "text-foreground/80"}`}>
                        <Check className={`mt-0.5 h-4 w-4 shrink-0 ${p.highlight ? "text-[hsl(var(--pop-yellow))]" : "text-primary"}`} aria-hidden="true" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={appLink}
                    className={`mt-8 inline-flex items-center justify-center rounded-full px-5 py-3 text-sm font-semibold pop-sm pop-press ${
                      p.highlight ? "bg-pop-yellow text-ink" : "bg-card"
                    }`}
                  >
                    {p.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Closing call */}
        <section className="px-4 py-20 sm:px-6">
          <div className="mx-auto max-w-5xl rounded-[2rem] bg-pop-pink px-6 py-14 text-center pop-lg sm:px-12">
            <h2 className="mx-auto max-w-2xl font-display text-4xl font-extrabold leading-[1.02] sm:text-6xl">Your first campaign starts this week.</h2>
            <p className="mx-auto mt-5 max-w-lg text-base leading-7 text-ink/80">
              Try a lesson first, then sign up with your email and a password. Your course progress, portfolio and certificates stay tied to your own account.
            </p>
            <Link to={user ? "/app" : "/start"} className="mt-9 inline-flex items-center gap-2 rounded-full bg-ink px-7 py-4 text-sm font-semibold text-background pop-press">
              {user ? "Continue learning" : "Start with a free lesson"} <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
