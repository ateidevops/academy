import { useEffect, useId, useRef, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, ExternalLink, Globe, Loader2, Lock } from "lucide-react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { panel, primaryButton, secondaryButton } from "@/components/learn/styles";
import { useAuth } from "@/hooks/useAuth";
import { useLearnerName } from "@/hooks/useLearnerName";
import { PROGRAM_WEEKS } from "@/lib/program";
import { fetchSharing, isSlug, nameToSlug, profileUrl, saveSharing, type SharingSettings } from "@/lib/publicProfile";

/** Turns the learner's public page on and off, and picks its address and projects. */
export default function ShareProfile() {
  const { user } = useAuth();
  const { fullName } = useLearnerName();
  const queryClient = useQueryClient();
  const { hash } = useLocation();
  const section = useRef<HTMLElement>(null);
  const id = useId();
  const [typedSlug, setSlug] = useState<string>();
  const [typedProjects, setProjects] = useState<number[]>();
  const queryKey = ["sharing", user?.id];
  const sharing = useQuery({ queryKey, enabled: Boolean(user), queryFn: () => fetchSharing(user!.id) });

  const saved = sharing.data?.settings ?? null;
  const approved = sharing.data?.approved ?? [];
  const slug = typedSlug ?? saved?.slug ?? nameToSlug(fullName);
  // Before the first save everything is ticked, so the learner sees what they are about to share.
  const projects = (typedProjects ?? saved?.projects ?? approved).filter((w) => approved.includes(w));
  const changed = saved && (slug !== saved.slug || projects.join() !== saved.projects.filter((w) => approved.includes(w)).join());
  const badSlug = !isSlug(slug);

  const save = useMutation({
    mutationFn: (settings: SharingSettings) => saveSharing(settings, !saved && typedSlug === undefined),
    onSuccess: (settings) => {
      const was = saved?.shared ?? false;
      queryClient.setQueryData(queryKey, { settings, approved });
      queryClient.removeQueries({ queryKey: ["shared-profile"] });
      setSlug(undefined);
      setProjects(undefined);
      toast.success(settings.shared === was ? "Changes saved" : settings.shared ? "Your profile is shared" : "Your profile is private again");
    },
  });
  // Turning sharing off keeps the saved address, so a half-typed one can't stop it.
  const stop = () => save.mutate({ ...saved!, shared: false });
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(profileUrl(saved!.slug));
      toast.success("Profile link copied");
    } catch {
      toast.error("Couldn't copy the link. Open your page and copy its address instead.");
    }
  };

  useEffect(() => {
    if (hash === "#share") section.current?.scrollIntoView();
  }, [hash]);

  return (
    <section ref={section} id="share" className={`mt-4 scroll-mt-20 p-6 sm:p-10 ${panel}`}>
      <h2 className="text-xl font-bold">Share your profile</h2>
      {sharing.error ? (
        <div className="mt-5 text-sm">
          <p>Your sharing settings couldn't be loaded.</p>
          <button type="button" onClick={() => sharing.refetch()} className={`mt-3 ${secondaryButton}`}>Try again</button>
        </div>
      ) : !sharing.data ? (
        <p className="mt-5 flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Loading…</p>
      ) : (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!badSlug) save.mutate({ slug, shared: true, projects });
          }}
        >
          <p className="mt-2 max-w-2xl text-sm leading-6">
            One page with your certificates and projects to send to employers and clients. Anyone with the link sees your name, headline, LinkedIn, the text about you and your certificates. Your email address is never shown.
          </p>

          <p className="mt-5 flex items-center gap-2 text-sm font-semibold" role="status">
            {saved?.shared ? <Globe className="h-4 w-4 text-success" aria-hidden="true" /> : <Lock className="h-4 w-4" aria-hidden="true" />}
            {saved?.shared ? "Shared with anyone who has the link" : "Private. Only you can see your profile."}
          </p>
          {saved?.shared && (
            <div className="mt-3 flex flex-wrap items-center gap-3 rounded-xl bg-secondary p-4">
              <span className="min-w-0 flex-1 basis-60 break-all text-sm font-semibold">{profileUrl(saved.slug)}</span>
              <button type="button" onClick={copy} className={primaryButton}><Copy className="h-4 w-4" aria-hidden="true" /> Copy link</button>
              <a href={`/u/${saved.slug}`} target="_blank" rel="noreferrer" className={secondaryButton}><ExternalLink className="h-4 w-4" aria-hidden="true" /> View page</a>
            </div>
          )}

          <label htmlFor={`${id}-slug`} className="mt-6 block text-sm font-semibold">Page address</label>
          <div className="mt-1.5 flex max-w-xl items-center rounded-lg border border-input bg-card text-sm focus-within:ring-2 focus-within:ring-ring">
            <span className="shrink-0 pl-3 text-muted-foreground">/u/</span>
            <input
              id={`${id}-slug`}
              value={slug}
              maxLength={60}
              autoCapitalize="none"
              autoComplete="off"
              spellCheck={false}
              onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"))}
              aria-invalid={badSlug}
              aria-describedby={`${id}-slug-help`}
              className="w-full min-w-0 rounded-lg bg-transparent py-2.5 pr-3 outline-none"
            />
          </div>
          <p id={`${id}-slug-help`} className={`mt-1.5 text-xs ${badSlug ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
            {badSlug
              ? "Use at least 3 characters. It can't start or end with a dash."
              : saved?.shared && slug !== saved.slug ? "The old link stops working when you save." : "Small letters, numbers and dashes."}
          </p>

          <fieldset className="mt-6">
            <legend className="text-sm font-semibold">Projects on the page</legend>
            {approved.length === 0 ? (
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">None yet. Projects from the 12-week program can go here once the academy approves them.</p>
            ) : (
              <>
                <p className="mt-1 max-w-2xl text-xs leading-5 text-muted-foreground">
                  Each one links to your work, so leave out anything that isn't for everyone. A project approved later appears here for you to tick.
                </p>
                <div className="mt-3 space-y-2.5">
                  {approved.map((week) => (
                    <label key={week} className="flex cursor-pointer items-start gap-3 text-sm leading-6">
                      <input
                        type="checkbox"
                        checked={projects.includes(week)}
                        onChange={(e) => setProjects(e.target.checked ? [...projects, week].sort((a, b) => a - b) : projects.filter((w) => w !== week))}
                        className="mt-1 h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
                      />
                      <span>Week {week}: {PROGRAM_WEEKS[week - 1]?.project.title}</span>
                    </label>
                  ))}
                </div>
              </>
            )}
          </fieldset>

          {save.error && <p role="alert" className="mt-5 text-sm font-semibold text-destructive">{save.error.message}</p>}
          <div className="mt-6 flex flex-wrap gap-3">
            {saved?.shared ? (
              <>
                <button type="submit" disabled={!changed || badSlug || save.isPending} className={primaryButton}>Save changes</button>
                <button type="button" onClick={stop} disabled={save.isPending} className={secondaryButton}>Stop sharing</button>
              </>
            ) : (
              <button type="submit" disabled={badSlug || save.isPending} className={primaryButton}>
                {save.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />} Share my profile
              </button>
            )}
          </div>
        </form>
      )}
    </section>
  );
}
