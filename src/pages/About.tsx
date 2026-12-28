import { Link } from "react-router-dom";
import { ArrowRight, Compass, HeartHandshake, Layers, Target } from "lucide-react";
import { joinLink } from "@/lib/joinLink";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";
import { useModules } from "@/lib/moduleRegistry";

const VALUES = [
  { icon: Target, title: "Outcomes, not certificates", desc: "Every module ends in something you can show an employer or a client — a plan, a campaign teardown, a portfolio entry." },
  { icon: Layers, title: "Structure over scrolling", desc: "A six-phase career path replaces random tutorials, so you always know what to learn next and why." },
  { icon: Compass, title: "Practice in public", desc: "Daily execution plans, streaks and a public profile page keep the work visible and consistent." },
  { icon: HeartHandshake, title: "Built for African markets", desc: "Pricing, case studies and channel strategy that reflect how brands actually grow in Kenya and across the region." },
];

const TIMELINE = [
  { year: "Phase 1", title: "Foundations", desc: "Marketing fundamentals, digital channels and the language of the trade." },
  { year: "Phase 2", title: "Specialisation", desc: "Pick a track — research, social, creative, influencer, brand and more." },
  { year: "Phase 3", title: "Proof", desc: "Certifications, live projects and a documented portfolio of results." },
  { year: "Phase 4", title: "Leadership", desc: "Strategy, budgets, teams and the路 route into head-of-marketing and CMO roles." },
];

export default function About() {
  const { modules } = useModules();
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <span className="inline-block text-xs tracking-widest uppercase text-primary mb-4">About the academy</span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold leading-tight">
            We teach marketing the way it is <span className="text-gradient-gold">actually practised</span>
          </h1>
          <p className="mt-5 text-muted-foreground text-sm sm:text-base leading-relaxed">
            Atei Devops Academy exists because most marketing training stops at theory. Ours is built around a career
            path: you learn a concept, apply it the same week, record the result, and move one step closer to leading a
            marketing team.
          </p>
        </section>

        <section className="border-t border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[
              { k: `${modules.length}`, v: "Modules in the academy" },
              { k: "6", v: "Career phases" },
              { k: "20+", v: "Brand case studies" },
              { k: "100%", v: "Progress saved to your account" },
            ].map((s) => (
              <div key={s.v} className="bg-card border border-border rounded-xl py-6 text-center">
                <p className="text-2xl font-display font-bold text-primary">{s.k}</p>
                <p className="text-[11px] text-muted-foreground mt-1">{s.v}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-center">What we stand for</h2>
            <div className="grid sm:grid-cols-2 gap-4 mt-8">
              {VALUES.map((v) => (
                <div key={v.title} className="bg-card border border-border rounded-xl p-6 hover:border-primary/30 transition-colors">
                  <v.icon className="w-5 h-5 text-primary" />
                  <h3 className="font-display font-semibold mt-4">{v.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2 leading-relaxed">{v.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
            <h2 className="text-2xl sm:text-3xl font-display font-bold text-center">How the journey works</h2>
            <ol className="mt-10 space-y-6">
              {TIMELINE.map((t, i) => (
                <li key={t.title} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <span className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center text-sm font-semibold">
                      {i + 1}
                    </span>
                    {i < TIMELINE.length - 1 && <span className="flex-1 w-px bg-border mt-2" />}
                  </div>
                  <div className="pb-2">
                    <p className="text-[11px] uppercase tracking-widest text-primary">{t.year}</p>
                    <h3 className="font-display font-semibold mt-1">{t.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{t.desc}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-2xl sm:text-3xl font-display font-bold">Ready to start the path?</h2>
            <p className="text-sm text-muted-foreground mt-3">Create a free account and your progress follows you everywhere.</p>
            <Link
              to={joinLink()}
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              Create your account <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
