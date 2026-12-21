import type { ProjectData } from "@design/content/types";
import { SECTIONS, rowsFor, sectionProgress } from "@design/content";
import { resolveTokens, str, validateSystem, type TokenSet } from "../tokens";
import { parseColor } from "../color";

function kebab(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function header(t: TokenSet, format: string): string {
  return `${t.systemName} — ${format}
Version ${t.version}${t.owner ? ` · Owned by ${t.owner}` : ""}
Generated ${new Date().toISOString().slice(0, 10)} by the Design System Workbook.
Do not edit by hand — regenerate from the workbook instead.`;
}

/* ------------------------------------------------------------------ */
/* CSS custom properties                                               */
/* ------------------------------------------------------------------ */

export function toCss(data: ProjectData): string {
  const t = resolveTokens(data);
  const lines: string[] = [`/*\n${header(t, "CSS custom properties")}\n*/\n`];

  lines.push(":root {");

  if (t.families.length) {
    lines.push("  /* Font families */");
    for (const f of t.families) {
      const stack = f.fallback ? `${f.family}, ${f.fallback}` : f.family;
      lines.push(`  --font-${kebab(f.role || f.family)}: ${stack};`);
    }
    lines.push("");
  }

  if (t.typeStyles.length) {
    lines.push("  /* Type scale */");
    for (const s of t.typeStyles) {
      const base = `--${kebab(s.token)}`;
      if (s.size) lines.push(`  ${base}-size: ${s.size}rem;`);
      if (s.weight) lines.push(`  ${base}-weight: ${s.weight};`);
      if (s.lineHeight) lines.push(`  ${base}-line-height: ${s.lineHeight};`);
      if (s.letterSpacing) lines.push(`  ${base}-letter-spacing: ${s.letterSpacing};`);
    }
    lines.push("");
  }

  if (t.spacing.length) {
    lines.push("  /* Spacing */");
    for (const s of t.spacing) {
      lines.push(`  --${kebab(s.token)}: ${s.value};${s.use ? ` /* ${s.use} */` : ""}`);
    }
    lines.push("");
  }

  if (t.colors.length) {
    lines.push("  /* Color — light theme */");
    for (const c of t.colors) {
      const parsed = parseColor(c.light);
      const value = parsed.valid ? parsed.oklchCss : c.light;
      lines.push(`  --${kebab(c.token)}: ${value};${c.role ? ` /* ${c.role} */` : ""}`);
    }
    lines.push("");
  }

  if (t.motion.length) {
    lines.push("  /* Motion */");
    for (const m of t.motion) {
      if (m.duration) lines.push(`  --${kebab(m.token)}-duration: ${m.duration};`);
      if (m.easing) lines.push(`  --${kebab(m.token)}-easing: ${m.easing};`);
    }
    lines.push("");
  }

  const layout = t.layout;
  const layoutEntries = Object.entries(layout).filter(([, v]) => v);
  if (layoutEntries.length) {
    lines.push("  /* Layout */");
    for (const [k, v] of layoutEntries) {
      if (k === "breakpoints") continue;
      lines.push(`  --layout-${kebab(k)}: ${v};`);
    }
  }

  lines.push("}");

  const themed = t.colors.filter((c) => c.dark && c.dark !== c.light);
  if (themed.length) {
    lines.push("");
    lines.push("/* Dark theme — designed, not inverted. */");
    lines.push('[data-theme="dark"] {');
    for (const c of themed) {
      const parsed = parseColor(c.dark);
      lines.push(`  --${kebab(c.token)}: ${parsed.valid ? parsed.oklchCss : c.dark};`);
    }
    lines.push("}");
    lines.push("");
    lines.push("@media (prefers-color-scheme: dark) {");
    lines.push('  :root:not([data-theme="light"]) {');
    for (const c of themed) {
      const parsed = parseColor(c.dark);
      lines.push(`    --${kebab(c.token)}: ${parsed.valid ? parsed.oklchCss : c.dark};`);
    }
    lines.push("  }");
    lines.push("}");
  }

  // Section 9 states reduced motion is a system requirement, so it ships
  // with the tokens rather than waiting to be remembered.
  lines.push("");
  lines.push("@media (prefers-reduced-motion: reduce) {");
  lines.push("  *, *::before, *::after {");
  lines.push("    animation-duration: 0.01ms !important;");
  lines.push("    animation-iteration-count: 1 !important;");
  lines.push("    transition-duration: 0.01ms !important;");
  lines.push("    scroll-behavior: auto !important;");
  lines.push("  }");
  lines.push("}");

  return lines.join("\n") + "\n";
}

/* ------------------------------------------------------------------ */
/* Tailwind v4 theme                                                   */
/* ------------------------------------------------------------------ */

export function toTailwind(data: ProjectData): string {
  const t = resolveTokens(data);
  const lines: string[] = [
    `/*\n${header(t, "Tailwind CSS v4 theme")}\n\nImport this after \`@import "tailwindcss";\`.\n*/\n`,
    "@theme {",
  ];

  for (const f of t.families) {
    const stack = f.fallback ? `${f.family}, ${f.fallback}` : f.family;
    lines.push(`  --font-${kebab(f.role || f.family)}: ${stack};`);
  }
  if (t.families.length) lines.push("");

  for (const c of t.colors) {
    const parsed = parseColor(c.light);
    lines.push(`  --color-${kebab(c.name)}: ${parsed.valid ? parsed.oklchCss : c.light};`);
  }
  if (t.colors.length) lines.push("");

  for (const s of t.spacing) {
    const name = kebab(s.token).replace(/^space-/, "");
    lines.push(`  --spacing-${name}: ${s.value};`);
  }
  if (t.spacing.length) lines.push("");

  for (const s of t.typeStyles) {
    if (s.size) lines.push(`  --text-${kebab(s.name)}: ${s.size}rem;`);
    if (s.lineHeight) lines.push(`  --text-${kebab(s.name)}--line-height: ${s.lineHeight};`);
    if (s.weight) lines.push(`  --text-${kebab(s.name)}--font-weight: ${s.weight};`);
  }

  lines.push("}");
  return lines.join("\n") + "\n";
}

/* ------------------------------------------------------------------ */
/* W3C Design Tokens (DTCG)                                            */
/* ------------------------------------------------------------------ */

type DtcgNode = { $type?: string; $value?: unknown; $description?: string } | Record<string, unknown>;

export function toDtcgJson(data: ProjectData): string {
  const t = resolveTokens(data);
  const doc: Record<string, DtcgNode | string> = {
    $description: `${t.systemName} v${t.version} — generated by the Design System Workbook.`,
  };

  if (t.colors.length) {
    const group: Record<string, DtcgNode> = {};
    for (const c of t.colors) {
      const parsed = parseColor(c.light);
      group[kebab(c.name)] = {
        $type: "color",
        $value: parsed.valid ? parsed.hex : c.light,
        $description: [c.role && `Role: ${c.role}`, c.intendedUse, c.doNotUse && `Do not use for: ${c.doNotUse}`]
          .filter(Boolean)
          .join(" · "),
        $extensions: {
          "com.designsystemworkbook": {
            role: c.role,
            oklch: parsed.valid ? parsed.oklchCss : null,
            themes: { light: c.light, dark: c.dark },
            contrastPair: c.contrastPair,
          },
        },
      } as DtcgNode;
    }
    doc.color = group;
  }

  if (t.spacing.length) {
    const group: Record<string, DtcgNode> = {};
    for (const s of t.spacing) {
      group[kebab(s.token).replace(/^space-/, "")] = {
        $type: "dimension",
        $value: s.value,
        $description: s.use,
      };
    }
    doc.spacing = group;
  }

  if (t.typeStyles.length) {
    const group: Record<string, DtcgNode> = {};
    for (const s of t.typeStyles) {
      group[kebab(s.name)] = {
        $type: "typography",
        $value: {
          fontFamily: s.family || undefined,
          fontSize: s.size ? `${s.size}rem` : undefined,
          fontWeight: s.weight || undefined,
          lineHeight: s.lineHeight || undefined,
          letterSpacing: s.letterSpacing || undefined,
        },
        $description: s.useCase,
      } as DtcgNode;
    }
    doc.typography = group;
  }

  if (t.motion.length) {
    const group: Record<string, DtcgNode> = {};
    for (const m of t.motion) {
      group[kebab(m.name)] = {
        $type: "transition",
        $value: { duration: m.duration || undefined, timingFunction: m.easing || undefined },
      } as DtcgNode;
    }
    doc.motion = group;
  }

  if (t.other.length) {
    const group: Record<string, DtcgNode> = {};
    for (const tok of t.other) {
      group[kebab(tok.name)] = {
        $value: tok.value,
        $description: [tok.layer && `${tok.layer} token`, tok.meaning].filter(Boolean).join(" · "),
      } as DtcgNode;
    }
    doc.other = group;
  }

  return JSON.stringify(doc, null, 2) + "\n";
}

/* ------------------------------------------------------------------ */
/* Markdown documentation                                              */
/* ------------------------------------------------------------------ */

export function toMarkdown(data: ProjectData): string {
  const t = resolveTokens(data);
  const issues = validateSystem(data);
  const out: string[] = [];

  out.push(`# ${t.systemName}`);
  out.push("");
  out.push(`Version ${t.version}${t.owner ? ` · Owned by ${t.owner}` : ""}`);
  out.push("");
  out.push(`_Generated ${new Date().toISOString().slice(0, 10)} from the Design System Workbook._`);
  out.push("");

  out.push("## Contents");
  out.push("");
  for (const section of SECTIONS) {
    out.push(`${section.number}. [${section.title}](#${kebab(section.title)})`);
  }
  out.push("");

  for (const section of SECTIONS) {
    const entry = data[section.id];
    const progress = sectionProgress(section, entry);
    out.push("---");
    out.push("");
    out.push(`## ${section.title}`);
    out.push("");
    out.push(`_${section.summary}_`);
    out.push("");
    if (progress.total > 0) {
      out.push(
        `**Completion:** ${progress.completed}/${progress.total} (${Math.round(progress.ratio * 100)}%)`
      );
      out.push("");
    }

    for (const ws of section.worksheets) {
      const rows = rowsFor(entry, ws.key);
      const filled = rows.filter((r) =>
        ws.fields.some((f) => {
          const v = r.values[f.key];
          return v !== null && v !== undefined && String(v).trim() !== "";
        })
      );
      if (!filled.length) continue;

      out.push(`### ${ws.title}`);
      out.push("");

      if (ws.mode === "single") {
        const row = filled[0];
        for (const f of ws.fields) {
          const value = str(row, f.key);
          if (value) out.push(`- **${f.label}:** ${value}`);
        }
        out.push("");
      } else {
        for (const row of filled) {
          const title = ws.titleField ? str(row, ws.titleField) : "";
          out.push(`#### ${title || "Untitled"}`);
          out.push("");
          for (const f of ws.fields) {
            if (f.key === ws.titleField) continue;
            const value = str(row, f.key);
            if (value) out.push(`- **${f.label}:** ${value}`);
          }
          out.push("");
        }
      }
    }

    for (const cl of section.checklists ?? []) {
      const state = entry?.checklists?.[cl.key] ?? {};
      if (!Object.values(state).some(Boolean)) continue;
      out.push(`### ${cl.title}`);
      out.push("");
      for (const item of cl.items) {
        out.push(`- [${state[item.key] ? "x" : " "}] ${item.label}`);
      }
      out.push("");
    }
  }

  if (issues.length) {
    out.push("---");
    out.push("");
    out.push("## Open issues");
    out.push("");
    out.push("Automated checks against the workbook's stated rules.");
    out.push("");
    for (const issue of issues) {
      out.push(`- **${issue.severity === "error" ? "Error" : "Warning"} · ${issue.title}** — ${issue.detail}`);
    }
    out.push("");
  }

  return out.join("\n");
}

/* ------------------------------------------------------------------ */
/* Project JSON (portable backup)                                      */
/* ------------------------------------------------------------------ */

export function toProjectJson(name: string, data: ProjectData): string {
  return (
    JSON.stringify(
      {
        format: "design-system-workbook/v1",
        exportedAt: new Date().toISOString(),
        name,
        data,
      },
      null,
      2
    ) + "\n"
  );
}

export interface ExportFormat {
  id: string;
  label: string;
  description: string;
  filename: (systemName: string) => string;
  mime: string;
  language: string;
  build: (data: ProjectData, name: string) => string;
}

export const EXPORT_FORMATS: ExportFormat[] = [
  {
    id: "css",
    label: "CSS custom properties",
    description:
      "Light and dark themes as custom properties, plus the reduced-motion block the motion section requires.",
    filename: (n) => `${kebab(n) || "design-system"}.css`,
    mime: "text/css",
    language: "css",
    build: (d) => toCss(d),
  },
  {
    id: "tailwind",
    label: "Tailwind v4 theme",
    description: "An @theme block mapping your colors, spacing, and type scale onto Tailwind utilities.",
    filename: (n) => `${kebab(n) || "design-system"}.theme.css`,
    mime: "text/css",
    language: "css",
    build: (d) => toTailwind(d),
  },
  {
    id: "dtcg",
    label: "Design tokens (W3C)",
    description:
      "DTCG-format JSON that Figma Variables, Style Dictionary, and Tokens Studio can consume.",
    filename: (n) => `${kebab(n) || "design-system"}.tokens.json`,
    mime: "application/json",
    language: "json",
    build: (d) => toDtcgJson(d),
  },
  {
    id: "markdown",
    label: "Documentation (Markdown)",
    description: "The full written system — every completed worksheet, in workbook order.",
    filename: (n) => `${kebab(n) || "design-system"}.md`,
    mime: "text/markdown",
    language: "markdown",
    build: (d) => toMarkdown(d),
  },
  {
    id: "project",
    label: "Project backup (JSON)",
    description: "Everything this project holds, re-importable into any workbook instance.",
    filename: (n) => `${kebab(n) || "design-system"}.project.json`,
    mime: "application/json",
    language: "json",
    build: (d, n) => toProjectJson(n, d),
  },
];
