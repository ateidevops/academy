import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { askAcademy } from "@/lib/askAcademy";
import { buildItems, formatMinutes, timeLeft } from "@/lib/learningItems";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { PROGRAM_WEEKS } from "@/lib/program";

const ask = (q: string) => askAcademy(q, BUILTIN_MODULES, PROGRAM_WEEKS);

describe("asking the academy", () => {
  it.each([
    ["What is SEO?", /^What is SEO\?/],
    ["what is a marketing funnel", /funnel/i],
    ["What is marketing?", /marketing/i],
  ])("answers %s from the flashcards", (question, expected) => {
    expect(ask(question).answers[0].question).toMatch(expected);
  });

  it("points a topic to the course that teaches it", () => {
    expect(ask("How do I work with influencers?").courseIds[0]).toBe("influencer-marketing");
  });

  it("gives no answer when the lessons don't cover it", () => {
    expect(ask("how do I bake sourdough")).toEqual({ answers: [], courseIds: [], lessons: [] });
    expect(ask("???")).toEqual({ answers: [], courseIds: [], lessons: [] });
  });
});

describe("learning items", () => {
  const items = buildItems({
    modules: BUILTIN_MODULES,
    weeks: PROGRAM_WEEKS,
    courseProgress: { fundamentals: { notesRead: true, terms: [], cases: [], quizBest: 0, quizTotal: 0, startedAt: "2026-12-01" } },
    programProgress: {},
    certificates: [],
    projectsApproved: false,
  });

  it("lists the program, every course and every week once", () => {
    expect(new Set(items.all.map((i) => i.id)).size).toBe(1 + BUILTIN_MODULES.length + PROGRAM_WEEKS.length);
  });

  it("shows progress and the time that is left", () => {
    const course = items.courses[0];
    expect([course.pct, course.started]).toEqual([25, true]);
    expect(timeLeft(course)).toBe(formatMinutes(Math.round(course.minutes * 0.75)));
    expect([formatMinutes(45), formatMinutes(62), formatMinutes(100)]).toEqual(["45 minutes", "1 hour", "1.5 hours"]);
  });
});
