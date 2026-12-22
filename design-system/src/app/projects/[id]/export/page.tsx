"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useProject } from "@design/components/ProjectProvider";
import { EXPORT_FORMATS } from "@design/lib/export/formats";
import { overallProgress } from "@design/content";
import { validateSystem } from "@design/lib/tokens";
import { setShared, isSupabaseConfigured } from "@design/lib/repository";
import { track } from "@design/lib/analytics/client";
import type { FormatId } from "@design/lib/analytics/events";
import { AnalyticsConsent, useConsent } from "@design/components/AnalyticsConsent";

export default function ExportPage() {
  const { project, data, renameProject } = useProject();
  const [active, setActive] = useState(EXPORT_FORMATS[0].id);
  const [copied, setCopied] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [shareError, setShareError] = useState<string | null>(null);

  const format = EXPORT_FORMATS.find((f) => f.id === active) ?? EXPORT_FORMATS[0];
  const name = project?.name ?? "design-system";

  const consent = useConsent();
  const [exported, setExported] = useState(false);
  const [rating, setRating] = useState<1 | 2 | 3 | null>(null);

  const { output, buildFailed } = useMemo(() => {
    try {
      return { output: format.build(data, name), buildFailed: false };
    } catch (e) {
      return { output: `/* Export failed: ${e instanceof Error ? e.message : "unknown error"} */`, buildFailed: true };
    }
  }, [format, data, name]);

  function recordExport(ok: boolean) {
    const props = { format: format.id as FormatId };
    track(ok ? "export_succeeded" : "export_failed", { projectId: project?.id, props });
    if (ok) setExported(true);
  }

  function rate(value: 1 | 2 | 3) {
    setRating(value);
    track("feedback_given", { projectId: project?.id, props: { rating: value } });
  }

  const progress = overallProgress(data);
  const issues = validateSystem(data);
  const errors = issues.filter((i) => i.severity === "error").length;

  function download() {
    try {
      if (buildFailed) throw new Error("build failed");
      const blob = new Blob([output], { type: format.mime });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = format.filename(name);
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      recordExport(true);
    } catch {
      recordExport(false);
    }
  }

  async function copy() {
    try {
      if (buildFailed) throw new Error("build failed");
      await navigator.clipboard.writeText(output);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      recordExport(true);
    } catch {
      setCopied(false);
      recordExport(false);
    }
  }

  async function toggleShare() {
    if (!project) return;
    setSharing(true);
    setShareError(null);
    try {
      const slug = await setShared(project.id, !project.share_slug, project.name);
      renameProject({ share_slug: slug });
    } catch (e) {
      setShareError(e instanceof Error ? e.message : "Could not update sharing.");
    } finally {
      setSharing(false);
    }
  }

  const shareUrl =
    project?.share_slug && typeof window !== "undefined"
      ? `${window.location.origin}/s/${project.share_slug}`
      : null;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8">
      <header className="mb-8">
        <h1 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          Export
        </h1>
        <p className="measure mt-2 text-[1.0625rem]" style={{ color: "var(--text-secondary)" }}>
          Everything below is generated from what this project has recorded. Re-export after any change
          rather than editing the output by hand.
        </p>
      </header>

      {/* ---------------- Readiness ---------------- */}
      <section
        className="mb-8 rounded-lg p-4"
        style={{
          background: "var(--surface-sunken)",
          borderLeft: `3px solid ${
            errors > 0 ? "var(--color-danger-500)" : progress.ratio < 1 ? "var(--color-warn-500)" : "var(--color-ok-500)"
          }`,
        }}
      >
        <p className="text-[0.9375rem]" style={{ color: "var(--text-primary)" }}>
          {errors > 0 ? (
            <>
              <strong>{errors} error{errors === 1 ? "" : "s"} outstanding.</strong> You can export, but the
              system violates rules it declares as non-negotiable.
            </>
          ) : progress.ratio < 1 ? (
            <>
              <strong>{Math.round(progress.ratio * 100)}% complete.</strong> Exports reflect what is filled
              in — unfinished sections are simply omitted.
            </>
          ) : (
            <>
              <strong>Complete and passing every check.</strong> This system is ready to publish.
            </>
          )}
        </p>
      </section>

      {/* ---------------- Print workbook ---------------- */}
      <section className="surface mb-8 flex flex-wrap items-center justify-between gap-4 p-5">
        <div className="min-w-0">
          <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
            Print-ready workbook
          </h2>
          <p className="measure mt-1 text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
            The full document — cover, contents, all seventeen sections with their guidance, your completed
            worksheets, glossary, and change log. US Letter, 0.75in margins, grayscale-safe. Open it and
            print to PDF.
          </p>
        </div>
        <Link href={`/projects/${project?.id}/print`} className="btn btn-primary shrink-0">
          Open workbook
        </Link>
      </section>

      {/* ---------------- Share ---------------- */}
      <section className="surface mb-8 p-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
              Share a read-only link
            </h2>
            <p className="measure mt-1 text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
              {isSupabaseConfigured
                ? "Anyone with the link can read the system and its exports, but cannot change it."
                : "Local preview only. This link works in this browser on this device."}
            </p>
          </div>
          <button type="button" className="btn btn-secondary shrink-0" onClick={toggleShare} disabled={sharing}>
            {project?.share_slug ? "Stop sharing" : "Create link"}
          </button>
        </div>
        {shareUrl ? (
          <p
            className="mt-3 truncate rounded-md px-3 py-2 text-[0.8125rem]"
            style={{ background: "var(--surface-sunken)", color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
          >
            {shareUrl}
          </p>
        ) : null}
        {shareError ? (
          <p role="alert" className="mt-2 text-[0.8125rem]" style={{ color: "var(--color-danger-600)" }}>
            {shareError}
          </p>
        ) : null}
      </section>

      {/* ---------------- Code formats ---------------- */}
      <section>
        <div
          role="tablist"
          aria-label="Export formats"
          className="mb-4 flex flex-wrap gap-1.5"
          style={{ borderBottom: "1px solid var(--border-subtle)", paddingBottom: "0.75rem" }}
        >
          {EXPORT_FORMATS.map((f) => (
            <button
              key={f.id}
              type="button"
              role="tab"
              aria-selected={f.id === active}
              onClick={() => setActive(f.id)}
              className="rounded-md px-3 text-[0.875rem] font-medium"
              style={{
                minHeight: "40px",
                background: f.id === active ? "var(--action-primary)" : "transparent",
                color: f.id === active ? "#fff" : "var(--text-secondary)",
                border: `1px solid ${f.id === active ? "transparent" : "var(--border-subtle)"}`,
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        <p className="measure mb-4 text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
          {format.description}
        </p>

        <div className="mb-3 flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-primary" onClick={download}>
            Download {format.filename(name)}
          </button>
          <button type="button" className="btn btn-secondary" onClick={copy}>
            {copied ? "Copied" : "Copy to clipboard"}
          </button>
          <span className="text-xs" style={{ color: "var(--text-muted)" }}>
            {new Blob([output]).size.toLocaleString()} bytes
          </span>
        </div>

        <pre
          className="max-h-[520px] overflow-auto rounded-lg p-4 text-[0.8125rem] leading-relaxed"
          style={{
            background: "var(--surface-sunken)",
            border: "1px solid var(--border-subtle)",
            fontFamily: "var(--font-mono)",
            color: "var(--text-primary)",
          }}
        >
          <code>{output}</code>
        </pre>

        {consent === "granted" && exported ? (
          <div className="mt-4 flex flex-wrap items-center gap-2" role="group" aria-label="Was this export useful?">
            <span className="text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
              {rating ? "Thanks — noted." : "Was this export useful? (optional)"}
            </span>
            {!rating
              ? ([
                  [1, "Not really"],
                  [2, "Somewhat"],
                  [3, "Very"],
                ] as const).map(([value, label]) => (
                  <button key={value} type="button" className="btn btn-secondary" onClick={() => rate(value)}>
                    {label}
                  </button>
                ))
              : null}
          </div>
        ) : null}
      </section>

      <div className="mt-10">
        <AnalyticsConsent />
      </div>
    </div>
  );
}
