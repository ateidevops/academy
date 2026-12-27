import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { fetchHeld, fetchMyApplication } from "@/lib/entry";

/** The signed-in learner's outside certifications and their application to join Atei Devops. */
export function useEntry() {
  const { user } = useAuth();
  const held = useQuery({ queryKey: ["entry", "held", user?.id], enabled: Boolean(user), queryFn: () => fetchHeld(user!.id) });
  const application = useQuery({ queryKey: ["entry", "application", user?.id], enabled: Boolean(user), queryFn: () => fetchMyApplication(user!.id) });
  return { held, application };
}

export function useEntryChange() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ run }: { run: () => Promise<void>; done: string }) => run(),
    onSuccess: async (_, { done }) => {
      toast.success(done);
      await queryClient.invalidateQueries({ queryKey: ["entry"] });
    },
    onError: (error) => toast.error(error.message),
  });
}
