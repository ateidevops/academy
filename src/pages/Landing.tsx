import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Brain, Check, GraduationCap, Map, Sparkles, Trophy } from "lucide-react";
import logo from "@/assets/atei-logo.png.asset.json";
import { useAuth } from "@/hooks/useAuth";
import { SPECIALIZATION_SECTIONS } from "@/lib/specializationCourses";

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

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border sticky top-0 z-30 bg-background/90 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logo.url} alt="Atei DevOps Academy logo" className="w-10 h-10 object-contain" />
            <div className="leading-tight">
              <p className="font-display font-bold text-sm sm:text-base">Atei DevOps Academy</p>
              <p className="text-[11px] text-muted-foreground">We did it before</p>
            </div>
          </div>
          <nav className="flex items-center gap-2 sm:gap-5 text-sm">
            <a href="#courses" className="hidden sm:inline text-muted-foreground hover:text-foreground transition-colors">Courses</a>
            <a href="#pricing" className="hidden sm:inline text-muted-foreground hover:text-foreground transition-colors">Pricing</a>
            <Link
              to={appLink}
              className="px-4 py-2 rounded-lg gradient-gold text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
            >
              {user ? "Open dashboard" : "Sign in"}
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <span className="inline-block text-xs tracking-widest uppercase text-primary mb-4">Marketing career academy</span>
          <h1 className="text-3xl sm:text-5xl font-display font-bold leading-tight">
            Your structured path from <span className="text-gradient-gold">specialist to CMO</span>
          </h1>
          <p className="mt-5 text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Seven specialization courses, a six-phase roadmap, daily execution plans, a portfolio builder and an AI coach —
            all in one account, with your progress saved wherever you sign in.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={appLink}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              {user ? "Go to dashboard" : "Create your account"} <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#courses"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-border text-sm font-medium hover:bg-secondary transition-colors"
            >
              Browse the courses
            </a>
          </div>
          <dl className="mt-12 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {[
              { k: "7", v: "Specialization courses" },
              { k: "84", v: "Flashcards" },
              { k: "21", v: "Brand case studies" },
              { k: "42", v: "Quiz questions" },
            ].map((s) => (
              <div key={s.v} className="bg-card border border-border rounded-xl py-4">
                <dt className="text-2xl font-display font-bold text-primary">{s.k}</dt>
                <dd className="text-[11px] text-muted-foreground mt-1">{s.v}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="courses" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-center">The specialization courses</h2>
          <p className="text-sm text-muted-foreground text-center mt-3 max-w-xl mx-auto">
            Every course ships with structured lessons, flashcards, real brand case studies and a graded quiz.
          </p>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4 mt-8">
            {SPECIALIZATION_SECTIONS.map((c) => (
              <article key={c.id} className="bg-card border border-border rounded-xl p-6 flex flex-col hover:border-primary/40 transition-colors">
                <h3 className="font-display font-semibold text-base">
                  <Link to={`/course/${c.id}`} className="hover:text-primary transition-colors">{c.title}</Link>
                </h3>
                <p className="text-sm text-muted-foreground mt-2 flex-1">{c.description}</p>
                <div className="flex flex-wrap gap-2 mt-4 text-[11px] text-muted-foreground">
                  <span className="px-2 py-1 rounded bg-secondary">Lessons</span>
                  <span className="px-2 py-1 rounded bg-secondary">{c.terms.length} flashcards</span>
                  <span className="px-2 py-1 rounded bg-secondary">{c.caseStudies.length} case studies</span>
                  <span className="px-2 py-1 rounded bg-secondary">{c.quiz.length}-question quiz</span>
                </div>
                <Link to={`/course/${c.id}`} className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-primary hover:gap-2.5 transition-all">
                  Open course <ArrowRight className="w-4 h-4" />
                </Link>
              </article>
            ))}
          </div>
        </section>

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

      <footer className="border-t border-border py-8 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Atei DevOps Academy — We did it before.
      </footer>
    </div>
  );
}
