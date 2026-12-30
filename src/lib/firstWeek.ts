import { countDone, courseCompletion, emptyProgress, type CourseProgress } from "@/lib/courseProgress";
import { cardMinutes, CASE_MINUTES, lessonStepMinutes, type LearningItem } from "@/lib/learningItems";
import { lessonVideo } from "@/lib/lessonVideos";
import { passScore } from "@/lib/passMark";
import type { CourseSection } from "@/lib/specializationCourses";

export interface FirstStep {
  id: string;
  label: string;
  detail: string;
  href: string;
  done: boolean;
}

/** The way from a learner's first course to its certificate, as a short list. */
export function firstSteps(course: CourseSection, p: CourseProgress = emptyProgress()): FirstStep[] {
  const at = (step: string) => `/course/${course.id}?step=${step}`;
  const cards = countDone(p.terms, course.terms.length);
  const cases = countDone(p.cases, course.caseStudies.length);
  const nextCase = course.caseStudies.findIndex((_, i) => !p.cases.includes(i));
  const needed = passScore(course.quiz.length);
  const steps: FirstStep[] = [
    { id: "begin", label: "Begin your first course", detail: course.title, href: `/course/${course.id}`, done: Boolean(p.startedAt) },
    { id: "lesson", label: lessonVideo(course.id) ? "Watch the video and read the lesson" : "Read the lesson", detail: `${lessonStepMinutes(course)} minutes`, href: at("lesson"), done: p.notesRead },
  ];
  if (course.terms.length > 0) steps.push({ id: "cards", label: "Turn the flashcards", detail: `${cards} of ${course.terms.length} turned, ${cardMinutes(course.terms.length)} minutes`, href: at("flashcards"), done: cards >= course.terms.length });
  if (course.caseStudies.length > 0) steps.push({ id: "cases", label: "Read the case studies", detail: `${cases} of ${course.caseStudies.length} read, ${course.caseStudies.length * CASE_MINUTES} minutes`, href: at(`case-${Math.max(0, nextCase) + 1}`), done: cases >= course.caseStudies.length });
  if (course.quiz.length > 0) steps.push({ id: "quiz", label: "Pass the quiz", detail: `Get ${needed} of ${course.quiz.length} right. You can retake it.`, href: at("quiz"), done: p.quizBest >= needed });
  steps.push({ id: "certificate", label: "Get your first certificate", detail: courseCompletion(course, p) >= 100 ? "It's ready for you" : "Opens when the steps above are done", href: `/course/${course.id}#certificate`, done: false });
  return steps;
}

/** The course the list is about: a finished one that still needs its certificate, or else the learner's next course. */
export const firstCourse = (courses: LearningItem[], next?: LearningItem) => courses.find((c) => c.pct >= 100) ?? (next?.kind === "course" ? next : undefined);

const WEEK_MS = 7 * 864e5;
export const inFirstWeek = (joined: string | undefined, now = Date.now()) => Boolean(joined) && now - Date.parse(joined!) < WEEK_MS;
