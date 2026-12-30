import { useCallback, useEffect } from "react";
import { useCloudState } from "@/hooks/useCloudState";
import { usePlan } from "@/hooks/useTrialCarryOver";
import { addStudyTime, NO_STUDY, STUDY_TICK_SECONDS, STUDY_WEEK_KEY, type StudyWeek } from "@/lib/studyWeek";

/** Calls back every few seconds while the page is visible. onTick must keep its identity between renders. */
export function useVisibleTimer(onTick: (seconds: number) => void, running = true) {
  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(() => {
      if (!document.hidden) onTick(STUDY_TICK_SECONDS);
    }, STUDY_TICK_SECONDS * 1000);
    return () => window.clearInterval(timer);
  }, [onTick, running]);
}

/** Counts the time on this page towards the learner's weekly goal. */
export function useStudyTimer() {
  const [, setWeek] = useCloudState<StudyWeek>(STUDY_WEEK_KEY, NO_STUDY);
  const goal = usePlan().plan?.minutes;
  useVisibleTimer(useCallback((seconds) => setWeek((prev) => addStudyTime(prev, seconds, goal)), [setWeek, goal]));
}
