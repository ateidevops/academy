import { useCallback, useMemo } from "react";
import { CORE_SECTIONS } from "@/lib/coreSections";
import { SPECIALIZATION_SECTIONS, type CourseSection } from "@/lib/specializationCourses";
import { useCloudState } from "@/hooks/useCloudState";

/** Every module that ships with the academy. */
export const BUILTIN_MODULES: CourseSection[] = [...CORE_SECTIONS, ...SPECIALIZATION_SECTIONS];
export const BUILTIN_IDS = new Set(BUILTIN_MODULES.map((m) => m.id));

export interface ModuleOverlay {
  /** Modules created in the admin panel. */
  custom: CourseSection[];
  /** Edits applied on top of built-in modules. */
  overrides: Record<string, Partial<CourseSection>>;
  /** Built-in modules hidden from the academy. */
  hidden: string[];
}

const EMPTY_OVERLAY: ModuleOverlay = { custom: [], overrides: {}, hidden: [] };

export const emptyModule = (id: string): CourseSection => ({
  id,
  title: "New module",
  description: "",
  notes: "",
  terms: [],
  caseStudies: [],
  quiz: [],
});

export function slugify(value: string): string {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
}

/**
 * The live module list: built-ins (with admin edits applied, hidden ones removed)
 * plus any custom modules created in the admin panel.
 */
export function useModules() {
  const [overlay, setOverlay] = useCloudState<ModuleOverlay>("atei-modules", EMPTY_OVERLAY);

  const safe: ModuleOverlay = useMemo(
    () => ({
      custom: overlay?.custom ?? [],
      overrides: overlay?.overrides ?? {},
      hidden: overlay?.hidden ?? [],
    }),
    [overlay],
  );

  const modules = useMemo(() => {
    const base = BUILTIN_MODULES.filter((m) => !safe.hidden.includes(m.id)).map((m) => ({
      ...m,
      ...(safe.overrides[m.id] ?? {}),
    }));
    return [...base, ...safe.custom];
  }, [safe]);

  const saveModule = useCallback(
    (module: CourseSection) => {
      setOverlay((prev) => {
        const cur: ModuleOverlay = { ...EMPTY_OVERLAY, ...prev };
        if (BUILTIN_IDS.has(module.id)) {
          return {
            ...cur,
            hidden: cur.hidden.filter((h) => h !== module.id),
            overrides: { ...cur.overrides, [module.id]: module },
          };
        }
        const exists = (cur.custom ?? []).some((c) => c.id === module.id);
        return {
          ...cur,
          custom: exists ? cur.custom.map((c) => (c.id === module.id ? module : c)) : [...(cur.custom ?? []), module],
        };
      });
    },
    [setOverlay],
  );

  const deleteModule = useCallback(
    (id: string) => {
      setOverlay((prev) => {
        const cur: ModuleOverlay = { ...EMPTY_OVERLAY, ...prev };
        if (BUILTIN_IDS.has(id)) {
          return { ...cur, hidden: cur.hidden.includes(id) ? cur.hidden : [...cur.hidden, id] };
        }
        return { ...cur, custom: (cur.custom ?? []).filter((c) => c.id !== id) };
      });
    },
    [setOverlay],
  );

  /** Undo all admin edits for a built-in module (and unhide it). */
  const resetModule = useCallback(
    (id: string) => {
      setOverlay((prev) => {
        const cur: ModuleOverlay = { ...EMPTY_OVERLAY, ...prev };
        const overrides = { ...cur.overrides };
        delete overrides[id];
        return { ...cur, overrides, hidden: cur.hidden.filter((h) => h !== id) };
      });
    },
    [setOverlay],
  );

  return { modules, overlay: safe, saveModule, deleteModule, resetModule };
}
