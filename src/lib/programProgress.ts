import type { ProgramWeek } from "@/lib/program";
import { passScore } from "@/lib/passMark";

/** user_state key that holds a learner's progress through the 12-week program. */
export const PROGRAM_STATE_KEY = "atei-program";

export interface WeekProgress {
  /** Indexes of the lessons marked as done. */
  lessons: number[];
  project?: { link: string; notes: string; checked: number[]; submittedAt?: string };
  quizBest: number;
}

/** Keyed by week number. */
export type ProgramProgress = Record<string, WeekProgress>;

export const emptyWeek = (): WeekProgress => ({ lessons: [], quizBest: 0 });

export function weekParts(week: ProgramWeek, p: WeekProgress = emptyWeek()) {
  return {
    lessonsDone: Math.min(new Set(p.lessons).size, week.lessons.length),
    projectDone: Boolean(p.project?.submittedAt),
    quizPassed: p.quizBest >= passScore(week.quiz.length),
  };
}

/** Each lesson, the project and the quiz count as one step. */
export function weekCompletion(week: ProgramWeek, p?: WeekProgress): number {
  const { lessonsDone, projectDone, quizPassed } = weekParts(week, p);
  return Math.round(((lessonsDone + Number(projectDone) + Number(quizPassed)) / (week.lessons.length + 2)) * 100);
}

export function programCompletion(weeks: ProgramWeek[], progress: ProgramProgress) {
  const weeksDone = weeks.filter((w) => weekCompletion(w, progress[w.week]) === 100).length;
  const pct = weeksDone === weeks.length ? 100 : Math.min(99, Math.round(weeks.reduce((a, w) => a + weekCompletion(w, progress[w.week]), 0) / weeks.length));
  const next = weeks.find((w) => weekCompletion(w, progress[w.week]) < 100);
  return { weeksDone, pct, next };
}

export function isWebLink(value: string): boolean {
  try {
    const url = new URL(value.trim());
    return (url.protocol === "https:" || url.protocol === "http:") && url.hostname.includes(".");
  } catch {
    return false;
  }
}
