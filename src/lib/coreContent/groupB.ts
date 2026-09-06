import type { CourseSection } from "@/lib/specializationCourses";

export type ContentOverride = Partial<Pick<CourseSection, "notes" | "terms" | "quiz">>;

export const GROUP_B_CONTENT: Record<string, ContentOverride> = {};
