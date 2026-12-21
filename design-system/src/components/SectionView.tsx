"use client";

import { useState } from "react";
import type { Section } from "@design/content/types";
import { sectionProgress } from "@design/content";
import { useProject } from "./ProjectProvider";
import { Guidance } from "./Guidance";
import { WorksheetPanel, ChecklistPanel } from "./WorksheetEditor";
import { ColorLab } from "./ColorLab";
import { SpacingSpecimen, StateMatrix, TypeSpecimen } from "./Specimens";
import { SectionPager } from "./BuilderShell";
import { ProgressRing } from "./chrome";
import { validateSystem } from "@design/lib/tokens";

/**
 * A section page is the workbook's core unit: guidance on the left, the
 * worksheets that act on it on the right, and the live checks that the
 * section's own rules imply.
 */
export function SectionView({ section, base }: { section: Section; base: string }) {
  const { data } = useProject();
  const [guidanceOpen, setGuidanceOpen] = useState(true);

  const progress = sectionProgress(section, data[section.id]);
  const issues = validateSystem(data).filter((i) => i.sectionId === section.id);

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      {/* ---------------- Header ---------------- */}
      <header className="mb-8">
        <p
          className="mb-2 text-xs font-semibold tracking-wider uppercase"
          style={{ color: "var(--action-primary)", letterSpacing: "0.1em" }}
        >
          {section.part} · Section {section.number}
        </p>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
              {section.title}
            </h1>
            <p className="measure mt-2 text-[1.0625rem]" style={{ color: "var(--text-secondary)" }}>
              {section.summary}
            </p>
          </div>
          {progress.total > 0 ? (
            <div className="flex items-center gap-3">
              <ProgressRing
                ratio={progress.ratio}
                size={44}
                label={`Section ${Math.round(progress.ratio * 100)}% complete`}
              />
              <span className="text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
                {progress.completed} of {progress.total}
                <br />
                required
              </span>
            </div>
          ) : null}
        </div>

        <aside
          className="mt-5 rounded-lg p-4"
          style={{ background: "var(--surface-sunken)", borderLeft: "3px solid var(--action-primary)" }}
        >
          <p className="mb-1 text-xs font-semibold uppercase" style={{ color: "var(--action-primary)", letterSpacing: "0.08em" }}>
            Why this section matters
          </p>
          <p className="measure text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
            {section.whyItMatters}
          </p>
        </aside>
      </header>

      {/* ---------------- Live issues ---------------- */}
      {issues.length > 0 ? (
        <section
          className="mb-8 rounded-lg p-4"
          style={{
            background: "var(--surface-sunken)",
            borderLeft: `3px solid ${
              issues.some((i) => i.severity === "error") ? "var(--color-danger-500)" : "var(--color-warn-500)"
            }`,
          }}
        >
          <h2 className="mb-2 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            {issues.length} check{issues.length === 1 ? "" : "s"} failing in this section
          </h2>
          <ul className="flex flex-col gap-2">
            {issues.map((issue, i) => (
              <li key={i} className="text-[0.875rem]">
                <span
                  className="chip mr-2"
                  style={{
                    color: issue.severity === "error" ? "var(--color-danger-600)" : "var(--color-warn-700)",
                    borderColor: issue.severity === "error" ? "var(--color-danger-500)" : "var(--color-warn-500)",
                  }}
                >
                  {issue.severity === "error" ? "Error" : "Warning"}
                </span>
                <strong style={{ color: "var(--text-primary)" }}>{issue.title}</strong>
                <span style={{ color: "var(--text-secondary)" }}> — {issue.detail}</span>
              </li>
            ))}
          </ul>
        </section>
      ) : null}

      <div className="grid gap-8 lg:grid-cols-[minmax(0,7fr)_minmax(0,9fr)] lg:items-start">
        {/* ---------------- Guidance ---------------- */}
        <div className="lg:sticky lg:top-[73px] lg:max-h-[calc(100vh-96px)] lg:overflow-y-auto lg:pr-2">
          <button
            type="button"
            onClick={() => setGuidanceOpen((o) => !o)}
            aria-expanded={guidanceOpen}
            className="mb-4 flex w-full items-center justify-between rounded-md px-1 py-1 text-left lg:pointer-events-none"
            style={{ color: "var(--text-muted)" }}
          >
            <span className="text-xs font-semibold tracking-wider uppercase" style={{ letterSpacing: "0.1em" }}>
              Guidance
            </span>
            <span aria-hidden="true" className="lg:hidden">
              {guidanceOpen ? "▾" : "▸"}
            </span>
          </button>
          <div className={guidanceOpen ? "block" : "hidden lg:block"}>
            <Guidance blocks={section.guidance} />
          </div>
        </div>

        {/* ---------------- Work ---------------- */}
        <div className="flex flex-col gap-5">
          <h2 className="text-xs font-semibold tracking-wider uppercase" style={{ color: "var(--text-muted)", letterSpacing: "0.1em" }}>
            Your system
          </h2>

          {section.editor === "color" ? <ColorLab sectionId={section.id} /> : null}
          {section.editor === "typography" ? <TypeSpecimen sectionId={section.id} /> : null}
          {section.editor === "spacing" ? <SpacingSpecimen sectionId={section.id} /> : null}
          {section.editor === "components" ? <StateMatrix sectionId={section.id} /> : null}

          {section.worksheets.map((ws) => (
            <WorksheetPanel key={ws.key} sectionId={section.id} worksheet={ws} />
          ))}

          {(section.checklists ?? []).map((cl) => (
            <ChecklistPanel key={cl.key} sectionId={section.id} checklist={cl} />
          ))}
        </div>
      </div>

      <SectionPager sectionId={section.id} base={base} />
    </div>
  );
}
