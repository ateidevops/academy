import { useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useCloudState } from "@/hooks/useCloudState";
import { COURSE_STATE_KEY, type CourseProgress } from "@/lib/courseProgress";
import { NO_STUDY, STUDY_WEEK_KEY, type StudyWeek } from "@/lib/studyWeek";
import { addTrialProgress, addTrialTime, clearTrial, hasAnswers, parseTrial, PLAN_KEY, planFrom, readTrial, trackTrialStep, type Plan } from "@/lib/trial";

/** The learner's answers from the first four questions, or null when they haven't given them. */
export function usePlan() {
  const { user } = useAuth();
  const [saved, setPlan, synced] = useCloudState<Plan | null>(PLAN_KEY, null);
  const plan = saved && saved.member === user?.id ? saved : null;
  return { plan, setPlan, synced };
}

/**
 * Moves what someone did before joining into their account, once. It is read from this browser, or from the
 * sign-up itself when they confirmed their email address on another device.
 */
export function useTrialCarryOver() {
  const { user } = useAuth();
  const { plan, setPlan, synced } = usePlan();
  const [, setProgress, progressSynced] = useCloudState<Record<string, CourseProgress>>(COURSE_STATE_KEY, {});
  const [, setWeek, weekSynced] = useCloudState<StudyWeek>(STUDY_WEEK_KEY, NO_STUDY);
  const member = user?.email_confirmed_at ? user.id : null;
  const ready = Boolean(member) && synced && progressSynced && weekSynced;

  useEffect(() => {
    if (!ready || !member) return;
    const here = readTrial();
    const trial = hasAnswers(here) ? here : plan ? null : parseTrial(user?.user_metadata?.first_lesson);
    if (!hasAnswers(trial)) return;
    clearTrial();
    setPlan(planFrom(trial, member, trial.course ?? plan?.course));
    setProgress((prev) => addTrialProgress(prev, trial));
    setWeek((prev) => addTrialTime(prev, trial));
    trackTrialStep(trial.visit, "joined");
  }, [ready, member, plan, user, setPlan, setProgress, setWeek]);
}
