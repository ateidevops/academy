import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { courseProblem, emptyCourse, slugify, tidyCourse, toCsv, type Person } from "@/lib/admin";
import { courseCompletion } from "@/lib/courseProgress";
import { BUILTIN_MODULES, mergeCourses } from "@/lib/moduleRegistry";
import { isQuiet } from "@/lib/peopleStats";

const first = BUILTIN_MODULES[0];
const custom = { ...emptyCourse(), id: "email", title: "Email", description: "d", notes: "n" };

describe("saved courses", () => {
  it("edits, hides and adds courses on top of the built-in ones", () => {
    const list = mergeCourses([
      { id: first.id, content: { ...first, title: "Renamed" }, hidden: false },
      { id: BUILTIN_MODULES[1].id, content: null, hidden: true },
      { id: "email", content: custom, hidden: false },
    ]);
    expect(list).toHaveLength(BUILTIN_MODULES.length + 1);
    expect(list[0]).toMatchObject({ kind: "edited", hidden: false, course: { title: "Renamed" } });
    expect(list[1]).toMatchObject({ kind: "builtin", hidden: true });
    expect(list[list.length - 1]).toMatchObject({ kind: "custom", course: { id: "email" } });
  });

  it("falls back to the built-in course when a saved row can't be read", () => {
    const list = mergeCourses([
      { id: first.id, content: { title: "Broken" }, hidden: false },
      { id: "email", content: { ...custom, quiz: [{ q: "?", options: ["a", "b"], correct: 5 }] }, hidden: false },
    ]);
    expect(list).toHaveLength(BUILTIN_MODULES.length);
    expect(list[0].course).toEqual(first);
  });

  it("accepts every built-in course in the editor", () => {
    for (const m of BUILTIN_MODULES) expect(courseProblem(tidyCourse(m))).toBeUndefined();
  });

  it("drops blank cards, and names what is missing", () => {
    const blank = { question: " ", answer: "" };
    expect(tidyCourse({ ...custom, terms: [blank, { question: "a", answer: "b" }] }).terms).toHaveLength(1);
    expect(courseProblem({ ...custom, terms: [{ question: "a", answer: "" }] })).toContain("flashcard 1");
    expect(courseProblem({ ...custom, quiz: [{ q: "?", options: ["Yes", "yes "], correct: 0 }] })).toContain("same answer");
    expect(courseProblem({ ...custom, notes: "" })).toBe("Write the lesson.");
  });

  it("makes addresses the database accepts", () => {
    expect(slugify("  Email & SMS: Part 2! ")).toBe("email-sms-part-2");
    expect(slugify(`${"a".repeat(47)} b`)).toBe("a".repeat(47));
  });

  it("ignores progress marks from a longer version of a course", () => {
    const short = { ...custom, terms: [{ question: "a", answer: "b" }, { question: "c", answer: "d" }] };
    const progress = { notesRead: true, terms: [0, 7], cases: [], quizBest: 0, quizTotal: 0 };
    expect(courseCompletion(short, progress)).toBeLessThan(100);
    expect(courseCompletion(short, { ...progress, terms: [0, 1, 7] })).toBe(100);
  });
});

describe("learner list", () => {
  it("quotes cells and disarms formulas in the download", () => {
    expect(toCsv([["=1+1", 'Say "hi"', 3]])).toBe(`"'=1+1","Say ""hi""","3"`);
  });

  it("calls a learner quiet after two weeks without studying", () => {
    const now = Date.parse("2026-12-27T00:00:00Z");
    const person: Person = { id: "a", name: "", email: "", joined: "2026-12-01T00:00:00Z", confirmed: true, reminded: null, suspended: false, role: "student", lastActive: null, progress: null, quizzes: null, programWeeks: 0 };
    expect(isQuiet(person, now)).toBe(true);
    expect(isQuiet({ ...person, lastActive: "2026-12-26T00:00:00Z" }, now)).toBe(false);
    expect(isQuiet({ ...person, role: "admin" }, now)).toBe(false);
  });
});
