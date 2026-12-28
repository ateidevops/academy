import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/integrations/supabase/client", () => ({ supabase: {} }));

import { courseProblem } from "@/lib/admin";
import { courseCompletion, emptyProgress } from "@/lib/courseProgress";
import { CERTIFICATE_CATALOG } from "@/lib/certificateCatalog";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { passScore } from "@/lib/passMark";
import { PROGRAM_WEEKS } from "@/lib/program";
import { isWebLink, programCompletion, weekCompletion, type ProgramProgress, type WeekProgress } from "@/lib/programProgress";

const finishedWeek = (quizBest = 4): WeekProgress => ({
  lessons: [0, 1, 2],
  project: { link: "https://example.com/work", notes: "", checked: [0, 1, 2, 3], submittedAt: "2026-12-24T00:00:00Z" },
  quizBest,
});

describe("certificate catalog", () => {
  const migrations = readdirSync("supabase/migrations").sort().map((f) => readFileSync(`supabase/migrations/${f}`, "utf8")).join("\n");
  const setup = readFileSync("supabase/setup.sql", "utf8");

  it.each([["the database migrations", migrations], ["setup.sql", setup]])("matches the rows seeded in %s", (_, sql) => {
    const quote = (s: string) => `'${s.replace(/'/g, "''")}'`;
    for (const c of CERTIFICATE_CATALOG) {
      if (c.kind === "program") {
        // project_reviews.sql changed the line that is printed on the program certificate.
        expect(sql).toContain(`UPDATE public.certificate_catalog SET summary = ${quote(c.summary)} WHERE id = ${quote(c.id)};`);
        continue;
      }
      expect(sql).toContain(`(${[c.id, c.kind, c.title, c.summary].map(quote).join(", ")}, ${c.terms}, ${c.cases}, ${c.quiz})`);
    }
    expect(sql.match(/^ {2}\('.*', '(course|program)', /gm)).toHaveLength(CERTIFICATE_CATALOG.length);
  });
});

describe("built-in courses", () => {
  it.each(BUILTIN_MODULES.map((m) => [m.id, m] as const))("%s has no gaps the course editor would refuse", (_, course) => {
    expect(courseProblem(course)).toBeUndefined();
  });

  it("have different ids", () => {
    expect(new Set(BUILTIN_MODULES.map((m) => m.id)).size).toBe(BUILTIN_MODULES.length);
  });
});

describe("course completion", () => {
  const course = BUILTIN_MODULES[0];
  const done = { ...emptyProgress(), notesRead: true, terms: course.terms.map((_, i) => i), cases: course.caseStudies.map((_, i) => i) };

  it("is complete at the pass mark and not below it", () => {
    const pass = passScore(course.quiz.length);
    expect(courseCompletion(course, { ...done, quizBest: pass })).toBe(100);
    expect(courseCompletion(course, { ...done, quizBest: pass - 1 })).toBeLessThan(100);
  });
});

describe("12-week program", () => {
  it("has complete, valid content for every week", () => {
    expect(PROGRAM_WEEKS.map((w) => w.week)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const ids = new Set(BUILTIN_MODULES.map((m) => m.id));
    for (const w of PROGRAM_WEEKS) {
      expect(w.lessons).toHaveLength(3);
      expect(w.quiz).toHaveLength(5);
      expect(w.goDeeper.every((id) => ids.has(id))).toBe(true);
      for (const q of w.quiz) {
        expect(new Set(q.options).size).toBe(4);
        expect(q.options[q.correct]).toBeDefined();
        expect(w.lessons[q.lesson]).toBeDefined();
      }
    }
  });

  it("needs lessons, project and a passed quiz in every week", () => {
    const week = PROGRAM_WEEKS[0];
    expect(weekCompletion(week, finishedWeek())).toBe(100);
    expect(weekCompletion(week, finishedWeek(3))).toBe(80);
    expect(weekCompletion(week, { ...finishedWeek(), project: undefined })).toBe(80);

    const all: ProgramProgress = Object.fromEntries(PROGRAM_WEEKS.map((w) => [w.week, finishedWeek()]));
    expect(programCompletion(PROGRAM_WEEKS, all)).toMatchObject({ weeksDone: 12, pct: 100, next: undefined });
    const almost = programCompletion(PROGRAM_WEEKS, { ...all, 12: finishedWeek(3) });
    expect(almost.weeksDone).toBe(11);
    expect(almost.pct).toBeLessThan(100);
    expect(almost.next?.week).toBe(12);
  });

  it("only accepts web links for projects", () => {
    expect(isWebLink("https://drive.google.com/x")).toBe(true);
    expect(isWebLink("javascript:alert(1)")).toBe(false);
    expect(isWebLink("my work")).toBe(false);
  });
});
