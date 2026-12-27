import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

/**
 * The signed-in user's place on the academy team. It only decides what to show: the database checks the role again
 * on every read and change. Someone counts as a learner while this loads, or if the roles can't be read.
 */
export function useRole(): { isAdmin: boolean; isSuperAdmin: boolean; loading: boolean } {
  const { user } = useAuth();
  const { data = [], isLoading } = useQuery({
    queryKey: ["my-roles", user?.id],
    enabled: Boolean(user),
    staleTime: 5 * 60 * 1000,
    queryFn: async () => {
      const { data: rows, error } = await supabase.from("user_roles").select("role").eq("user_id", user!.id);
      return error ? [] : rows.map((r) => r.role);
    },
  });
  const isSuperAdmin = data.includes("super_admin");
  return { isSuperAdmin, isAdmin: isSuperAdmin || data.includes("admin"), loading: Boolean(user) && isLoading };
}
