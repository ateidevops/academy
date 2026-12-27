import type { Person } from "@/lib/admin";
import { courseCompletion } from "@/lib/courseProgress";
import type { CourseSection } from "@/lib/specializationCourses";

const DAY = 864e5;
export const ACTIVE_DAYS = 7;
export const QUIET_DAYS = 14;

export interface PersonStats extends Person {
  /** Courses that have been started, furthest along first. */
  courses: { id: string; title: string; pct: number }[];
  completed: number;
}

export function withStats(people: Person[], courses: CourseSection[]): PersonStats[] {
  return people.map((p) => {
    const started = courses
      .map((c) => ({ id: c.id, title: c.title, pct: courseCompletion(c, p.progress?.[c.id]) }))
      .filter((c) => c.pct > 0)
      .sort((a, b) => b.pct - a.pct);
    return { ...p, courses: started, completed: started.filter((c) => c.pct >= 100).length };
  });
}

const daysSince = (iso: string, now: number) => (now - Date.parse(iso)) / DAY;

export const isActive = (p: Person, now = Date.now()) => Boolean(p.lastActive) && daysSince(p.lastActive!, now) <= ACTIVE_DAYS;

/** Confirmed learners who haven't studied for two weeks, or joined that long ago and never began. */
export const isQuiet = (p: Person, now = Date.now()) => p.role === "student" && p.confirmed && !p.suspended && daysSince(p.lastActive ?? p.joined, now) > QUIET_DAYS;
