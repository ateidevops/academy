/** user_state key for the study time of the current week, and the weeks in which the goal was reached. */
export const STUDY_WEEK_KEY = "cmo-study-week";
export const STUDY_TICK_SECONDS = 10;
const KEEP_WEEKS = 260;

export interface StudyWeek {
  /** The Monday the week began, as YYYY-MM-DD. */
  week: string;
  seconds: number;
  /** The Mondays of the weeks in which the goal was reached. A later change of goal doesn't take one away. */
  reached?: string[];
}

export const NO_STUDY: StudyWeek = { week: "", seconds: 0 };

/** The Monday of that day's week, by the learner's own clock. */
export function weekOf(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7));
  return [monday.getFullYear(), monday.getMonth() + 1, monday.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** Remembers this week once its study time meets the goal, in minutes. */
export function markReached(w: StudyWeek, goal: number | undefined, now = new Date()): StudyWeek {
  const reached = w.reached ?? [];
  if (!goal || w.week !== weekOf(now) || w.seconds < goal * 60 || reached.includes(w.week)) return w;
  return { ...w, reached: [...reached, w.week].slice(-KEEP_WEEKS) };
}

/** Adds time to this week. A new week starts from zero. */
export function addStudyTime(prev: StudyWeek, seconds: number, goal?: number, now = new Date()): StudyWeek {
  const week = weekOf(now);
  return markReached({ ...prev, week, seconds: (prev.week === week ? prev.seconds : 0) + seconds }, goal, now);
}

export const minutesThisWeek = (w: StudyWeek, now = new Date()) => (w.week === weekOf(now) ? Math.floor(w.seconds / 60) : 0);

/** How many weeks in a row the goal was reached. The current week adds to it but can't break it before it ends. */
export function weekStreak(w: StudyWeek, now = new Date()): { weeks: number; thisWeek: boolean } {
  const reached = new Set(w.reached);
  const weeksAgo = (n: number) => weekOf(new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7 * n));
  const thisWeek = reached.has(weeksAgo(0));
  let weeks = thisWeek ? 1 : 0;
  for (let n = 1; reached.has(weeksAgo(n)); n += 1) weeks += 1;
  return { weeks, thisWeek };
}
