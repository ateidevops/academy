import { supabase } from "@/integrations/supabase/client";

export interface Done {
  lessons: number;
  quizzes: number;
  courses: number;
  projects: number;
}

/** What earns points. The database does the counting, in academy_points(), so change both together. */
export const POINT_RULES: { key: keyof Done; each: number; label: string }[] = [
  { key: "lessons", each: 10, label: "Lesson read" },
  { key: "quizzes", each: 20, label: "Quiz passed with 80% or more" },
  { key: "courses", each: 50, label: "Course finished, with its flashcards and case studies" },
  { key: "projects", each: 100, label: "Project approved by the academy" },
];

export interface LeaderboardRow {
  /** Equal points share a place. */
  place: number;
  /** First name and the first letter of the last name. */
  name: string;
  points: number;
  courses: number;
  projects: number;
  me: boolean;
}

export interface Leaderboard {
  joined: boolean;
  /** The academy's own team isn't ranked. */
  team: boolean;
  /** How the learner's own name is shown, or "" when they haven't given one. */
  name: string;
  mine: Done & { points: number };
  total: number;
  /** The first 50, and the learner when they are further down. */
  rows: LeaderboardRow[];
}

export async function fetchLeaderboard(): Promise<Leaderboard> {
  const { data, error } = await supabase.rpc("leaderboard");
  if (error) throw error;
  return data as unknown as Leaderboard;
}

export async function setLeaderboard(on: boolean) {
  const { error } = await supabase.rpc("set_leaderboard", { _on: on });
  if (error) throw new Error(error.message === "NAME_REQUIRED" ? "Add your name in My profile first." : "Couldn't save that. Please try again.");
}
