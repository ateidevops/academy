import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen } from "@testing-library/react";
import { existsSync, readFileSync } from "node:fs";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { nextItem } from "@/components/learn/NextUp";
import { emptyProgress } from "@/lib/courseProgress";
import { EXERCISES, GOALS, LEVELS, recommendCourse, TOPICS } from "@/lib/firstLessons";
import type { LearningItem } from "@/lib/learningItems";
import { lessonVideo } from "@/lib/lessonVideos";
import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { addStudyTime, minutesThisWeek, weekOf } from "@/lib/studyWeek";
import { addTrialProgress, addTrialTime, parseTrial, readTrial, TRIAL_KEY, TRIAL_STEPS } from "@/lib/trial";
import Start, { captionText } from "@/pages/Start";

const { rpc, auth } = vi.hoisted(() => ({ rpc: vi.fn(), auth: { value: { user: null as unknown, loading: false } } }));
vi.mock("@/integrations/supabase/client", () => ({
  supabase: { rpc, from: () => ({ select: () => ({ order: async () => ({ data: [], error: null }) }) }) },
}));
vi.mock("@/hooks/useAuth", () => ({ useAuth: () => auth.value }));

const visit = "3f0c1a52-7f0e-4d5c-9a51-0a4f6f0b7c11";
const Address = () => <p>{useLocation().pathname + useLocation().search}</p>;
const open = (path = "/start") =>
  render(
    <QueryClientProvider client={new QueryClient()}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/start" element={<Start />} />
          <Route path="*" element={<Address />} />
        </Routes>
      </MemoryRouter>
    </QueryClientProvider>,
  );
const press = async (name: RegExp) => fireEvent.click(await screen.findByRole("button", { name }));

beforeEach(() => {
  localStorage.clear();
  rpc.mockReset().mockResolvedValue({ error: null });
  auth.value = { user: null, loading: false };
  window.scrollTo = vi.fn() as never;
});

describe("first lessons", () => {
  it("exist for every course that can be recommended", () => {
    for (const goal of GOALS) for (const level of LEVELS) for (const topic of TOPICS) {
      const course = recommendCourse(goal.id, level.id, topic.id, BUILTIN_MODULES)!;
      expect(EXERCISES[course.id], course.id).toHaveLength(3);
      expect(lessonVideo(course.id)).toBeDefined();
    }
  });

  it("ask answerable questions and name real flashcards", () => {
    for (const [id, questions] of Object.entries(EXERCISES)) {
      const terms = BUILTIN_MODULES.find((m) => m.id === id)!.terms.map((t) => t.question);
      for (const q of questions) {
        expect(q.options[q.correct]).toBeTruthy();
        if (q.card) expect(terms, id).toContain(q.card);
      }
      expect(questions.some((q) => q.card), id).toBe(true);
    }
  });

  it("fall back when the course is hidden", () => {
    const without = BUILTIN_MODULES.filter((m) => m.id !== "social-media");
    expect(recommendCourse("job", "new", "social", without)?.id).toBe("fundamentals");
    expect(recommendCourse("job", "new", "social", [])).toBeUndefined();
  });

  it("can be read instead of watched", () => {
    const text = captionText(readFileSync("public/videos/fundamentals.vtt", "utf8"));
    expect(text).toMatch(/^Two people sell juice/);
    expect(text).not.toContain("-->");
  });
});

describe("the way in", () => {
  it("goes from four questions through one lesson to the sign-up form", async () => {
    open();
    await press(/^Freelance/);
    await press(/I'm new/);
    await press(/Social media/);
    await press(/1 hour a week/);
    await press(/Start my first lesson/);
    await press(/Go to the questions/);
    for (const [i, q] of EXERCISES["social-media"].entries()) {
      fireEvent.click(screen.getByRole("button", { name: q.options[i === 0 ? 0 : q.correct] }));
      await press(/Next question|Finish the lesson/);
    }
    expect(screen.getByText(/You got 2 of 3 right/)).toBeInTheDocument();
    expect(readTrial()).toMatchObject({ goal: "freelance", level: "new", topic: "social", minutes: 60, course: "social-media", score: 2, cards: [4] });
    expect(rpc.mock.calls.map((c) => c[1]._step)).toEqual(TRIAL_STEPS.filter((s) => s !== "joined"));
    fireEvent.click(screen.getByRole("link", { name: "Save your progress" }));
    expect(screen.getByText("/auth?join=1")).toBeInTheDocument();
  });

  it("gives a visitor one lesson, not one for each set of answers", async () => {
    localStorage.setItem(TRIAL_KEY, JSON.stringify({ visit, goal: "job", level: "new", topic: "ads", minutes: 30, course: "social-media" }));
    open("/start?step=plan");
    expect(await screen.findByRole("link", { name: "Join free" })).toHaveAttribute("href", "/auth?join=1&next=%2Fcourse%2Fdigital-marketing");
    expect(screen.queryByRole("button", { name: /Start my first lesson/ })).not.toBeInTheDocument();
  });

  it("doesn't let anyone jump ahead of their answers", () => {
    open("/start?step=lesson");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("What do you want marketing skills for?");
  });

  it("takes members to the course and doesn't count them", async () => {
    auth.value = { user: { id: "1", email_confirmed_at: "2026-12-28" }, loading: false };
    localStorage.setItem(TRIAL_KEY, JSON.stringify({ visit, goal: "job", level: "some", topic: "data", minutes: 30 }));
    open();
    fireEvent.click(await screen.findByRole("link", { name: /Open the course/ }));
    expect(screen.getByText("/course/analytics-crm")).toBeInTheDocument();
    expect(rpc).not.toHaveBeenCalled();
  });
});

describe("carrying the first lesson over", () => {
  const trial = { visit, course: "social-media", finishedAt: "2026-12-30T07:00:00.000Z", cards: [4], seconds: 200 };

  it("adds to progress and never takes away", () => {
    const mine = { ...emptyProgress(), notesRead: true, terms: [1, 4], startedAt: "2026-12-01T00:00:00.000Z" };
    expect(addTrialProgress({ "social-media": mine }, trial)["social-media"]).toEqual({ ...mine });
    expect(addTrialProgress({}, trial)["social-media"]).toMatchObject({ notesRead: false, terms: [4], startedAt: trial.finishedAt });
    expect(addTrialProgress({}, { ...trial, finishedAt: undefined })).toEqual({});
  });

  it("counts its time only in the same week", () => {
    const wednesday = new Date("2026-12-30T08:00:00Z");
    expect(addTrialTime({ week: "2026-12-28", seconds: 100 }, trial, wednesday)).toEqual({ week: "2026-12-28", seconds: 300 });
    expect(addTrialTime({ week: "2026-12-28", seconds: 100 }, trial, new Date("2027-01-06T08:00:00Z")).seconds).toBe(100);
  });

  it("ignores data that isn't a first lesson", () => {
    for (const bad of [null, "x", {}, { visit: "1" }, { visit, goal: "rich" }, { visit, minutes: -5 }]) expect(parseTrial(bad)).toBeNull();
  });
});

describe("the week", () => {
  it("begins on Monday", () => {
    expect(weekOf(new Date(2026, 11, 28))).toBe("2026-12-28");
    expect(weekOf(new Date(2027, 0, 3, 23, 59))).toBe("2026-12-28");
    expect(weekOf(new Date(2027, 0, 4))).toBe("2027-01-04");
  });

  it("starts again from zero", () => {
    const week = addStudyTime({ week: "2026-12-28", seconds: 600 }, 60, undefined, new Date(2026, 11, 31));
    expect(minutesThisWeek(week, new Date(2026, 11, 31))).toBe(11);
    expect(minutesThisWeek(week, new Date(2027, 0, 5))).toBe(0);
    expect(addStudyTime(week, 10, undefined, new Date(2027, 0, 5))).toEqual({ week: "2027-01-04", seconds: 10 });
  });
});

it("puts the course started last first on Home, then the one picked for the learner", () => {
  const item = (id: string, pct = 0) => ({ id, pct, started: pct > 0 }) as LearningItem;
  const program = item("program");
  const at = (startedAt: string) => ({ ...emptyProgress(), startedAt });
  const courses = [item("a", 20), item("b", 40), item("c"), item("d", 100)];
  const progress = { a: at("2026-12-01"), b: at("2026-12-20"), d: at("2026-12-29") };
  expect(nextItem(courses, program, progress, "c")?.id).toBe("b");
  expect(nextItem(courses, program, {}, "c")?.id).toBe("c");
  expect(nextItem(courses, program, {})).toBeUndefined();
});

it("counts the same steps in the code and the database", () => {
  const file = "supabase/migrations/20261230090000_first_lesson_steps.sql";
  expect(existsSync(file)).toBe(true);
  expect(readFileSync(file, "utf8")).toContain(`CHECK (step IN (${TRIAL_STEPS.map((s) => `'${s}'`).join(", ")}))`);
});
