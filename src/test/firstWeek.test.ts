import { describe, expect, it } from "vitest";
import { emptyProgress } from "@/lib/courseProgress";
import { firstCourse, firstSteps, inFirstWeek } from "@/lib/firstWeek";
import type { LearningItem } from "@/lib/learningItems";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { passScore } from "@/lib/passMark";
import { addStudyTime, markReached, weekStreak } from "@/lib/studyWeek";
import { addTrialTime } from "@/lib/trial";

const course = BUILTIN_MODULES.find((m) => m.id === "social-media")!;
const done = (p = emptyProgress()) => firstSteps(course, p).filter((s) => s.done).map((s) => s.id);

describe("the first week list", () => {
  it("follows what the learner has done", () => {
    expect(done()).toEqual([]);
    expect(done({ ...emptyProgress(), startedAt: "2026-12-30", terms: [4] })).toEqual(["begin"]);
    const all = { ...emptyProgress(), startedAt: "2026-12-30", notesRead: true, terms: course.terms.map((_, i) => i), cases: course.caseStudies.map((_, i) => i), quizBest: passScore(course.quiz.length) };
    expect(done(all)).toEqual(["begin", "lesson", "cards", "cases", "quiz"]);
    expect(firstSteps(course, all).at(-1)).toMatchObject({ detail: "It's ready for you", href: "/course/social-media#certificate" });
  });

  it("opens the first case study that wasn't read", () => {
    expect(firstSteps(course, { ...emptyProgress(), cases: [0, 2] }).find((s) => s.id === "cases")!.href).toBe("/course/social-media?step=case-2");
  });

  it("is about a finished course without a certificate first, and never the program", () => {
    const item = (id: string, pct: number, kind = "course") => ({ id, pct, kind }) as LearningItem;
    expect(firstCourse([item("a", 20), item("b", 100)], item("a", 20))?.id).toBe("b");
    expect(firstCourse([item("a", 20)], item("a", 20))?.id).toBe("a");
    expect(firstCourse([item("a", 20)], item("p", 5, "program"))).toBeUndefined();
  });

  it("is called the first week for seven days", () => {
    const now = Date.parse("2026-12-30T00:00:00Z");
    expect(inFirstWeek("2026-12-24T00:00:00Z", now)).toBe(true);
    expect(inFirstWeek("2026-12-22T00:00:00Z", now)).toBe(false);
    expect(inFirstWeek(undefined, now)).toBe(false);
  });
});

describe("the weekly streak", () => {
  const thursday = new Date(2026, 11, 31);
  const w = (...reached: string[]) => ({ week: "2026-12-28", seconds: 0, reached });

  it("counts weeks in a row, and this week can't break it yet", () => {
    expect(weekStreak(w(), thursday)).toEqual({ weeks: 0, thisWeek: false });
    expect(weekStreak(w("2026-12-14", "2026-12-21"), thursday)).toEqual({ weeks: 2, thisWeek: false });
    expect(weekStreak(w("2026-12-14", "2026-12-21", "2026-12-28"), thursday)).toEqual({ weeks: 3, thisWeek: true });
    expect(weekStreak(w("2026-12-14"), thursday).weeks).toBe(0);
    expect(weekStreak(w("2026-12-28", "2027-01-04"), new Date(2027, 0, 10)).weeks).toBe(2);
  });

  it("remembers a week when its goal is met, and keeps it in later weeks", () => {
    const before = addStudyTime({ week: "2026-12-28", seconds: 1780 }, 10, 30, thursday);
    expect(before.reached).toBeUndefined();
    const met = addStudyTime(before, 10, 30, thursday);
    expect(met.reached).toEqual(["2026-12-28"]);
    expect(addStudyTime(met, 10, 240, thursday).reached).toEqual(["2026-12-28"]);
    expect(addStudyTime(met, 10, 30, new Date(2027, 0, 5))).toEqual({ week: "2027-01-04", seconds: 10, reached: ["2026-12-28"] });
  });

  it("counts a goal that is lowered to what was studied, but not last week's time", () => {
    const studied = { week: "2026-12-28", seconds: 1800 };
    expect(markReached(studied, 60, thursday)).toBe(studied);
    expect(markReached(studied, 30, thursday).reached).toEqual(["2026-12-28"]);
    expect(markReached(studied, 30, new Date(2027, 0, 5))).toBe(studied);
  });

  it("survives a first lesson being added", () => {
    const trial = { visit: "3f0c1a52-7f0e-4d5c-9a51-0a4f6f0b7c11", finishedAt: new Date(2026, 11, 31, 9).toISOString(), seconds: 60 };
    expect(addTrialTime({ week: "2026-12-21", seconds: 5, reached: ["2026-12-21"] }, trial, thursday)).toEqual({ week: "2026-12-28", seconds: 60, reached: ["2026-12-21"] });
  });
});
