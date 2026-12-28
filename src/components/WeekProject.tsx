import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import { CheckCircle2, ExternalLink, Loader2 } from "lucide-react";
import ReviewStatusBadge from "@/components/ReviewStatusBadge";
import { useAuth } from "@/hooks/useAuth";
import { reviewsKey, useProjectReviews } from "@/hooks/useProjectReviews";
import type { ProgramWeek } from "@/lib/program";
import { isWebLink, type WeekProgress } from "@/lib/programProgress";
import { submitProject, type ProjectReview } from "@/lib/projectReviews";

type Project = NonNullable<WeekProgress["project"]>;

/** The weekly brief and submission: a link to the work, checked by the learner against the list, then reviewed by the academy. */
export default function WeekProject({ week, saved, onSave }: { week: ProgramWeek; saved?: Project; onSave: (project: Project) => void }) {
  const [draft, setDraft] = useState<Project>(saved ?? { link: "", notes: "", checked: [] });
  const [problem, setProblem] = useState("");
  const { checklist, steps, title } = week.project;

  const { user } = useAuth();
  const queryClient = useQueryClient();
  const reviews = useProjectReviews();
  const review = reviews.data?.find((r) => r.week === week.week);
  // Work saved while signed out, or before the academy reviewed projects.
  const unsent = Boolean(user && reviews.data && saved?.submittedAt && !review);

  const send = useMutation({
    mutationFn: async (project: Project) => {
      if (user) await submitProject(week.week, project.link, project.notes);
      return project;
    },
    onSuccess: async (project) => {
      onSave(project);
      await queryClient.invalidateQueries({ queryKey: reviewsKey(user?.id) });
    },
    onError: (error) => setProblem(error.message),
  });

  // Saved work can arrive from the account after the page has opened.
  useEffect(() => {
    if (saved) setDraft(saved);
  }, [saved]);

  const submit = () => {
    if (!isWebLink(draft.link)) return setProblem("Paste the full link to your work, starting with https://");
    if (draft.checked.length < checklist.length) return setProblem("Tick every item in the checklist. If one isn't true yet, improve the work first.");
    setProblem("");
    send.mutate({ ...draft, link: draft.link.trim(), notes: draft.notes.trim(), submittedAt: new Date().toISOString() });
  };

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        submit();
      }}
    >
      {review && <ReviewResult review={review} />}
      <h3 className="font-display text-lg font-bold">{title}</h3>
      <ol className="mt-4 list-decimal space-y-2 pl-6 text-[15px] leading-7 text-foreground/85 marker:font-semibold marker:text-primary">
        {steps.map((s) => (
          <li key={s} className="pl-1">{s}</li>
        ))}
      </ol>

      <fieldset className="mt-7">
        <legend className="text-sm font-semibold">Check your work before you submit</legend>
        <div className="mt-3 space-y-2">
          {checklist.map((item, i) => (
            <label key={item} className="flex cursor-pointer items-start gap-3 text-sm leading-6">
              <input
                type="checkbox"
                checked={draft.checked.includes(i)}
                onChange={(e) => {
                  const on = e.target.checked;
                  setDraft((d) => ({ ...d, checked: on ? [...d.checked, i] : d.checked.filter((c) => c !== i) }));
                }}
                className="mt-1 h-4 w-4 shrink-0 accent-[hsl(var(--primary))]"
              />
              {item}
            </label>
          ))}
        </div>
      </fieldset>

      <label htmlFor="project-link" className="mt-6 block text-sm font-semibold">Link to your work</label>
      <input
        id="project-link"
        type="url"
        inputMode="url"
        value={draft.link}
        onChange={(e) => setDraft((d) => ({ ...d, link: e.target.value }))}
        placeholder="https://drive.google.com/…"
        aria-describedby="project-link-help"
        className="input-field mt-2 w-full"
      />
      <p id="project-link-help" className="mt-1.5 text-xs text-muted-foreground">Google Drive, Canva, a blog or a social post. Set it so that anyone with the link can view it.{user && " The academy team opens this link to review your work."}{review?.status === "approved" && " If you change the link, the project is reviewed again."}</p>

      <label htmlFor="project-notes" className="mt-5 block text-sm font-semibold">What would you improve next time? (optional)</label>
      <textarea
        id="project-notes"
        rows={3}
        maxLength={2000}
        value={draft.notes}
        onChange={(e) => setDraft((d) => ({ ...d, notes: e.target.value }))}
        className="input-field mt-2 w-full"
      />

      {problem && <p role="alert" className="mt-4 text-sm font-medium text-destructive">{problem}</p>}
      <div className="mt-5 flex flex-wrap items-center gap-4">
        <button type="submit" disabled={send.isPending} className="inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground pop-sm pop-press disabled:opacity-70">
          {send.isPending && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
          {send.isPending ? "Sending…" : review?.status === "changes" ? "Send again for review" : unsent ? "Send for review" : saved?.submittedAt ? "Update submission" : user ? "Submit for review" : "Submit project"}
        </button>
        {saved?.submittedAt && (
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <CheckCircle2 className="h-4 w-4 text-success" aria-hidden="true" /> {!user ? "Saved on this device" : unsent ? "Saved, but not sent for review yet" : "Submitted"}
            {isWebLink(saved.link) && (
              <a href={saved.link} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 font-semibold text-primary underline">
                Open it <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
          </p>
        )}
      </div>
      {!user && (
        <p className="mt-3 text-xs text-muted-foreground"><Link to="/auth" className="font-semibold text-primary underline">Sign in</Link> to send your project to the academy for feedback.</p>
      )}
    </form>
  );
}

function ReviewResult({ review }: { review: ProjectReview }) {
  const about = {
    waiting: "The academy will look at your work and email you the feedback.",
    changes: "Improve your work using the feedback below, then send it again.",
    approved: "This project counts towards your certificate.",
  }[review.status];
  return (
    <section aria-label="Review by the academy" className="mb-7 rounded-2xl border-2 border-ink p-5 text-sm">
      <ReviewStatusBadge status={review.status} />
      <p className="mt-2 leading-6">{about}</p>
      {review.feedback && (
        <div className="mt-4 rounded-xl bg-secondary p-4">
          <h3 className="font-bold">{review.status === "waiting" ? "Feedback on your earlier version" : "Feedback from the academy"}</h3>
          <p className="mt-1 whitespace-pre-line break-words leading-6">{review.feedback}</p>
        </div>
      )}
    </section>
  );
}
