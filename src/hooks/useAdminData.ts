import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchActivity, fetchApplications, fetchCertificates, fetchInvitations, fetchPeople, fetchPoints, fetchProjects, fetchStages } from "@/lib/admin";
import { coursesKey } from "@/lib/moduleRegistry";

export const usePeople = () => useQuery({ queryKey: ["admin", "people"], queryFn: fetchPeople });
export const usePoints = () => useQuery({ queryKey: ["admin", "points"], queryFn: fetchPoints });
export const useCertificates = () => useQuery({ queryKey: ["admin", "certificates"], queryFn: fetchCertificates });
export const useApplications = () => useQuery({ queryKey: ["admin", "applications"], queryFn: fetchApplications });
export const useInvitations = () => useQuery({ queryKey: ["admin", "invitations"], queryFn: fetchInvitations });
export const useStages = () => useQuery({ queryKey: ["admin", "stages"], queryFn: fetchStages });
export const useProjects = () => useQuery({ queryKey: ["admin", "projects"], queryFn: fetchProjects });
export const useActivity = (limit: number, enabled = true) => useQuery({ queryKey: ["admin", "activity", limit], queryFn: () => fetchActivity(limit), enabled });

/** Runs a change, then reloads what the admin pages show. */
export function useAdminChange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ run }: { run: () => Promise<void>; done: string }) => run(),
    onSuccess: async (_, { done }) => {
      toast.success(done);
      await Promise.all([["admin"], ["my-roles"], coursesKey].map((queryKey) => queryClient.invalidateQueries({ queryKey })));
    },
    onError: (error) => toast.error(error.message),
  });
}
