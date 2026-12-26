import { BUILTIN_MODULES } from "@/lib/moduleRegistry";
import { PROGRAM_WEEKS } from "@/lib/program";

export const PROGRAM_CERTIFICATE_ID = "program-12-week";

export interface CatalogEntry {
  id: string;
  kind: "course" | "program";
  title: string;
  summary: string;
  terms: number;
  cases: number;
  quiz: number;
}

/**
 * Every certificate the academy can issue. The database keeps its own copy in
 * certificate_catalog, so a new or changed course also needs a migration.
 * src/test/certificates.test.ts fails when the two differ.
 */
export const CERTIFICATE_CATALOG: CatalogEntry[] = [
  {
    id: PROGRAM_CERTIFICATE_ID,
    kind: "program",
    title: "Digital Marketing and Advertising Program",
    summary: `${PROGRAM_WEEKS.length} weeks, ${PROGRAM_WEEKS.reduce((a, w) => a + w.lessons.length, 0)} lessons and ${PROGRAM_WEEKS.length} practical projects`,
    terms: 0,
    cases: 0,
    quiz: PROGRAM_WEEKS[0].quiz.length,
  },
  ...BUILTIN_MODULES.map((m) => ({
    id: m.id,
    kind: "course" as const,
    title: m.title,
    summary: `Lesson, ${m.terms.length} flashcards, ${m.caseStudies.length} case studies and ${m.quiz.length === 8 ? "an" : "a"} ${m.quiz.length}-question quiz`,
    terms: m.terms.length,
    cases: m.caseStudies.length,
    quiz: m.quiz.length,
  })),
];

export const catalogEntry = (id: string) => CERTIFICATE_CATALOG.find((c) => c.id === id);
