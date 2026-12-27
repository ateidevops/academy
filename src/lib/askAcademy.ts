import type { ProgramWeek } from "@/lib/program";
import type { CourseSection } from "@/lib/specializationCourses";

export interface AcademyAnswer {
  /** Flashcards whose question matches, with the course they come from. */
  answers: { question: string; answer: string; courseId: string; courseTitle: string }[];
  courseIds: string[];
  lessons: { week: number; title: string; href: string }[];
}

const STOP_WORDS = new Set(
  "a an and are as at be best by can do does for from get give good had has have help how i in into is it learn like make me my need of on one or our should some start started teach tell that the their them then there these this to up use using want was we what when where which who why will with would you your about marketing".split(" "),
);

/** Light stemming, so "campaigns" finds "campaign" and "advertising" finds "advertise". */
const stem = (word: string) => (word.length > 4 ? word.replace(/(ing|ers|er|ies|es|ed|e|s|y)$/, "") : word);

const wordsOf = (text: string) => text.toLowerCase().match(/[a-z0-9]+/g) ?? [];

export function keywords(text: string): string[] {
  const words = wordsOf(text);
  const useful = words.filter((w) => !STOP_WORDS.has(w));
  // "What is marketing?" has nothing left once common words are gone.
  return [...new Set((useful.length > 0 ? useful : words.filter((w) => w === "marketing")).map(stem))];
}

const hits = (terms: string[], text: string) => {
  const words = new Set(wordsOf(text).map(stem));
  return terms.filter((t) => words.has(t)).length;
};

/** Answers a question from the academy's own lessons. It runs in the browser and makes nothing up: no match means no answer. */
export function askAcademy(question: string, modules: CourseSection[], weeks: ProgramWeek[]): AcademyAnswer {
  const terms = keywords(question);
  if (terms.length === 0) return { answers: [], courseIds: [], lessons: [] };

  const seen = new Set<string>();
  const answers = modules
    .flatMap((m) => m.terms.map((t) => ({ ...t, courseId: m.id, courseTitle: m.title, score: hits(terms, t.question) / terms.length, extra: wordsOf(t.question).length })))
    .filter((t) => t.score >= 0.5)
    .sort((a, b) => b.score - a.score || a.extra - b.extra)
    .filter((t) => !seen.has(t.question.toLowerCase()) && seen.add(t.question.toLowerCase()))
    .slice(0, 3)
    .map(({ question: q, answer, courseId, courseTitle }) => ({ question: q, answer, courseId, courseTitle }));

  const courseIds = modules
    .map((m) => ({
      id: m.id,
      score: hits(terms, m.title) * 6 + hits(terms, m.description) * 3 + hits(terms, m.notes) * 2 + hits(terms, m.terms.map((t) => t.question).join(" ")),
    }))
    .filter((m) => m.score > 1)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4)
    .map((m) => m.id);

  const lessons = weeks
    .flatMap((w) => w.lessons.map((l, i) => ({ week: w.week, title: l.title, href: `/program/week/${w.week}#lesson-${i + 1}`, score: hits(terms, l.title) * 3 + hits(terms, w.title) })))
    .filter((l) => l.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map(({ week, title, href }) => ({ week, title, href }));

  return { answers, courseIds, lessons };
}
