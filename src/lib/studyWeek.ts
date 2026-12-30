/** user_state key for the study time of the current week. */
export const STUDY_WEEK_KEY = "cmo-study-week";
export const STUDY_TICK_SECONDS = 10;

export interface StudyWeek {
  /** The Monday the week began, as YYYY-MM-DD. */
  week: string;
  seconds: number;
}

export const NO_STUDY: StudyWeek = { week: "", seconds: 0 };

/** The Monday of that day's week, by the learner's own clock. */
export function weekOf(date: Date): string {
  const monday = new Date(date.getFullYear(), date.getMonth(), date.getDate() - ((date.getDay() + 6) % 7));
  return [monday.getFullYear(), monday.getMonth() + 1, monday.getDate()].map((n) => String(n).padStart(2, "0")).join("-");
}

/** Adds time to this week. A new week starts from zero. */
export function addStudyTime(prev: StudyWeek, seconds: number, now = new Date()): StudyWeek {
  const week = weekOf(now);
  return { week, seconds: (prev.week === week ? prev.seconds : 0) + seconds };
}

export const minutesThisWeek = (w: StudyWeek, now = new Date()) => (w.week === weekOf(now) ? Math.floor(w.seconds / 60) : 0);
