import { useMemo, useState } from "react";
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
import { useModules } from "@/lib/moduleRegistry";
import { CORE_SECTIONS } from "@/lib/coreSections";

// New courses count as specializations, as in the learner area.
const CORE_IDS = new Set(CORE_SECTIONS.map((section) => section.id));
const ARTWORK = [BookOpen, Target, Megaphone, TrendingUp, Compass, PenTool, BarChart3, Users, Lightbulb, Search];

const PREVIEW_COUNT = 9;

const TRACK_FILTERS = [
  { id: "all", label: "All courses" },
  { id: "core", label: "Core modules" },
  { id: "specialization", label: "Specializations" },
] as const;

export default function LearningCatalog() {
  const { modules } = useModules();
  const [searchParams, setSearchParams] = useSearchParams();
  const query = searchParams.get("q") ?? "";
  const activeTrack = TRACK_FILTERS.some((filter) => filter.id === searchParams.get("track"))
    ? searchParams.get("track")!
    : "all";

  const courses = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return modules.filter((course) => {
      const isSpecialization = !CORE_IDS.has(course.id);
      const matchesTrack = activeTrack === "all" || (activeTrack === "specialization" ? isSpecialization : !isSpecialization);
      const matchesQuery = !normalizedQuery || `${course.title} ${course.description}`.toLowerCase().includes(normalizedQuery);
      return matchesTrack && matchesQuery;
    });
  }, [modules, activeTrack, query]);

  const updateParam = (key: string, value: string) => {
    setSearchParams((previous) => {
      const next = new URLSearchParams(previous);
      if (value) next.set(key, value);
      else next.delete(key);
      return next;
    }, { replace: true });
  };

  const [showAll, setShowAll] = useState(false);
  const isFiltered = Boolean(query) || activeTrack !== "all";
  const visible = showAll || isFiltered ? courses : courses.slice(0, PREVIEW_COUNT);

  const counts = {
    all: modules.length,
    core: modules.filter((m) => CORE_IDS.has(m.id)).length,
    specialization: modules.filter((m) => !CORE_IDS.has(m.id)).length,
  };

  return (
    <section id="courses" className="scroll-mt-24">
      <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:py-24">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2 className="font-display text-4xl font-extrabold leading-[1.02] sm:text-5xl">Pick a course. Make something by Friday.</h2>
            <p className="mt-4 text-base leading-7 text-muted-foreground">
              Every course opens into lessons, flashcards, brand case studies and a quiz, so you always have a next step.
            </p>
          </div>
          <label className="relative block w-full lg:max-w-xs">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search courses"
              placeholder="Search courses and topics"
              value={query}
              onChange={(event) => updateParam("q", event.target.value)}
              className="h-12 w-full rounded-full bg-card pl-11 pr-4 text-sm pop-sm placeholder:text-muted-foreground focus:outline-none"
            />
          </label>
        </div>

        <div className="mt-10 flex flex-wrap items-center gap-2.5" role="group" aria-label="Filter courses">
          {TRACK_FILTERS.map((filter) => {
            const selected = activeTrack === filter.id;
            return (
              <button
                key={filter.id}
                type="button"
                aria-pressed={selected}
                onClick={() => updateParam("track", filter.id === "all" ? "" : filter.id)}
                className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold pop-sm transition-colors ${selected ? "bg-ink text-background" : "bg-card hover:bg-secondary"}`}
              >
                {filter.label}
                <span className={`rounded-full px-2 py-0.5 text-[11px] ${selected ? "bg-pop-yellow text-ink" : "bg-secondary"}`}>{counts[filter.id]}</span>
              </button>
            );
          })}
          <p className="ml-auto text-sm text-muted-foreground" aria-live="polite">
            Showing <span className="font-semibold text-foreground">{courses.length}</span> of {counts.all}
          </p>
        </div>

        {courses.length > 0 ? (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {visible.map((course, index) => (
              <CatalogCard key={course.id} course={course} index={index} />
            ))}
          </div>
        ) : null}
        {courses.length > visible.length && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={() => setShowAll(true)}
              className="rounded-full bg-card px-6 py-3 text-sm font-semibold pop pop-press"
            >
              Show all {courses.length} courses
            </button>
          </div>
        )}
        {courses.length > 0 ? null : (
          <div className="mt-8 flex min-h-64 flex-col items-center justify-center rounded-3xl border-2 border-dashed border-ink bg-card px-6 text-center">
            <h3 className="font-display text-xl font-bold">No course matches "{query}"</h3>
            <p className="mt-2 text-sm text-muted-foreground">Try a broader word like "social" or "brand", or clear the filters to see every course.</p>
            <button
              type="button"
              onClick={() => setSearchParams({}, { replace: true })}
              className="mt-5 rounded-full bg-card px-5 py-2.5 text-sm font-semibold pop-sm pop-press"
            >
              Clear filters
            </button>
          </div>
        )}
      </div>
    </section>
  );
}

const CARD_TONES = ["bg-pop-blue text-white", "bg-pop-yellow text-ink", "bg-pop-pink text-ink", "bg-pop-mint text-ink"];

function CatalogCard({ course, index }: { course: CourseSection; index: number }) {
  const ArtworkIcon = ARTWORK[index % ARTWORK.length];
  const isSpecialization = !CORE_IDS.has(course.id);
  const tone = CARD_TONES[index % CARD_TONES.length];

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl bg-card pop pop-press">
      <Link to={`/course/${course.id}`} className="flex h-full flex-col rounded-3xl">
        <div className={`relative flex h-32 items-end justify-between border-b-2 border-ink p-5 ${tone}`}>
          <span className="rounded-full bg-card px-3 py-1 text-xs font-semibold text-ink pop-sm">
            {isSpecialization ? "Specialization" : "Core module"}
          </span>
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-card text-ink pop-sm transition-transform duration-300 group-hover:-rotate-6">
            <ArtworkIcon className="h-8 w-8" strokeWidth={1.8} aria-hidden="true" />
          </span>
        </div>

        <div className="flex flex-1 flex-col p-6">
          <h3 className="font-display text-xl font-bold leading-snug">{course.title}</h3>
          <p className="mt-2 line-clamp-2 text-sm leading-6 text-muted-foreground">{course.description}</p>
          <p className="mt-5 text-xs text-muted-foreground">
            {course.terms.length} flashcards, {course.caseStudies.length} case studies, {course.quiz.length} quiz questions
          </p>
          <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-primary">
            Open course <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" aria-hidden="true" />
          </span>
        </div>
      </Link>
    </article>
  );
}
