"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { EntryRow, FieldValue, ProjectData } from "@design/content/types";
import { emptyEntry, overallProgress } from "@design/content";
import { isAnswer } from "@design/lib/analytics/events";
import { track } from "@design/lib/analytics/client";
import { getProject, updateProject, type Project } from "@design/lib/repository";

export type SaveState = "idle" | "saving" | "saved" | "error";

interface ProjectContextValue {
  project: Project | null;
  data: ProjectData;
  loading: boolean;
  error: string | null;
  saveState: SaveState;
  readOnly: boolean;
  setRow: (sectionId: string, worksheetKey: string, rowId: string, key: string, value: FieldValue) => void;
  addRow: (sectionId: string, worksheetKey: string, initial?: Record<string, FieldValue>) => string;
  removeRow: (sectionId: string, worksheetKey: string, rowId: string) => void;
  moveRow: (sectionId: string, worksheetKey: string, rowId: string, direction: -1 | 1) => void;
  setChecklist: (sectionId: string, checklistKey: string, itemKey: string, value: boolean) => void;
  replaceData: (data: ProjectData) => void;
  renameProject: (patch: Partial<Pick<Project, "name" | "client" | "description" | "accent" | "status" | "share_slug">>) => void;
}

const ProjectContext = createContext<ProjectContextValue | null>(null);

export function useProject(): ProjectContextValue {
  const ctx = useContext(ProjectContext);
  if (!ctx) throw new Error("useProject must be used inside <ProjectProvider>.");
  return ctx;
}

function newRowId(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `row-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Seeds a collection worksheet's starter rows the first time it is opened. */
function ensureWorksheet(data: ProjectData, sectionId: string, worksheetKey: string): ProjectData {
  const entry = data[sectionId] ?? emptyEntry(sectionId);
  if (entry.worksheets[worksheetKey]) return data;
  return {
    ...data,
    [sectionId]: {
      ...entry,
      worksheets: { ...entry.worksheets, [worksheetKey]: [] },
    },
  };
}

export function ProjectProvider({
  projectId,
  initialProject,
  readOnly = false,
  children,
}: {
  projectId?: string;
  initialProject?: Project;
  readOnly?: boolean;
  children: React.ReactNode;
}) {
  const [project, setProject] = useState<Project | null>(initialProject ?? null);
  const [data, setData] = useState<ProjectData>(initialProject?.data ?? {});
  const [loading, setLoading] = useState(!initialProject);
  const [error, setError] = useState<string | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");

  const dirty = useRef(false);
  /** Set by a real edit; activation fires only once that edit is saved. */
  const answered = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (initialProject || !projectId) return;
    let cancelled = false;
    getProject(projectId)
      .then((p) => {
        if (cancelled) return;
        if (!p) {
          setError("This project could not be found.");
        } else {
          setProject(p);
          setData(p.data ?? {});
        }
      })
      .catch((e: unknown) => {
        if (!cancelled) setError(e instanceof Error ? e.message : "Could not load this project.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [projectId, initialProject]);

  /* Debounced autosave. 800ms is long enough to batch a burst of typing and
     short enough that leaving the page feels safe. */
  const scheduleSave = useCallback(
    (next: ProjectData) => {
      if (readOnly || !project) return;
      dirty.current = true;
      setSaveState("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(async () => {
        try {
          await updateProject(project.id, { data: next });
          dirty.current = false;
          setSaveState("saved");
          if (answered.current) {
            answered.current = false;
            track("activated", { onceKey: "activated" });
          }
          if (overallProgress(next).ratio === 1) {
            track("completed", { projectId: project.id, onceKey: `completed:${project.id}` });
          }
        } catch (e) {
          setSaveState("error");
          setError(e instanceof Error ? e.message : "Changes could not be saved.");
        }
      }, 800);
    },
    [project, readOnly]
  );

  // One open per page load of an editable project; the report keeps the first.
  const projectKey = project?.id;
  useEffect(() => {
    if (projectKey && !readOnly) track("workbook_opened", { projectId: projectKey });
  }, [projectKey, readOnly]);

  // Warn before leaving with an unflushed edit.
  useEffect(() => {
    function onBeforeUnload(e: BeforeUnloadEvent) {
      if (dirty.current) e.preventDefault();
    }
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, []);

  const mutate = useCallback(
    (fn: (draft: ProjectData) => ProjectData) => {
      setData((current) => {
        const next = fn(current);
        scheduleSave(next);
        return next;
      });
    },
    [scheduleSave]
  );

  const setRow = useCallback<ProjectContextValue["setRow"]>(
    (sectionId, worksheetKey, rowId, key, value) => {
      if (isAnswer(value)) answered.current = true;
      mutate((current) => {
        const withWs = ensureWorksheet(current, sectionId, worksheetKey);
        const entry = withWs[sectionId];
        const rows = entry.worksheets[worksheetKey] ?? [];
        const exists = rows.some((r) => r.id === rowId);
        const nextRows: EntryRow[] = exists
          ? rows.map((r) => (r.id === rowId ? { ...r, values: { ...r.values, [key]: value } } : r))
          : [...rows, { id: rowId, values: { [key]: value } }];
        return {
          ...withWs,
          [sectionId]: {
            ...entry,
            worksheets: { ...entry.worksheets, [worksheetKey]: nextRows },
          },
        };
      });
    },
    [mutate]
  );

  const addRow = useCallback<ProjectContextValue["addRow"]>(
    (sectionId, worksheetKey, initial = {}) => {
      const id = newRowId();
      mutate((current) => {
        const withWs = ensureWorksheet(current, sectionId, worksheetKey);
        const entry = withWs[sectionId];
        const rows = entry.worksheets[worksheetKey] ?? [];
        return {
          ...withWs,
          [sectionId]: {
            ...entry,
            worksheets: {
              ...entry.worksheets,
              [worksheetKey]: [...rows, { id, values: initial }],
            },
          },
        };
      });
      return id;
    },
    [mutate]
  );

  const removeRow = useCallback<ProjectContextValue["removeRow"]>(
    (sectionId, worksheetKey, rowId) => {
      mutate((current) => {
        const entry = current[sectionId];
        if (!entry) return current;
        const rows = entry.worksheets[worksheetKey] ?? [];
        return {
          ...current,
          [sectionId]: {
            ...entry,
            worksheets: {
              ...entry.worksheets,
              [worksheetKey]: rows.filter((r) => r.id !== rowId),
            },
          },
        };
      });
    },
    [mutate]
  );

  const moveRow = useCallback<ProjectContextValue["moveRow"]>(
    (sectionId, worksheetKey, rowId, direction) => {
      mutate((current) => {
        const entry = current[sectionId];
        if (!entry) return current;
        const rows = [...(entry.worksheets[worksheetKey] ?? [])];
        const index = rows.findIndex((r) => r.id === rowId);
        const target = index + direction;
        if (index === -1 || target < 0 || target >= rows.length) return current;
        [rows[index], rows[target]] = [rows[target], rows[index]];
        return {
          ...current,
          [sectionId]: {
            ...entry,
            worksheets: { ...entry.worksheets, [worksheetKey]: rows },
          },
        };
      });
    },
    [mutate]
  );

  const setChecklist = useCallback<ProjectContextValue["setChecklist"]>(
    (sectionId, checklistKey, itemKey, value) => {
      mutate((current) => {
        const entry = current[sectionId] ?? emptyEntry(sectionId);
        const list = entry.checklists[checklistKey] ?? {};
        return {
          ...current,
          [sectionId]: {
            ...entry,
            checklists: {
              ...entry.checklists,
              [checklistKey]: { ...list, [itemKey]: value },
            },
          },
        };
      });
    },
    [mutate]
  );

  const replaceData = useCallback<ProjectContextValue["replaceData"]>(
    (next) => mutate(() => next),
    [mutate]
  );

  const renameProject = useCallback<ProjectContextValue["renameProject"]>(
    (patch) => {
      if (!project || readOnly) return;
      setProject({ ...project, ...patch });
      setSaveState("saving");
      updateProject(project.id, patch)
        .then(() => setSaveState("saved"))
        .catch((e: unknown) => {
          setSaveState("error");
          setError(e instanceof Error ? e.message : "Changes could not be saved.");
        });
    },
    [project, readOnly]
  );

  const value = useMemo<ProjectContextValue>(
    () => ({
      project,
      data,
      loading,
      error,
      saveState,
      readOnly,
      setRow,
      addRow,
      removeRow,
      moveRow,
      setChecklist,
      replaceData,
      renameProject,
    }),
    [
      project,
      data,
      loading,
      error,
      saveState,
      readOnly,
      setRow,
      addRow,
      removeRow,
      moveRow,
      setChecklist,
      replaceData,
      renameProject,
    ]
  );

  return <ProjectContext.Provider value={value}>{children}</ProjectContext.Provider>;
}
