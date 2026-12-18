import { useMemo } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  ArrowRight,
  BarChart3,
  BookOpen,
  Compass,
  Lightbulb,
  Megaphone,
  PenTool,
  Search,
  Target,
  TrendingUp,
  Users,
} from "lucide-react";
import type { CourseSection } from "@/lib/specializationCourses";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { SPECIALIZATION_SECTIONS } from "@/lib/specializationCourses";

const SPECIALIZATION_IDS = new Set(SPECIALIZATION_SECTIONS.map((section) => section.id));
const ARTWORK = [BookOpen, Target, Megaphone, TrendingUp, Compass, PenTool, BarChart3, Users, Lightbulb, Search];

const TRACK_FILTERS = [
  { id: "all", label: "All learning" },
  { id: "core", label: "Core modules" },
  { id: "specialization", label: "Specialization tracks" },
] as const;

export default function LearningCatalog() {
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const activeTrack = TRACK_FILTERS.some((filter) => filter.id === searchParams.get("track"))
    ? searchParams.get("track")!
    : "all";

  const courses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return BUILTIN_MODULES.filter((course) => {
      const isSpecialization = SPECIALIZATION_IDS.has(course.id);
      const matchesTrack = activeTrack === "all" || (activeTrack === "specialization" ? isSpecialization : !isSpecialization);
      const matchesQuery = !normalizedQuery || `${course.title} ${course.description}`.toLowerCase().includes(normalizedQuery);
      return matchesTrack && matchesQuery;
    });
  }, [activeTrack, query]);

  const updateParam = (key: string, value: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  };

  const counts = {
    all: BUILTIN_MODULES.length,
    core: BUILTIN_MODULES.length - SPECIALIZATION_IDS.size,
    specialization: SPECIALIZATION_IDS.size,
  };

  return (
    <section id="courses" className="scroll-mt-24 border-y border-border/70 bg-card/20">
      <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:py-20">
        <div className="mx-auto max-w-2xl text-center">
          <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-primary">Explore the academy</span>
          <h2 className="mt-3 font-display text-3xl font-bold sm:text-4xl">A learning library built for momentum</h2>
          <p className="mt-3 text-sm leading-6 text-muted-foreground sm:text-base">
            Search practical modules and specialist tracks. Every course opens into lessons, flashcards, case studies and a quiz.
          </p>
        </div>

        <div className="mt-10 grid gap-7 lg:grid-cols-[220px_minmax(0,1fr)] lg:gap-9">
          <aside className="h-fit rounded-2xl border border-border bg-card p-4 lg:sticky lg:top-28" aria-label="Learning library filters">
            <p className="px-2 text-[10px] font-bold uppercase tracking-[0.18em] text-muted-foreground">Browse by track</p>
            <div className="mt-3 flex gap-2 overflow-x-auto lg:flex-col lg:overflow-visible">
              {TRACK_FILTERS.map((filter) => {
                const selected = activeTrack === filter.id;
                return (
                  <button
                    key={filter.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => updateParam("track", filter.id === "all" ? "" : filter.id)}
                    className={`flex shrink-0 items-center justify-between gap-4 rounded-xl px-3 py-2.5 text-left text-xs transition-colors lg:w-full ${selected ? "bg-primary/15 text-primary ring-1 ring-primary/30" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}
                  >
                    <span>{filter.label}</span>
                    <span className={`rounded-md px-1.5 py-0.5 text-[10px] ${selected ? "bg-primary/15" : "bg-secondary"}`}>
                      {counts[filter.id]}
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-5 hidden rounded-xl border border-border/70 bg-secondary/30 p-3 lg:block">
              <p className="text-xs font-semibold">Learn by doing</p>
              <p className="mt-1 text-[11px] leading-5 text-muted-foreground">Turn each lesson into practice work you can show in a portfolio.</p>
              <Link to="/#curriculum" className="mt-2 inline-flex items-center gap-1 text-[11px] font-semibold text-primary">
                See the 12-week path <ArrowRight className="h-3 w-3" />
              </Link>
            </div>
          </aside>

          <div className="min-w-0">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <label className="relative block w-full sm:max-w-sm">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
                <input
                  type="search"
                  aria-label="Search learning library"
                  placeholder="Search courses and topics"
                  value={query}
                  onChange={(event) => updateParam("q", event.target.value)}
                  className="input-field h-11 w-full rounded-xl pl-10 pr-4"
                />
              </label>
              <p className="text-xs text-muted-foreground" aria-live="polite">
                Showing <span className="font-semibold text-foreground">{courses.length}</span> of {counts.all} learning tracks
              </p>
            </div>

            {courses.length > 0 ? (
              <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {courses.map((course, index) => (
                  <CatalogCard key={course.id} course={course} index={index} />
                ))}
              </div>
            ) : (
              <div className="mt-5 flex min-h-64 flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 text-center">
                <Search className="h-6 w-6 text-primary" aria-hidden="true" />
                <h3 className="mt-3 font-display text-lg font-semibold">No matching courses</h3>
                <p className="mt-1 text-sm text-muted-foreground">Try another search or browse every learning track.</p>
                <button
                  type="button"
                  onClick={() => setSearchParams({}, { replace: true })}
                  className="mt-4 rounded-lg border border-border px-4 py-2 text-xs font-medium hover:bg-secondary"
                >
                  Clear filters
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}

function CatalogCard({ course, index }: { course: CourseSection; index: number }) {
  const ArtworkIcon = ARTWORK[index % ARTWORK.length];
  const isSpecialization = SPECIALIZATION_IDS.has(course.id);

  return (
    <article className="group overflow-hidden rounded-2xl border border-border bg-card transition-all duration-200 hover:-translate-y-1 hover:border-primary/45 hover:shadow-xl hover:shadow-primary/5">
      <Link to={`/course/${course.id}`} className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
        <div
          className="relative flex h-36 items-center justify-center overflow-hidden border-b border-border/70"
          style={{ background: "radial-gradient(circle at 78% 18%, hsl(var(--primary) / 0.20), transparent 32%), linear-gradient(135deg, hsl(var(--secondary)), hsl(var(--card)))" }}
          aria-hidden="true"
        >
          <div className="absolute -left-7 -top-14 h-40 w-40 rounded-full border border-primary/15" />
          <div className="absolute -right-7 -bottom-16 h-40 w-40 rounded-full border border-primary/20" />
          <div className="absolute right-8 top-7 grid grid-cols-4 gap-2 opacity-45">
            {Array.from({ length: 12 }, (_, dot) => <span key={dot} className="h-1 w-1 rounded-full bg-primary" />)}
          </div>
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-primary/30 bg-background/70 text-primary shadow-lg shadow-primary/10 transition-transform duration-300 group-hover:scale-105">
            <ArtworkIcon className="h-8 w-8" strokeWidth={1.6} />
          </div>
          <span className="absolute left-4 top-4 rounded-full border border-border/80 bg-background/75 px-2.5 py-1 text-[9px] font-semibold uppercase tracking-[0.14em] text-muted-foreground backdrop-blur">
            {isSpecialization ? "Specialization" : "Core module"}
          </span>
          <span className="absolute bottom-3 right-4 font-display text-3xl font-bold text-foreground/10">{String(index + 1).padStart(2, "0")}</span>
        </div>

        <div className="flex min-h-52 flex-col p-5">
          <h3 className="font-display text-base font-semibold leading-snug group-hover:text-primary">{course.title}</h3>
          <p className="mt-2 line-clamp-2 min-h-10 text-xs leading-5 text-muted-foreground">{course.description}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            <ContentPill>{course.terms.length} flashcards</ContentPill>
            <ContentPill>{course.caseStudies.length} case studies</ContentPill>
            <ContentPill>{course.quiz.length} quiz questions</ContentPill>
          </div>
          <div className="mt-auto flex items-center justify-between border-t border-border/70 pt-4 mt-4 text-xs">
            <span className="font-medium text-primary">Open learning track</span>
            <ArrowRight className="h-4 w-4 text-primary transition-transform group-hover:translate-x-1" />
          </div>
        </div>
      </Link>
    </article>
  );
}

function ContentPill({ children }: { children: React.ReactNode }) {
  return <span className="rounded-md bg-secondary px-2 py-1 text-[10px] text-muted-foreground">{children}</span>;
}