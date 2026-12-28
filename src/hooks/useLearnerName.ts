import { useAuth } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import { DEFAULT_PROFILE, type ProfileDetails } from "@/lib/careerData";

/** The name on the learner's profile, or the one they signed up with. Empty when they gave neither. */
export function useLearnerName() {
  const { user } = useAuth();
  const [profile] = useCloudState<ProfileDetails>("cmo-profile", DEFAULT_PROFILE);
  const fullName = profile.displayName.trim() || ((user?.user_metadata?.full_name as string | undefined) ?? "").trim();
  return { fullName, firstName: fullName.split(/\s+/)[0] };
}
