import { useCallback, useMemo } from "react";
import { useCloudState } from "@/hooks/useCloudState";
import { useMyCertificates } from "@/hooks/useMyCertificates";
import { COURSE_STATE_KEY, type CourseProgress } from "@/lib/courseProgress";
import { buildItems } from "@/lib/learningItems";
import { useModules } from "@/lib/moduleRegistry";
import { PROGRAM_WEEKS } from "@/lib/program";
import { PROGRAM_STATE_KEY, type ProgramProgress } from "@/lib/programProgress";

/** Everything the learner can study, with their own progress and certificates filled in. */
export function useLearning() {
  const { modules } = useModules();
  const [courseProgress] = useCloudState<Record<string, CourseProgress>>(COURSE_STATE_KEY, {});
  const [programProgress] = useCloudState<ProgramProgress>(PROGRAM_STATE_KEY, {});
  const { data: certificates, isLoading, error, refetch } = useMyCertificates();

  const items = useMemo(
    () => buildItems({ modules, weeks: PROGRAM_WEEKS, courseProgress, programProgress, certificates: certificates ?? [] }),
    [modules, courseProgress, programProgress, certificates],
  );
  const find = useCallback((id: string) => items.all.find((i) => i.id === id), [items]);

  return { ...items, modules, programProgress, find, certificates: { list: certificates ?? [], isLoading, error, refetch } };
}
