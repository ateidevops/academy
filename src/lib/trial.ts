import { useCallback, useState } from "react";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import type { CourseProgress } from "@/lib/courseProgress";
import { emptyProgress } from "@/lib/courseProgress";
import { GOALS, LEVELS, TOPICS, type GoalId, type LevelId, type TopicId } from "@/lib/firstLessons";
import { weekOf, type StudyWeek } from "@/lib/studyWeek";

const ids = <T extends string>(list: readonly { id: T }[]) => z.enum(list.map((i) => i.id) as [T, ...T[]]);

/** What someone answers and does before they have an account. It waits in their browser until they join. */
const trialSchema = z.object({
  /** A random number for this browser. It counts people in Admin without saying who they are. */
  visit: z.string().uuid(),
  goal: ids<GoalId>(GOALS).optional(),
  level: ids<LevelId>(LEVELS).optional(),
  topic: ids<TopicId>(TOPICS).optional(),
  minutes: z.number().int().min(10).max(3000).optional(),
  /** The one course whose first lesson this visitor opened. */
  course: z.string().max(80).optional(),
  /** Set when the exercise is finished. */
  finishedAt: z.string().datetime().optional(),
  score: z.number().int().min(0).max(20).optional(),
  /** Flashcards of the course that the exercise showed. */
  cards: z.array(z.number().int().min(0).max(500)).max(20).optional(),
  seconds: z.number().int().min(0).max(36000).optional(),
});
export type Trial = z.infer<typeof trialSchema>;
export type Answers = Required<Pick<Trial, "goal" | "level" | "topic" | "minutes">>;

export const TRIAL_KEY = "academy-first-lesson";

export function parseTrial(value: unknown): Trial | null {
  const parsed = trialSchema.safeParse(value);
  return parsed.success ? parsed.data : null;
}

export function readTrial(): Trial | null {
  try {
    return parseTrial(JSON.parse(localStorage.getItem(TRIAL_KEY) ?? "null"));
  } catch {
    return null;
  }
}

export function clearTrial() {
  try {
    localStorage.removeItem(TRIAL_KEY);
  } catch {
    /* storage is blocked, so nothing was kept */
  }
}

export const hasAnswers = (t: Trial | null): t is Trial & Answers => Boolean(t?.goal && t.level && t.topic && t.minutes);

export function useTrial() {
  const [trial, setTrial] = useState<Trial>(() => readTrial() ?? { visit: crypto.randomUUID() });
  const update = useCallback((change: (t: Trial) => Partial<Trial>) => {
    setTrial((prev) => {
      const next = { ...prev, ...change(prev) };
      try {
        localStorage.setItem(TRIAL_KEY, JSON.stringify(next));
      } catch {
        /* storage is blocked: the answers last until the page closes */
      }
      return next;
    });
  }, []);
  return [trial, update] as const;
}

/** user_state key for the learner's answers and weekly goal. */
export const PLAN_KEY = "cmo-onboarding";

export interface Plan extends Answers {
  /** The account it belongs to, because the browser keeps a copy after signing out. */
  member: string;
  course?: string;
}

export const planFrom = (t: Trial & Answers, member: string, course: string | undefined): Plan => ({ goal: t.goal, level: t.level, topic: t.topic, minutes: t.minutes, member, course });

/** Adds the first lesson to the learner's progress without taking anything away from it. */
export function addTrialProgress(progress: Record<string, CourseProgress>, t: Trial): Record<string, CourseProgress> {
  if (!t.course || !t.finishedAt) return progress;
  const mine = progress[t.course] ?? emptyProgress();
  return { ...progress, [t.course]: { ...mine, terms: [...new Set([...mine.terms, ...(t.cards ?? [])])], startedAt: mine.startedAt ?? t.finishedAt } };
}

/** The time spent on the first lesson counts towards the weekly goal when it was this week. */
export function addTrialTime(week: StudyWeek, t: Trial, now = new Date()): StudyWeek {
  const current = weekOf(now);
  if (!t.finishedAt || !t.seconds || weekOf(new Date(t.finishedAt)) !== current) return week;
  return { ...week, week: current, seconds: (week.week === current ? week.seconds : 0) + t.seconds };
}

export const TRIAL_STEPS = ["opened", "goal", "level", "topic", "time", "lesson", "finished", "joined"] as const;
export type TrialStep = (typeof TRIAL_STEPS)[number];

const sent = new Set<string>();

/** Counts that this visitor reached a step. It never holds up the page, and the database counts each step once a visitor. */
export function trackTrialStep(visit: string, step: TrialStep) {
  if (sent.has(`${visit} ${step}`)) return;
  sent.add(`${visit} ${step}`);
  void Promise.resolve(supabase.rpc("record_trial_step", { _visit: visit, _step: step })).catch(() => undefined);
}

export async function fetchTrialFunnel(): Promise<{ step: TrialStep; people: number }[]> {
  const { data, error } = await supabase.rpc("get_trial_funnel");
  if (error) throw new Error(error.message);
  return TRIAL_STEPS.map((step) => ({ step, people: Number(data.find((r) => r.step === step)?.people ?? 0) }));
}
