import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { fetchMyReviews } from "@/lib/projectReviews";

export const reviewsKey = (userId?: string) => ["project-reviews", userId];

/** What the academy decided about each project the signed-in learner sent in. */
export function useProjectReviews() {
  const { user } = useAuth();
  return useQuery({ queryKey: reviewsKey(user?.id), enabled: Boolean(user), queryFn: () => fetchMyReviews(user!.id) });
}
