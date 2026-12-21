"use client";

import Link from "next/link";
import { SECTIONS, overallProgress, sectionProgress, sectionsByPart } from "@design/content";
import { useProject } from "./ProjectProvider";
import { ProgressRing } from "./chrome";
import { resolveTokens, validateSystem } from "@design/lib/tokens";
import { parseColor, readableTextOn } from "@design/lib/color";

export function OverviewDashboard({ base }: { base: string }) {
  const { project, data, readOnly } = useProject();
  const progress = overallProgress(data);
  const issues = validateSystem(data);
  const tokens = resolveTokens(data);
  const parts = sectionsByPart();

  const errors = issues.filter((i) => i.severity === "error");
  const warnings = issues.filter((i) => i.severity === "warning");

  /* The next unfinished section, so "continue" always has somewhere to go. */
  const nextSection =
    SECTIONS.find((s) => {
      const p = sectionProgress(s, data[s.id]);
      return p.total > 0 && p.completed < p.total;
    }) ?? SECTIONS[0];

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <header className="mb-8 flex flex-wrap items-start justify-between gap-6">
        <div className="min-w-0">
          <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
            {project?.name}
          </h1>
          {project?.client ? (
            <p className="mt-1 text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
              {project.client}
            </p>
          ) : null}
          <p className="measure mt-3 text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
            {progress.completed} of {progress.total} required entries recorded across{" "}
            {SECTIONS.length} sections. {progress.sectionsComplete} section
            {progress.sectionsComplete === 1 ? "" : "s"} complete.
          </p>
          {!readOnly ? (
            <div className="mt-5 flex flex-wrap gap-2">
              <Link href={`${base}/s/${nextSection.id}`} className="btn btn-primary">
                Continue with {nextSection.title}
              </Link>
              <Link href={`${base}/export`} className="btn btn-secondary">
                Export
              </Link>
            </div>
          ) : null}
        </div>
        <ProgressRing ratio={progress.ratio} size={96} label={`${Math.round(progress.ratio * 100)}% complete`} />
      </header>

      {/* ---------------- Health ---------------- */}
      <section className="mb-8 grid gap-4 sm:grid-cols-3">
        <Stat
          label="Errors"
          value={errors.length}
          tone={errors.length ? "var(--color-danger-600)" : "var(--color-ok-500)"}
          detail={errors.length ? "Rules the workbook states as non-negotiable" : "No hard rules broken"}
        />
        <Stat
          label="Warnings"
          value={warnings.length}
          tone={warnings.length ? "var(--color-warn-700)" : "var(--color-ok-500)"}
          detail={warnings.length ? "Deviations worth a deliberate decision" : "Nothing flagged"}
        />
        <Stat
          label="Tokens defined"
          value={
            tokens.colors.length + tokens.spacing.length + tokens.typeStyles.length + tokens.other.length
          }
          tone="var(--text-primary)"
          detail="Colors, spacing, type styles, and other tokens"
        />
      </section>

      {/* ---------------- Palette preview ---------------- */}
      {tokens.colors.length > 0 ? (
        <section className="surface mb-8 p-5">
          <h2 className="mb-3 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Palette
          </h2>
          <div className="flex flex-wrap gap-1.5">
            {tokens.colors.map((c) => {
              const parsed = parseColor(c.light);
              return (
                <div
                  key={c.token}
                  className="flex flex-col justify-end rounded-md p-2"
                  title={`${c.name}${c.role ? ` · ${c.role}` : ""}`}
                  style={{
                    background: parsed.valid ? parsed.hex : "var(--surface-sunken)",
                    color: parsed.valid ? readableTextOn(parsed.hex) : "var(--text-muted)",
                    width: "104px",
                    height: "64px",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <span className="truncate text-[0.6875rem] font-semibold">{c.name}</span>
                </div>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* ---------------- Issues ---------------- */}
      {issues.length > 0 ? (
        <section className="surface mb-8 p-5">
          <h2 className="mb-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
            Open checks
          </h2>
          <p className="mb-4 text-xs" style={{ color: "var(--text-muted)" }}>
            Computed from what you have entered, against the rules each section states.
          </p>
          <ul className="flex flex-col gap-3">
            {issues.slice(0, 20).map((issue, i) => (
              <li key={i} className="flex flex-wrap items-baseline gap-2 text-[0.875rem]">
                <span
                  className="chip"
                  style={{
                    color: issue.severity === "error" ? "var(--color-danger-600)" : "var(--color-warn-700)",
                    borderColor: issue.severity === "error" ? "var(--color-danger-500)" : "var(--color-warn-500)",
                  }}
                >
                  {issue.severity === "error" ? "Error" : "Warning"}
                </span>
                <Link
                  href={`${base}/s/${issue.sectionId}`}
                  className="font-semibold"
                  style={{ color: "var(--text-primary)" }}
                >
                  {issue.title}
                </Link>
                <span style={{ color: "var(--text-secondary)" }}>{issue.detail}</span>
              </li>
            ))}
          </ul>
          {issues.length > 20 ? (
            <p className="mt-3 text-xs" style={{ color: "var(--text-muted)" }}>
              …and {issues.length - 20} more.
            </p>
          ) : null}
        </section>
      ) : null}

      {/* ---------------- Section grid ---------------- */}
      <section>
        <h2 className="mb-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
          Sections
        </h2>
        <div className="flex flex-col gap-6">
          {parts.map(({ part, sections }) => (
            <div key={part}>
              <h3
                className="mb-2 text-xs font-semibold tracking-wider uppercase"
                style={{ color: "var(--text-muted)", letterSpacing: "0.1em" }}
              >
                {part}
              </h3>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {sections.map((section) => {
                  const p = sectionProgress(section, data[section.id]);
                  return (
                    <li key={section.id}>
                      <Link
                        href={`${base}/s/${section.id}`}
                        className="surface flex h-full items-start gap-3 p-4 transition-colors"
                        style={{ textDecoration: "none" }}
                      >
                        <ProgressRing ratio={p.ratio} size={32} label="" />
                        <span className="min-w-0">
                          <span className="block text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
                            {section.number}. {section.title}
                          </span>
                          <span className="mt-0.5 block text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
                            {p.total === 0
                              ? section.summary
                              : p.completed === p.total
                                ? "Complete"
                                : p.missing[0] ?? section.summary}
                          </span>
                        </span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function Stat({
  label,
  value,
  tone,
  detail,
}: {
  label: string;
  value: number;
  tone: string;
  detail: string;
}) {
  return (
    <div className="surface p-5">
      <p className="text-xs font-semibold uppercase" style={{ color: "var(--text-muted)", letterSpacing: "0.08em" }}>
        {label}
      </p>
      <p className="mt-1 text-3xl font-bold" style={{ color: tone }}>
        {value}
      </p>
      <p className="mt-1 text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
        {detail}
      </p>
    </div>
  );
}
