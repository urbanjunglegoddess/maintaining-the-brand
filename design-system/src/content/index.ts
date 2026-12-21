import type { Section, SectionEntry, ProjectData } from "./types";
import { overview, principles, foundations } from "./sections/strategy";
import { tokens, color } from "./sections/tokens-color";
import { typography, spacing } from "./sections/type-space";
import { iconography, motion } from "./sections/icon-motion";
import { components, patterns, contentVoice } from "./sections/interface";
import { accessibility } from "./sections/accessibility";
import { governance, release, docStandards, audit } from "./sections/operations";

/** Workbook order. This is the sequence the PDF and docs export follow. */
export const SECTIONS: Section[] = [
  overview,
  principles,
  foundations,
  tokens,
  color,
  typography,
  spacing,
  iconography,
  motion,
  components,
  patterns,
  contentVoice,
  accessibility,
  governance,
  release,
  docStandards,
  audit,
];

export const PARTS = ["Strategy", "Foundations", "Interface", "Operations"] as const;

export function getSection(id: string): Section | undefined {
  return SECTIONS.find((s) => s.id === id);
}

export function sectionsByPart() {
  return PARTS.map((part) => ({
    part,
    sections: SECTIONS.filter((s) => s.part === part),
  }));
}

export function emptyEntry(sectionId: string): SectionEntry {
  return { sectionId, worksheets: {}, checklists: {} };
}

/* ------------------------------------------------------------------ */
/* Progress                                                            */
/* ------------------------------------------------------------------ */

export interface SectionProgress {
  /** 0–1 */
  ratio: number;
  completed: number;
  total: number;
  /** Required fields still blank, for the "what's left" list. */
  missing: string[];
}

function isBlank(v: unknown): boolean {
  if (v === null || v === undefined) return true;
  if (typeof v === "string") return v.trim() === "";
  if (Array.isArray(v)) return v.length === 0;
  return false;
}

/**
 * Completion is measured against required fields and checklist items only.
 * Optional fields deliberately do not count — otherwise a thorough reader
 * is punished for the workbook's own breadth.
 */
export function sectionProgress(
  section: Section,
  entry: SectionEntry | undefined
): SectionProgress {
  let total = 0;
  let completed = 0;
  const missing: string[] = [];

  for (const ws of section.worksheets) {
    const required = ws.fields.filter((f) => f.required);
    const rows = entry?.worksheets?.[ws.key] ?? [];

    if (ws.mode === "single") {
      total += required.length;
      const values = rows[0]?.values ?? {};
      for (const f of required) {
        if (!isBlank(values[f.key])) completed += 1;
        else missing.push(`${ws.title}: ${f.label}`);
      }
    } else {
      // A collection needs at least one complete row; more rows are credited
      // up to the worksheet's stated minimum.
      const target = Math.max(1, ws.minimumRows ?? 1);
      total += target;
      const completeRows = rows.filter((r) =>
        required.every((f) => !isBlank(r.values[f.key]))
      ).length;
      completed += Math.min(completeRows, target);
      if (completeRows < target) {
        missing.push(
          `${ws.title}: ${target - completeRows} more complete ${
            target - completeRows === 1 ? "entry" : "entries"
          }`
        );
      }
    }
  }

  for (const cl of section.checklists ?? []) {
    total += cl.items.length;
    const state = entry?.checklists?.[cl.key] ?? {};
    for (const item of cl.items) {
      if (state[item.key]) completed += 1;
      else missing.push(`${cl.title}: ${item.label}`);
    }
  }

  return {
    total,
    completed,
    ratio: total === 0 ? 0 : completed / total,
    missing,
  };
}

export function overallProgress(data: ProjectData) {
  const per = SECTIONS.map((s) => sectionProgress(s, data[s.id]));
  const total = per.reduce((a, p) => a + p.total, 0);
  const completed = per.reduce((a, p) => a + p.completed, 0);
  return {
    ratio: total === 0 ? 0 : completed / total,
    completed,
    total,
    sectionsStarted: per.filter((p) => p.completed > 0).length,
    sectionsComplete: per.filter((p) => p.total > 0 && p.completed === p.total).length,
  };
}

/** Rows for a worksheet, tolerating a missing entry. */
export function rowsFor(entry: SectionEntry | undefined, worksheetKey: string) {
  return entry?.worksheets?.[worksheetKey] ?? [];
}

export * from "./types";
