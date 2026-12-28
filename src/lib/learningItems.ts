import { lessonVideo } from "@/lib/lessonVideos";
import type { CertificateRow } from "@/lib/certificates";
import { PROGRAM_CERTIFICATE_ID } from "@/lib/certificateCatalog";
import { CORE_SECTIONS } from "@/lib/coreSections";
import { courseCompletion, type CourseProgress } from "@/lib/courseProgress";
import type { ProgramWeek } from "@/lib/program";
import { programCompletion, weekCompletion, type ProgramProgress } from "@/lib/programProgress";
import type { CourseSection } from "@/lib/specializationCourses";

export type ItemKind = "course" | "program" | "week";

/** Anything a learner can open, save for later or put in a playlist. */
export interface LearningItem {
  id: string;
  kind: ItemKind;
  title: string;
  description: string;
  href: string;
  minutes: number;
  pct: number;
  started: boolean;
  tag: string;
  week?: number;
  completedAt?: string;
  certificate?: CertificateRow;
  /** The program is finished, but the academy still has to approve some of its projects. */
  awaitingReview?: boolean;
}

const CORE_IDS = new Set(CORE_SECTIONS.map((s) => s.id));
const WORDS_PER_MINUTE = 180;

export const lessonMinutes = (notes: string) => Math.max(1, Math.round(notes.split(/\s+/).length / WORDS_PER_MINUTE));
export const cardMinutes = (count: number) => Math.ceil(count / 2);
export const CASE_MINUTES = 3;
const VIDEO_MINUTES = 2;

/** The lesson step: its video, where there is one, and the reading. */
export const lessonStepMinutes = (c: CourseSection) => (lessonVideo(c.id) ? VIDEO_MINUTES : 0) + lessonMinutes(c.notes);

/** The lesson step, half a minute a flashcard, three minutes a case study and a minute a question. */
export const courseMinutes = (c: CourseSection) =>
  lessonStepMinutes(c) + cardMinutes(c.terms.length) + c.caseStudies.length * CASE_MINUTES + c.quiz.length;

const weekMinutes = (w: ProgramWeek) => w.lessons.reduce((a, l) => a + l.minutes, 0) + w.quiz.length;

export function formatMinutes(minutes: number): string {
  if (minutes < 60) return `${minutes} minutes`;
  const hours = Math.round(minutes / 30) / 2;
  return hours === 1 ? "1 hour" : `${hours} hours`;
}

export const timeLeft = (item: LearningItem) => formatMinutes(Math.max(1, Math.round((item.minutes * (100 - item.pct)) / 100)));

export function buildItems(args: {
  modules: CourseSection[];
  weeks: ProgramWeek[];
  courseProgress: Record<string, CourseProgress>;
  programProgress: ProgramProgress;
  certificates: CertificateRow[];
  projectsApproved: boolean;
}) {
  const { modules, weeks, courseProgress, programProgress } = args;
  const certificateFor = (id: string) => args.certificates.find((c) => c.catalog_id === id && !c.revoked_at);

  const courses = modules.map<LearningItem>((m) => {
    const p = courseProgress[m.id];
    const pct = courseCompletion(m, p);
    return {
      id: m.id,
      kind: "course",
      title: m.title,
      description: m.description,
      href: `/course/${m.id}`,
      minutes: courseMinutes(m),
      pct,
      started: pct > 0 || Boolean(p?.startedAt),
      tag: CORE_IDS.has(m.id) ? "Core" : "Specialization",
      completedAt: p?.completedAt,
      certificate: certificateFor(m.id),
    };
  });

  const exercises = weeks.map<LearningItem>((w) => {
    const pct = weekCompletion(w, programProgress[w.week]);
    return {
      id: `week-${w.week}`,
      kind: "week",
      title: w.project.title,
      description: w.title,
      href: `/program/week/${w.week}#project`,
      minutes: weekMinutes(w),
      pct,
      started: pct > 0,
      tag: "12-week program",
      week: w.week,
    };
  });

  const { pct } = programCompletion(weeks, programProgress);
  const programCertificate = certificateFor(PROGRAM_CERTIFICATE_ID);
  const program: LearningItem = {
    id: PROGRAM_CERTIFICATE_ID,
    kind: "program",
    title: "Digital Marketing and Advertising Program",
    description: `${weeks.length} weeks of lessons, projects and quizzes`,
    href: "/program",
    minutes: exercises.reduce((a, e) => a + e.minutes, 0),
    pct,
    started: pct > 0,
    tag: "12-week program",
    certificate: programCertificate,
    awaitingReview: pct >= 100 && !programCertificate && !args.projectsApproved,
  };

  return { courses, exercises, program, all: [program, ...courses, ...exercises] };
}
