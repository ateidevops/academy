import type { CourseSection } from "@/lib/specializationCourses";
import { passScore } from "@/lib/passMark";

/** user_state key that holds progress through the library courses, keyed by course id. */
export const COURSE_STATE_KEY = "cmo-kc-progress";

export interface CourseProgress {
  notesRead: boolean;
  terms: number[];
  cases: number[];
  quizBest: number;
  quizTotal: number;
  startedAt?: string;
  completedAt?: string;
}

export const emptyProgress = (): CourseProgress => ({ notesRead: false, terms: [], cases: [], quizBest: 0, quizTotal: 0 });

/** How many of the first `total` items are done. Marks left over from a longer version of the course do not count, as in the database. */
export const countDone = (done: number[], total: number) => new Set(done.filter((i) => i >= 0 && i < total)).size;

/** The quiz step is complete at the pass mark, so a learner does not need a perfect score to finish. */
export function courseCompletion(section: CourseSection, p?: CourseProgress): number {
  if (!p) return 0;
  const notes = p.notesRead ? 1 : 0;
  const terms = section.terms.length ? countDone(p.terms, section.terms.length) / section.terms.length : 1;
  const cases = section.caseStudies.length ? countDone(p.cases, section.caseStudies.length) / section.caseStudies.length : 1;
  const quiz = section.quiz.length ? Math.min(1, p.quizBest / passScore(section.quiz.length)) : 1;
  return Math.round(((notes + terms + cases + quiz) / 4) * 100);
}
