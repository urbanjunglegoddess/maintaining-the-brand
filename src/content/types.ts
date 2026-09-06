/**
 * Content model for the Design System Workbook.
 *
 * Every section of the workbook is expressed as data, not JSX. That gives us
 * three things for free:
 *   1. the builder UI renders guidance and worksheets from one source,
 *   2. progress can be computed by walking the schema,
 *   3. exports (docs site, PDF, markdown) reuse the same tree.
 */

/* ------------------------------------------------------------------ */
/* Guidance blocks                                                     */
/* ------------------------------------------------------------------ */

export type Callout = "definition" | "rule" | "warning" | "tip" | "practice";

export type GuidanceBlock =
  | { kind: "prose"; text: string }
  | { kind: "heading"; text: string }
  | { kind: "list"; items: string[]; ordered?: boolean }
  | { kind: "terms"; items: { term: string; definition: string }[] }
  | { kind: "callout"; tone: Callout; title?: string; text: string }
  | { kind: "table"; caption?: string; headers: string[]; rows: string[][] }
  | { kind: "code"; language: string; code: string }
  /** Side-by-side correct vs. incorrect usage. Section 18 requires these. */
  | { kind: "compare"; doTitle?: string; dont: string[]; do: string[] };

/* ------------------------------------------------------------------ */
/* Worksheet fields                                                    */
/* ------------------------------------------------------------------ */

export type FieldType =
  | "text"
  | "longtext"
  | "select"
  | "multiselect"
  | "color"
  | "number"
  | "date"
  | "boolean";

export interface Field {
  /** Stable key. Never rename — entries are stored against it. */
  key: string;
  label: string;
  type: FieldType;
  /** Shown under the input as guidance, not as a repeat of the label. */
  help?: string;
  placeholder?: string;
  options?: string[];
  /** Counts toward section completion. */
  required?: boolean;
  /** Width hint for the table/grid editors. */
  span?: 1 | 2 | 3;
}

/**
 * A worksheet is either a single record (Overview: one system, one answer set)
 * or a collection (Color: many colors, each with the same fields).
 */
export interface Worksheet {
  key: string;
  title: string;
  /** One sentence on what completing this worksheet produces. */
  intent: string;
  mode: "single" | "collection";
  fields: Field[];
  /** Collection-only: label for the "add" button, e.g. "Add color". */
  addLabel?: string;
  /** Collection-only: which field is used as the row title. */
  titleField?: string;
  /** Collection-only: how many rows before the section counts as started. */
  minimumRows?: number;
  /** Pre-filled starting rows, so the reader edits instead of staring at blank. */
  seed?: Record<string, unknown>[];
}

/** Verification lists — section 17 and 19 lean on these heavily. */
export interface Checklist {
  key: string;
  title: string;
  items: { key: string; label: string; detail?: string }[];
}

/* ------------------------------------------------------------------ */
/* Sections                                                            */
/* ------------------------------------------------------------------ */

/**
 * Specialized editors replace the generic table for foundations where a
 * spreadsheet is the wrong tool (you cannot see contrast in a text field).
 */
export type SectionEditor =
  | "generic"
  | "color"
  | "typography"
  | "spacing"
  | "components";

export interface Section {
  /** URL slug and storage key. */
  id: string;
  /** Display number in the workbook sequence. */
  number: number;
  title: string;
  /** One sentence. Appears under the title and in the TOC. */
  summary: string;
  /** Grouping in the sidebar. */
  part: "Strategy" | "Foundations" | "Interface" | "Operations";
  /** Why a reader cannot skip this section. */
  whyItMatters: string;
  guidance: GuidanceBlock[];
  worksheets: Worksheet[];
  checklists?: Checklist[];
  editor?: SectionEditor;
}

/* ------------------------------------------------------------------ */
/* Stored answers                                                      */
/* ------------------------------------------------------------------ */

export type FieldValue = string | number | boolean | string[] | null;

/** One row of a collection worksheet, or the single record of a `single` one. */
export interface EntryRow {
  id: string;
  values: Record<string, FieldValue>;
}

/** Everything a project has recorded for one section. */
export interface SectionEntry {
  sectionId: string;
  /** worksheet key -> rows */
  worksheets: Record<string, EntryRow[]>;
  /** checklist key -> item key -> checked */
  checklists: Record<string, Record<string, boolean>>;
  notes?: string;
}

export type ProjectData = Record<string, SectionEntry>;
