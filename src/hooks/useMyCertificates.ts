import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { addToTracker, fetchMyCertificates } from "@/lib/certificates";

export const certificatesKey = (userId?: string) => ["my-certificates", userId];

/** Certificates issued to the signed-in learner, newest first. */
export function useMyCertificates() {
  const { user } = useAuth();
  return useQuery({
    queryKey: certificatesKey(user?.id),
    enabled: Boolean(user),
    queryFn: async () => {
      const certs = await fetchMyCertificates(user!.id);
      addToTracker(certs);
      return certs;
    },
  });
}
