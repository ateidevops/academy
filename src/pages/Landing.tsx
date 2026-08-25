import { Link } from "react-router-dom";
import { ArrowRight, BarChart3, Brain, GraduationCap, Map, Sparkles, Trophy } from "lucide-react";
import logo from "@/assets/atei-logo.png.asset.json";
import { useAuth } from "@/hooks/useAuth";

const FEATURES = [
  { icon: Map, title: "Career Roadmap", desc: "Six phases from specialist to CMO, with skills you tick off as you master them." },
  { icon: GraduationCap, title: "Knowledge Center", desc: "Full courses, notes, flashcards and real brand case studies across 12+ tracks." },
  { icon: Brain, title: "Study Lab", desc: "Spaced repetition, quiz history, Pomodoro focus blocks and certification tracking." },
  { icon: BarChart3, title: "Analytics", desc: "Habit heatmaps, completion trends and weekly KPI charts that keep you honest." },
  { icon: Sparkles, title: "AI Coach", desc: "Campaign critiques, interview prep and LinkedIn posts written from your progress." },
  { icon: Trophy, title: "Achievements", desc: "20+ badges for streaks, skills mastered, portfolio work and consistency." },
];

export default function Landing() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <img src={logo.url} alt="Atei DevOps Academy logo" className="w-10 h-10 object-contain" />
            <div className="leading-tight">
              <p className="font-display font-bold text-sm sm:text-base">Atei DevOps Academy</p>
              <p className="text-[11px] text-muted-foreground">We did it before</p>
            </div>
          </div>
          <Link
            to={user ? "/app" : "/auth"}
            className="px-4 py-2 rounded-lg gradient-gold text-primary-foreground text-sm font-medium hover:opacity-90 transition-opacity"
          >
            {user ? "Open dashboard" : "Sign in"}
          </Link>
        </div>
      </header>

      <main>
        <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-24 text-center">
          <span className="inline-block text-xs tracking-widest uppercase text-primary mb-4">Marketing career academy</span>
          <h1 className="text-3xl sm:text-5xl font-display font-bold leading-tight">
            Your structured path from <span className="text-gradient-gold">specialist to CMO</span>
          </h1>
          <p className="mt-5 text-muted-foreground max-w-2xl mx-auto text-sm sm:text-base">
            Atei DevOps Academy gives every learner a personal command center: daily execution plans, a six-phase roadmap,
            full courses with self-testing, a portfolio builder and an AI coach — all in one account.
          </p>
          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <Link
              to={user ? "/app" : "/auth"}
              className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              {user ? "Go to dashboard" : "Create your account"} <ArrowRight className="w-4 h-4" />
            </Link>
            <a
              href="#features"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-border text-sm font-medium hover:bg-secondary transition-colors"
            >
              See what's inside
            </a>
          </div>
        </section>

        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 pb-20">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {FEATURES.map((f) => (
              <div key={f.title} className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-colors">
                <f.icon className="w-5 h-5 text-primary" />
                <h2 className="font-display font-semibold mt-4 text-base">{f.title}</h2>
                <p className="text-sm text-muted-foreground mt-2">{f.desc}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-2xl sm:text-3xl font-display font-bold">Start building your track record today</h2>
            <p className="text-muted-foreground mt-3 text-sm">
              Sign in with email or continue with Google — your progress stays tied to your own account.
            </p>
            <Link
              to="/auth"
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              Get started <ArrowRight className="w-4 h-4" />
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
