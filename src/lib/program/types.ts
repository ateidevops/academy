import type { CurriculumWeek } from "@/lib/flagshipCurriculum";

export interface ProgramLesson {
  title: string;
  minutes: number;
  /** Markdown. */
  body: string;
}

export interface ProgramQuestion {
  q: string;
  options: string[];
  correct: number;
  /** Shown once the learner has passed. */
  why: string;
  /** Index of the lesson that covers it, so a wrong answer can point back to it. */
  lesson: number;
}

export interface WeekContent {
  week: number;
  outcomes: string[];
  lessons: ProgramLesson[];
  project: {
    title: string;
    steps: string[];
    /** What a good submission looks like. The learner checks their work against this. */
    checklist: string[];
  };
  quiz: ProgramQuestion[];
  /** Library courses (module ids) that go deeper on this week's topic. */
  goDeeper: string[];
}

export type ProgramWeek = CurriculumWeek & WeekContent;
