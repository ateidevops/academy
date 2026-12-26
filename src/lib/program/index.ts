import { FLAGSHIP_WEEKS } from "@/lib/flagshipCurriculum";
import { PHASE_1 } from "./phase1";
import { PHASE_2 } from "./phase2";
import { PHASE_3 } from "./phase3";
import { PHASE_4 } from "./phase4";
import type { ProgramWeek, WeekContent } from "./types";

export type { ProgramLesson, ProgramQuestion, ProgramWeek } from "./types";

const CONTENT = new Map<number, WeekContent>([...PHASE_1, ...PHASE_2, ...PHASE_3, ...PHASE_4].map((w) => [w.week, w]));

/** The 12-week program: the published outline joined to its lessons, project and quiz. */
export const PROGRAM_WEEKS: ProgramWeek[] = FLAGSHIP_WEEKS.map((outline) => {
  const content = CONTENT.get(outline.week);
  if (!content) throw new Error(`Week ${outline.week} has no content`);
  return { ...outline, ...content };
});
