import type { ProjectData, EntryRow, FieldValue } from "@design/content/types";
import { rowsFor } from "@design/content";
import { parseColor, checkContrast, isPureGray } from "./color";

/* ------------------------------------------------------------------ */
/* Reading worksheet rows                                              */
/* ------------------------------------------------------------------ */

export function str(row: EntryRow, key: string): string {
  const v: FieldValue = row.values[key];
  if (v === null || v === undefined) return "";
  if (Array.isArray(v)) return v.join(", ");
  return String(v);
}

function slug(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/* ------------------------------------------------------------------ */
/* Resolved token set                                                  */
/* ------------------------------------------------------------------ */

export interface ColorToken {
  name: string;
  token: string;
  role: string;
  light: string;
  dark: string;
  intendedUse: string;
  doNotUse: string;
  contrastPair: string;
}

export interface SpaceToken {
  token: string;
  value: string;
  use: string;
}

export interface TypeToken {
  name: string;
  token: string;
  family: string;
  size: string;
  weight: string;
  lineHeight: string;
  letterSpacing: string;
  useCase: string;
}

export interface FamilyToken {
  family: string;
  role: string;
  fallback: string;
}

export interface GenericToken {
  name: string;
  category: string;
  layer: string;
  value: string;
  light: string;
  dark: string;
  meaning: string;
}

export interface TokenSet {
  systemName: string;
  version: string;
  owner: string;
  colors: ColorToken[];
  spacing: SpaceToken[];
  typeStyles: TypeToken[];
  families: FamilyToken[];
  other: GenericToken[];
  layout: Record<string, string>;
  motion: { name: string; token: string; duration: string; easing: string }[];
}

export function resolveTokens(data: ProjectData): TokenSet {
  const overviewRow = rowsFor(data["overview"], "overview")[0];

  const colors: ColorToken[] = rowsFor(data["color"], "colors")
    .filter((r) => str(r, "name") || str(r, "light_value"))
    .map((r) => {
      const name = str(r, "name") || "untitled";
      return {
        name,
        token: str(r, "token") || `color-${slug(name)}`,
        role: str(r, "role"),
        light: str(r, "light_value"),
        dark: str(r, "dark_value") || str(r, "light_value"),
        intendedUse: str(r, "intended_use"),
        doNotUse: str(r, "do_not_use"),
        contrastPair: str(r, "contrast_pair"),
      };
    });

  const spacing: SpaceToken[] = rowsFor(data["spacing"], "spacing_scale")
    .filter((r) => str(r, "token") && str(r, "value"))
    .map((r) => ({
      token: str(r, "token"),
      value: str(r, "value"),
      use: str(r, "use"),
    }));

  const typeStyles: TypeToken[] = rowsFor(data["typography"], "type_styles")
    .filter((r) => str(r, "name"))
    .map((r) => {
      const name = str(r, "name");
      return {
        name,
        token: `text-${slug(name)}`,
        family: str(r, "family"),
        size: str(r, "size_rem"),
        weight: str(r, "weight"),
        lineHeight: str(r, "line_height"),
        letterSpacing: str(r, "letter_spacing"),
        useCase: str(r, "use_case"),
      };
    });

  const families: FamilyToken[] = rowsFor(data["typography"], "families")
    .filter((r) => str(r, "family"))
    .map((r) => ({
      family: str(r, "family"),
      role: str(r, "role"),
      fallback: str(r, "fallback"),
    }));

  const other: GenericToken[] = rowsFor(data["tokens"], "tokens")
    .filter((r) => str(r, "name"))
    .map((r) => ({
      name: str(r, "name"),
      category: str(r, "category"),
      layer: str(r, "layer"),
      value: str(r, "primitive_value"),
      light: str(r, "light_value"),
      dark: str(r, "dark_value"),
      meaning: str(r, "meaning"),
    }));

  const layoutRow = rowsFor(data["spacing"], "layout")[0];
  const layout: Record<string, string> = layoutRow
    ? {
        baseUnit: str(layoutRow, "base_unit"),
        columns: str(layoutRow, "columns"),
        gutter: str(layoutRow, "gutter"),
        containerNarrow: str(layoutRow, "container_narrow"),
        containerDefault: str(layoutRow, "container_default"),
        containerWide: str(layoutRow, "container_wide"),
        breakpoints: str(layoutRow, "breakpoints"),
      }
    : {};

  const motion = rowsFor(data["motion"], "motion")
    .filter((r) => str(r, "name"))
    .map((r) => {
      const name = str(r, "name");
      return {
        name,
        token: `motion-${slug(name)}`,
        duration: str(r, "duration"),
        easing: str(r, "easing"),
      };
    });

  return {
    systemName: overviewRow ? str(overviewRow, "system_name") || "Untitled system" : "Untitled system",
    version: overviewRow ? str(overviewRow, "version") || "0.1.0" : "0.1.0",
    owner: overviewRow ? str(overviewRow, "owner") : "",
    colors,
    spacing,
    typeStyles,
    families,
    other,
    layout,
    motion,
  };
}

/* ------------------------------------------------------------------ */
/* System-wide validation                                              */
/* ------------------------------------------------------------------ */

export type IssueSeverity = "error" | "warning";

export interface Issue {
  severity: IssueSeverity;
  sectionId: string;
  title: string;
  detail: string;
}

/**
 * Runs the rules the workbook states as non-negotiable across whatever the
 * project has filled in so far. This is what makes the tool an auditor rather
 * than a form: it answers "is this system actually valid?"
 */
export function validateSystem(data: ProjectData): Issue[] {
  const issues: Issue[] = [];
  const t = resolveTokens(data);

  /* --- Color: contrast and tinted neutrals ----------------------- */
  const surfaces = t.colors.filter((c) =>
    ["Surface", "Neutral"].includes(c.role)
  );
  const textColors = t.colors.filter((c) => c.role === "Text");

  for (const text of textColors) {
    for (const surface of surfaces) {
      for (const theme of ["light", "dark"] as const) {
        const fg = theme === "light" ? text.light : text.dark;
        const bg = theme === "light" ? surface.light : surface.dark;
        if (!parseColor(fg).valid || !parseColor(bg).valid) continue;
        const result = checkContrast(fg, bg);
        if (!result.passes.body) {
          issues.push({
            severity: result.passes.large ? "warning" : "error",
            sectionId: "color",
            title: `${text.name} on ${surface.name} fails body contrast (${theme})`,
            detail: `${result.display}:1 — WCAG AA requires 4.5:1 for normal text. ${
              result.passes.large
                ? "It does clear 3:1, so it is usable for large text only."
                : "It does not clear 3:1 either, so it fails for all text sizes."
            }`,
          });
        }
      }
    }
  }

  for (const c of t.colors.filter((c) => c.role === "Neutral")) {
    if (c.light && isPureGray(c.light)) {
      issues.push({
        severity: "warning",
        sectionId: "color",
        title: `${c.name} is a pure gray`,
        detail:
          "The color section requires neutrals to carry a slight hue from the primary brand color, at chroma 0.005–0.015 in OKLCH.",
      });
    }
  }

  for (const c of t.colors) {
    if (c.light && c.dark && c.light === c.dark && c.role !== "Brand") {
      issues.push({
        severity: "warning",
        sectionId: "color",
        title: `${c.name} has no dark theme value`,
        detail:
          "Light and dark values are identical. Dark mode must be designed intentionally, not inherited.",
      });
    }
    if (!c.role) {
      issues.push({
        severity: "error",
        sectionId: "color",
        title: `${c.name} has no assigned role`,
        detail: "Colors without roles are unmanaged and will drift.",
      });
    }
  }

  /* --- Typography: body size floor and measure -------------------- */
  for (const style of t.typeStyles) {
    const rem = parseFloat(style.size);
    if (Number.isFinite(rem) && rem > 0 && rem < 0.75) {
      issues.push({
        severity: "error",
        sectionId: "typography",
        title: `${style.name} is below the 12px floor`,
        detail: `${style.size}rem is smaller than 0.75rem. Never go below 12px for text users need to read.`,
      });
    }
    const isBody = /body|paragraph|default/i.test(style.name);
    if (isBody && Number.isFinite(rem) && rem < 1) {
      issues.push({
        severity: "error",
        sectionId: "typography",
        title: `${style.name} is below the 16px body minimum`,
        detail: "Body text stays fixed at 16px minimum across all breakpoints.",
      });
    }
    const lh = parseFloat(style.lineHeight);
    if (isBody && Number.isFinite(lh) && lh < 1.5) {
      issues.push({
        severity: "warning",
        sectionId: "typography",
        title: `${style.name} line-height is under 1.5`,
        detail:
          "Body text uses 1.5 line-height. WCAG also requires line spacing of at least 1.5× the font size.",
      });
    }
  }

  for (const f of t.families) {
    if (!f.fallback.trim()) {
      issues.push({
        severity: "warning",
        sectionId: "typography",
        title: `${f.family} has no fallback stack`,
        detail: "Every family needs a fallback so the system stays reliable across devices.",
      });
    }
  }

  /* --- Spacing: 4px base ------------------------------------------ */
  for (const s of t.spacing) {
    const px = parseFloat(s.value);
    if (Number.isFinite(px) && px % 4 !== 0) {
      issues.push({
        severity: "warning",
        sectionId: "spacing",
        title: `${s.token} (${s.value}) is off the 4px base`,
        detail: "The spacing scale uses a 4px base unit. Off-scale values reintroduce arbitrary spacing.",
      });
    }
  }

  /* --- Motion: banned properties and easing ----------------------- */
  for (const row of rowsFor(data["motion"], "motion")) {
    const props = row.values["properties"];
    const list = Array.isArray(props) ? props : [];
    const banned = list.filter((p) => p !== "transform" && p !== "opacity" && p !== "grid-template-rows");
    if (banned.length) {
      issues.push({
        severity: "warning",
        sectionId: "motion",
        title: `${str(row, "name")} animates ${banned.join(", ")}`,
        detail:
          "Only transform and opacity should be animated. Everything else causes layout recalculation and jank.",
      });
    }
    const easing = str(row, "easing").toLowerCase();
    if (/bounce|elastic|back/.test(easing)) {
      issues.push({
        severity: "error",
        sectionId: "motion",
        title: `${str(row, "name")} uses a banned easing curve`,
        detail: "Bounce and elastic curves are banned. Real objects decelerate smoothly.",
      });
    }
    if (easing.trim() === "ease") {
      issues.push({
        severity: "warning",
        sectionId: "motion",
        title: `${str(row, "name")} uses the bare \`ease\` keyword`,
        detail: "`ease` is a compromise that is rarely optimal. Choose an explicit cubic-bezier.",
      });
    }
    if (!str(row, "reduced").trim()) {
      issues.push({
        severity: "error",
        sectionId: "motion",
        title: `${str(row, "name")} has no reduced-motion fallback`,
        detail: "prefers-reduced-motion support is a system requirement, not optional polish.",
      });
    }
  }

  /* --- Components: the eight required states ---------------------- */
  const REQUIRED_STATES = [
    "Default",
    "Hover",
    "Focus",
    "Active",
    "Selected",
    "Disabled",
    "Loading",
    "Error",
  ];
  for (const row of rowsFor(data["components"], "inventory")) {
    if (str(row, "status") !== "Stable") continue;
    const declared = row.values["states"];
    const list = Array.isArray(declared) ? declared : [];
    const missing = REQUIRED_STATES.filter((s) => !list.includes(s));
    if (missing.length) {
      issues.push({
        severity: "warning",
        sectionId: "components",
        title: `${str(row, "name")} is Stable but missing ${missing.length} state${
          missing.length === 1 ? "" : "s"
        }`,
        detail: `Undocumented: ${missing.join(", ")}. Every interactive component must document all eight.`,
      });
    }
    if (str(row, "a11y_status") === "Failed — fixes needed") {
      issues.push({
        severity: "error",
        sectionId: "components",
        title: `${str(row, "name")} failed its accessibility audit but is marked Stable`,
        detail: "Elements that cannot meet accessibility requirements do not qualify for the system.",
      });
    }
  }

  /* --- Tokens: layering ------------------------------------------- */
  for (const tok of t.other) {
    if (tok.layer === "Component" && /^(#|oklch|rgb|hsl)/i.test(tok.value.trim())) {
      issues.push({
        severity: "warning",
        sectionId: "tokens",
        title: `${tok.name} hardcodes a raw value`,
        detail: "Component tokens should reference semantic tokens, not raw values.",
      });
    }
  }

  return issues;
}

/** Groups issues for the dashboard's health panel. */
export function issueSummary(issues: Issue[]) {
  return {
    errors: issues.filter((i) => i.severity === "error").length,
    warnings: issues.filter((i) => i.severity === "warning").length,
    bySection: issues.reduce<Record<string, number>>((acc, i) => {
      acc[i.sectionId] = (acc[i.sectionId] ?? 0) + 1;
      return acc;
    }, {}),
  };
}
