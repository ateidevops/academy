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

/** The quiz step is complete at the pass mark, so a learner does not need a perfect score to finish. */
export function courseCompletion(section: CourseSection, p?: CourseProgress): number {
  if (!p) return 0;
  const notes = p.notesRead ? 1 : 0;
  const terms = section.terms.length ? Math.min(p.terms.length, section.terms.length) / section.terms.length : 1;
  const cases = section.caseStudies.length ? Math.min(p.cases.length, section.caseStudies.length) / section.caseStudies.length : 1;
  const quiz = section.quiz.length ? Math.min(1, p.quizBest / passScore(section.quiz.length)) : 1;
  return Math.round(((notes + terms + cases + quiz) / 4) * 100);
}
