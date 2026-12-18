import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Brain, Check, GraduationCap, Map, Sparkles, Trophy } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { trackPageView } from "@/lib/analyticsTrack";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import LearningCatalog from "@/components/LearningCatalog";
import FlagshipJourney from "@/components/FlagshipJourney";

const FEATURES = [
  { icon: Map, title: "Career Roadmap", desc: "Six phases from specialist to CMO, with skills you tick off as you master them." },
  { icon: GraduationCap, title: "Knowledge Center", desc: "Full courses, notes, flashcards and real brand case studies across 12+ tracks." },
  { icon: Brain, title: "Study Lab", desc: "Spaced repetition, quiz history, Pomodoro focus blocks and certification tracking." },
  { icon: BarChart3, title: "Analytics", desc: "Habit heatmaps, completion trends and weekly KPI charts that keep you honest." },
  { icon: Sparkles, title: "AI Coach", desc: "Campaign critiques, interview prep and LinkedIn posts written from your progress." },
  { icon: Trophy, title: "Achievements", desc: "20+ badges for streaks, skills mastered, portfolio work and consistency." },
];

const PLANS = [
  {
    name: "Starter",
    price: "Free",
    note: "Forever",
    features: ["All 7 specialization courses", "Flashcards & self-marked quizzes", "Daily execution plan & streaks", "Progress saved to your account"],
    cta: "Start learning",
    highlight: false,
  },
  {
    name: "Professional",
    price: "KES 2,500",
    note: "per month",
    features: ["Everything in Starter", "AI Coach & campaign critiques", "Spaced repetition study lab", "Portfolio + PDF career report", "Certification tracker"],
    cta: "Go professional",
    highlight: true,
  },
  {
    name: "Academy Cohort",
    price: "KES 18,000",
    note: "12-week programme",
    features: ["Everything in Professional", "Live mentor reviews", "Mock interviews & CV clinic", "Cohort accountability group", "Completion certificate"],
    cta: "Apply for a seat",
    highlight: false,
  },
];

export default function Landing() {
  const { user } = useAuth();
  const appLink = user ? "/app" : "/auth";
  const academyStats = [
    { value: BUILTIN_MODULES.length, label: "Learning tracks" },
    { value: BUILTIN_MODULES.reduce((total, course) => total + course.terms.length, 0), label: "Flashcards" },
    { value: BUILTIN_MODULES.reduce((total, course) => total + course.caseStudies.length, 0), label: "Case studies" },
    { value: BUILTIN_MODULES.reduce((total, course) => total + course.quiz.length, 0), label: "Quiz questions" },
  ];

  useEffect(() => {
    trackPageView("/");
  }, []);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="relative isolate overflow-hidden border-b border-border">
          <div
            aria-hidden="true"
            className="absolute inset-0 -z-10"
            style={{ background: "radial-gradient(ellipse at 82% 18%, hsl(var(--primary) / 0.14), transparent 28%), radial-gradient(ellipse at 4% 92%, hsl(var(--primary) / 0.07), transparent 34%)" }}
          />
          <div className="mx-auto grid max-w-7xl gap-12 px-4 py-14 sm:px-6 sm:py-20 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:py-24">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-primary">
                <Sparkles className="h-3.5 w-3.5" /> Atei Marketing Career Academy
              </span>
              <h1 className="mt-6 max-w-3xl font-display text-4xl font-bold leading-[1.08] sm:text-5xl lg:text-6xl">
                Learn marketing. <span className="text-gradient-gold">Build proof.</span> Move your career forward.
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-6 text-muted-foreground sm:text-base sm:leading-7">
                A practical learning platform for your journey from digital marketing beginner to specialist and marketing leader—one real project at a time.
              </p>
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Link to={appLink} className="inline-flex items-center justify-center gap-2 rounded-xl gradient-gold px-5 py-3 text-sm font-semibold text-primary-foreground transition-opacity hover:opacity-90">
                  {user ? "Continue learning" : "Start learning free"} <ArrowRight className="h-4 w-4" />
                </Link>
                <Link to="/#courses" className="inline-flex items-center justify-center gap-2 rounded-xl border border-border bg-background/40 px-5 py-3 text-sm font-medium transition-colors hover:bg-secondary">
                  Explore the library
                </Link>
              </div>
              <div className="mt-7 flex flex-wrap gap-x-5 gap-y-2 text-[11px] text-muted-foreground">
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Practical portfolio work</span>
                <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-primary" /> Your progress saved to your account</span>
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-xl lg:ml-auto">
              <div className="absolute -inset-5 rounded-[2rem] border border-primary/10" aria-hidden="true" />
              <div className="relative overflow-hidden rounded-3xl border border-border bg-card/90 p-5 shadow-2xl shadow-primary/5 backdrop-blur sm:p-7">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-primary">Flagship learning path</p>
                    <h2 className="mt-2 font-display text-xl font-bold sm:text-2xl">Digital Marketing, built in 12 weeks</h2>
                  </div>
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-primary"><GraduationCap className="h-5 w-5" /></div>
                </div>
                <div className="mt-6 space-y-3">
                  {[
                    { number: "01", name: "Research & strategy", week: "Weeks 1–4" },
                    { number: "02", name: "Content & creative", week: "Weeks 5–8" },
                    { number: "03", name: "Campaigns & measurement", week: "Weeks 9–12" },
                  ].map((step, index) => (
                    <div key={step.number} className="flex items-center gap-3 rounded-xl border border-border/80 bg-background/55 p-3.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-primary/25 text-[10px] font-bold text-primary">{step.number}</span>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold">{step.name}</p>
                        <p className="mt-0.5 text-[10px] text-muted-foreground">{step.week}</p>
                      </div>
                      <span className="h-1.5 w-12 overflow-hidden rounded-full bg-secondary"><span className="block h-full w-2/3 rounded-full gradient-gold" /></span>
                    </div>
                  ))}
                </div>
                <Link to="/#curriculum" className="mt-5 flex items-center justify-between rounded-xl bg-secondary/70 px-4 py-3 text-xs font-medium transition-colors hover:bg-secondary">
                  View the complete weekly curriculum <ArrowRight className="h-4 w-4 text-primary" />
                </Link>
                <p className="mt-4 text-center text-[10px] text-muted-foreground">Eight to twelve hours a week · 70% practical</p>
              </div>
            </div>
          </div>
        </section>

        <section className="border-b border-border/70 bg-background">
          <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-px bg-border/70 px-4 sm:px-6 md:grid-cols-4">
            {academyStats.map((stat) => (
              <div key={stat.label} className="bg-background py-5 text-center sm:py-6">
                <dt className="font-display text-2xl font-bold text-primary sm:text-3xl">{stat.value}</dt>
                <dd className="mt-1 text-[10px] uppercase tracking-[0.12em] text-muted-foreground">{stat.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <LearningCatalog />
        <FlagshipJourney />

        <section className="border-t border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-center">Everything in your dashboard</h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
              {FEATURES.map((f) => (
                <div key={f.title} className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-colors">
                  <f.icon className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-semibold mt-4 text-base">{f.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="pricing" className="border-t border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-center">Simple pricing</h2>
            <p className="text-sm text-muted-foreground text-center mt-3">Start free. Upgrade when you want coaching and mentorship.</p>
            <div className="grid md:grid-cols-3 gap-4 mt-8">
              {PLANS.map((p) => (
                <div
                  key={p.name}
                  className={`rounded-xl p-6 border flex flex-col ${p.highlight ? "border-primary bg-card shadow-lg" : "border-border bg-card"}`}
                >
                  {p.highlight && (
                    <span className="self-start text-[10px] uppercase tracking-widest text-primary mb-3">Most popular</span>
                  )}
                  <h3 className="font-display font-semibold text-base">{p.name}</h3>
                  <p className="mt-3 text-2xl font-display font-bold">{p.price}</p>
                  <p className="text-xs text-muted-foreground">{p.note}</p>
                  <ul className="mt-5 space-y-2 flex-1">
                    {p.features.map((f) => (
                      <li key={f} className="flex gap-2 text-sm text-muted-foreground">
                        <Check className="w-4 h-4 text-primary shrink-0 mt-0.5" /> {f}
                      </li>
                    ))}
                  </ul>
                  <Link
                    to={appLink}
                    className={`mt-6 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-medium transition-opacity ${
                      p.highlight ? "gradient-gold text-primary-foreground hover:opacity-90" : "border border-border hover:bg-secondary"
                    }`}
                  >
                    {p.cta}
                  </Link>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-2xl sm:text-3xl font-display font-bold">Start building your track record today</h2>
            <p className="text-muted-foreground mt-3 text-sm">
              Sign in with email or continue with Google — your course progress stays tied to your own account.
            </p>
            <Link
              to={appLink}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              Go to the dashboard <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
