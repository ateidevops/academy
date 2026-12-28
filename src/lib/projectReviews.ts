import { supabase } from "@/integrations/supabase/client";
import type { Database } from "@/integrations/supabase/types";
import { PROGRAM_WEEKS } from "@/lib/program";

/** waiting: not looked at yet. changes: sent back with feedback. */
export type ReviewStatus = "waiting" | "changes" | "approved";
export type ProjectReview = Omit<Database["public"]["Tables"]["project_reviews"]["Row"], "status"> & { status: ReviewStatus };

const ERRORS: Record<string, string> = {
  SIGN_IN_REQUIRED: "Sign in again, then submit your project.",
  INVALID_LINK: "Paste the full link to your work, starting with https:// and without spaces.",
  INVALID_NOTES: "Keep your notes under 2,000 characters.",
};

export async function fetchMyReviews(userId: string): Promise<ProjectReview[]> {
  // Admins may read everyone's projects, so always filter by owner here.
  const { data, error } = await supabase.from("project_reviews").select("*").eq("user_id", userId).order("week");
  if (error) throw new Error("Your project reviews couldn't be loaded.");
  return data as ProjectReview[];
}

export async function submitProject(week: number, link: string, notes: string): Promise<void> {
  const { error } = await supabase.rpc("submit_project", { _week: week, _link: link, _notes: notes });
  if (error) throw new Error(ERRORS[error.message] ?? "Your project couldn't be sent. Check your connection and try again.");
}

export const approvedCount = (reviews: Pick<ProjectReview, "status">[]) => reviews.filter((r) => r.status === "approved").length;
/** The program certificate needs every project approved. claim_certificate() checks it again. */
export const allApproved = (reviews: Pick<ProjectReview, "status">[]) => approvedCount(reviews) >= PROGRAM_WEEKS.length;
