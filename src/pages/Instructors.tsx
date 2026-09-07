import { Link } from "react-router-dom";
import { ArrowRight, Linkedin, Mail } from "lucide-react";
import SiteHeader from "@/components/SiteHeader";
import SiteFooter from "@/components/SiteFooter";

interface Instructor {
  name: string;
  role: string;
  bio: string;
  teaches: string[];
}

const INSTRUCTORS: Instructor[] = [
  {
    name: "Danmike Atei",
    role: "Founder & Lead Instructor",
    bio: "Leads the academy curriculum and the specialist-to-CMO career path, with a focus on turning daily practice into a documented track record.",
    teaches: ["Marketing Fundamentals", "Strategy & Growth", "Client Acquisition"],
  },
  {
    name: "Instructor name",
    role: "Performance Marketing Lead",
    bio: "Covers paid acquisition end to end: account structure, creative testing, budget pacing and reporting that a finance team will accept.",
    teaches: ["Growth & Performance", "Analytics & CRM"],
  },
  {
    name: "Instructor name",
    role: "Brand & Creative Director",
    bio: "Teaches positioning, brand systems and creative strategy — how a brief becomes work that people actually remember.",
    teaches: ["Brand Marketing", "Creative Strategy"],
  },
  {
    name: "Instructor name",
    role: "Social & Community Lead",
    bio: "Focuses on organic growth, community building and influencer partnerships that survive past a single campaign.",
    teaches: ["Social Media Marketing", "Influencer Marketing"],
  },
  {
    name: "Instructor name",
    role: "Insights & Research Lead",
    bio: "Runs the research track: turning surveys, interviews and search data into decisions rather than slide decks.",
    teaches: ["Market Research", "Marketing Project Management"],
  },
  {
    name: "Instructor name",
    role: "Career Coach",
    bio: "Guides CV clinics, mock interviews and portfolio reviews so learners can convert progress into offers.",
    teaches: ["Career Kit", "Certifications"],
  },
];

const initials = (name: string) =>
  name.split(" ").map((n) => n[0]).slice(0, 2).join("").toUpperCase();

export default function Instructors() {
  return (
    <div className="min-h-screen bg-background flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="max-w-4xl mx-auto px-4 sm:px-6 py-16 sm:py-20 text-center">
          <span className="inline-block text-xs tracking-widest uppercase text-primary mb-4">The team</span>
          <h1 className="text-3xl sm:text-4xl font-display font-bold leading-tight">
            Learn from people who have <span className="text-gradient-gold">done the work</span>
          </h1>
          <p className="mt-5 text-muted-foreground text-sm sm:text-base leading-relaxed">
            Each track is owned by a practitioner. They write the lessons, choose the case studies and review the work
            submitted by cohort members.
          </p>
        </section>

        <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {INSTRUCTORS.map((p, i) => (
              <article key={i} className="bg-card border border-border rounded-xl p-6 flex flex-col hover:border-primary/40 transition-colors">
                <div className="w-14 h-14 rounded-full bg-primary/10 text-primary flex items-center justify-center font-display font-bold text-lg">
                  {initials(p.name)}
                </div>
                <h2 className="font-display font-semibold mt-4">{p.name}</h2>
                <p className="text-xs text-primary mt-0.5">{p.role}</p>
                <p className="text-sm text-muted-foreground mt-3 flex-1 leading-relaxed">{p.bio}</p>
                <div className="flex flex-wrap gap-2 mt-4">
                  {p.teaches.map((t) => (
                    <span key={t} className="text-[11px] px-2 py-1 rounded bg-secondary text-muted-foreground">{t}</span>
                  ))}
                </div>
                <div className="flex gap-3 mt-5 text-muted-foreground">
                  <Linkedin className="w-4 h-4" aria-hidden />
                  <Mail className="w-4 h-4" aria-hidden />
                </div>
              </article>
            ))}
          </div>
        </section>

        <section className="border-t border-border">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
            <h2 className="text-2xl sm:text-3xl font-display font-bold">Want to teach a track?</h2>
            <p className="text-sm text-muted-foreground mt-3">
              We work with practitioners who can bring live campaign work into the classroom.
            </p>
            <Link
              to="/contact"
              className="mt-7 inline-flex items-center gap-2 px-6 py-3 rounded-lg gradient-gold text-primary-foreground font-medium hover:opacity-90 transition-opacity"
            >
              Get in touch <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  );
}
