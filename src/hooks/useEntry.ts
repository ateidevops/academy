import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { useRole } from "@/hooks/useRole";
import { fetchHeld, fetchInvited, fetchMyApplication, fetchMyStage } from "@/lib/entry";

/**
 * Whether to show the entry certifications: only to admins, and to learners a super admin assigned them to.
 * Nothing is shown while this loads, or if it can't be read. The database checks it again on every change.
 */
export function useEntryAccess() {
  const { user } = useAuth();
  const { isAdmin, loading } = useRole();
  const invited = useQuery({ queryKey: ["entry", "invited", user?.id], enabled: Boolean(user), queryFn: () => fetchInvited(user!.id) });
  const isInvited = invited.data === true;
  return { isInvited, canOpen: isAdmin || isInvited, loading: loading || (Boolean(user) && invited.isLoading) };
}

/** The signed-in learner's outside certifications and their application to join Atei Devops. */
export function useEntry() {
  const { user } = useAuth();
  const held = useQuery({ queryKey: ["entry", "held", user?.id], enabled: Boolean(user), queryFn: () => fetchHeld(user!.id) });
  const application = useQuery({ queryKey: ["entry", "application", user?.id], enabled: Boolean(user), queryFn: () => fetchMyApplication(user!.id) });
  const stage = useQuery({ queryKey: ["entry", "stage", user?.id], enabled: Boolean(application.data?.approved_at), queryFn: () => fetchMyStage(user!.id) });
  return { held, application, stage };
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
