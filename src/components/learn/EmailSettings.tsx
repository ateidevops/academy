import { useEffect, useRef } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { panel, secondaryButton } from "@/components/learn/styles";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

/** Whether the learner gets the weekly reminder. The link in the emails opens this part of the profile. */
export default function EmailSettings() {
  const { user } = useAuth();
  const { hash } = useLocation();
  const queryClient = useQueryClient();
  const section = useRef<HTMLElement>(null);
  const queryKey = ["weekly-reminder", user?.id];

  const setting = useQuery({
    queryKey,
    enabled: Boolean(user),
    queryFn: async () => {
      const { data, error } = await supabase.from("learner_emails").select("weekly_reminder").eq("user_id", user!.id).maybeSingle();
      if (error) throw error;
      return data?.weekly_reminder ?? true;
    },
  });
  const change = useMutation({
    mutationFn: async (on: boolean) => {
      const { error } = await supabase.rpc("set_weekly_reminder", { _on: on });
      if (error) throw error;
      return on;
    },
    onSuccess: (on) => {
      queryClient.setQueryData(queryKey, on);
      toast.success(on ? "Weekly reminder is on" : "Weekly reminder is off");
    },
    onError: () => toast.error("Couldn't save that. Please try again."),
  });

  useEffect(() => {
    if (hash === "#emails") section.current?.scrollIntoView();
  }, [hash]);

  return (
    <section ref={section} id="emails" className={`mt-4 scroll-mt-20 p-6 sm:p-10 ${panel}`}>
      <h2 className="text-xl font-bold">Emails</h2>
      {setting.error ? (
        <div className="mt-5 text-sm">
          <p>Your email settings couldn't be loaded.</p>
          <button type="button" onClick={() => setting.refetch()} className={`mt-3 ${secondaryButton}`}>Try again</button>
        </div>
      ) : (
        <div className="mt-5 flex items-center justify-between gap-6">
          <label htmlFor="weekly-reminder" className="text-sm leading-6">
            <span className="block text-base font-semibold">Weekly reminder</span>
            An email on Friday if you haven't studied yet that week.
          </label>
          <Switch
            id="weekly-reminder"
            checked={change.isPending ? change.variables : setting.data ?? false}
            disabled={setting.data === undefined || change.isPending}
            onCheckedChange={(on) => change.mutate(on)}
          />
        </div>
      )}
    </section>
  );
}
