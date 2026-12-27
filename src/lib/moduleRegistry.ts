import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { CORE_SECTIONS } from "@/lib/coreSections";
import { SPECIALIZATION_SECTIONS, type CourseSection } from "@/lib/specializationCourses";

/** Every module that ships with the academy. */
export const BUILTIN_MODULES: CourseSection[] = [...CORE_SECTIONS, ...SPECIALIZATION_SECTIONS];
const BUILTIN_IDS = new Set(BUILTIN_MODULES.map((m) => m.id));

/** A row of academy_courses: a super admin's edit of a built-in course, a hidden course, or a new one. */
export interface CourseRow {
  id: string;
  /** Null when the built-in content is used. */
  content: unknown;
  hidden: boolean;
}

export interface ManagedCourse {
  course: CourseSection;
  hidden: boolean;
  kind: "builtin" | "edited" | "custom";
}

const text = z.string();
const courseSchema = z.object({
  id: text,
  title: text,
  description: text,
  notes: text,
  terms: z.array(z.object({ question: text, answer: text })),
  caseStudies: z.array(z.object({ title: text, brand: text, challenge: text, strategy: text, results: text, takeaway: text })),
  quiz: z.array(z.object({ q: text, options: z.array(text).min(2), correct: z.number().int().min(0) }).refine((q) => q.correct < q.options.length)),
});

/** The built-in courses with the saved changes applied, then the new courses. A row that can't be read is skipped, so it never breaks the site. */
export function mergeCourses(rows: CourseRow[]): ManagedCourse[] {
  const saved = new Map(rows.map((r) => {
    const parsed = courseSchema.safeParse(r.content);
    return [r.id, { hidden: r.hidden, course: parsed.success ? ({ ...parsed.data, id: r.id } as CourseSection) : undefined }];
  }));
  const builtin = BUILTIN_MODULES.map<ManagedCourse>((m) => {
    const row = saved.get(m.id);
    return { course: row?.course ?? m, hidden: row?.hidden ?? false, kind: row?.course ? "edited" : "builtin" };
  });
  const custom = [...saved].flatMap<ManagedCourse>(([id, row]) => (row.course && !BUILTIN_IDS.has(id) ? [{ course: row.course, hidden: row.hidden, kind: "custom" }] : []));
  return [...builtin, ...custom];
}

export const coursesKey = ["academy-courses"];

async function fetchCourseRows(): Promise<CourseRow[]> {
  const { data, error } = await supabase.from("academy_courses").select("id, content, hidden").order("id");
  if (error) throw error;
  return data;
}

/** The live course list, the same for every visitor. The built-in courses show while it loads, and if it can't be loaded. */
export function useModules() {
  const { data, isLoading, error } = useQuery({ queryKey: coursesKey, queryFn: fetchCourseRows, staleTime: 5 * 60 * 1000, retry: 1 });
  const managed = useMemo(() => mergeCourses(data ?? []), [data]);
  const modules = useMemo(() => managed.filter((c) => !c.hidden).map((c) => c.course), [managed]);
  return { modules, managed, isLoading, error };
}
