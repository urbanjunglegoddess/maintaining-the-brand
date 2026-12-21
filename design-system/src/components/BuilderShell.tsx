"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { SECTIONS, sectionProgress, sectionsByPart, overallProgress } from "@design/content";
import { useProject } from "./ProjectProvider";
import { ProgressRing, SaveIndicator, ThemeToggle, Wordmark } from "./chrome";

export function BuilderShell({ children }: { children: React.ReactNode }) {
  const { project, data, loading, error, saveState, readOnly } = useProject();
  const pathname = usePathname();
  const [navOpen, setNavOpen] = useState(false);

  if (loading) {
    return (
      <main id="main" className="mx-auto max-w-2xl px-5 py-20 text-center">
        <p style={{ color: "var(--text-muted)" }}>Loading project…</p>
      </main>
    );
  }

  if (error && !project) {
    return (
      <main id="main" className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          {error}
        </h1>
        <Link href="/projects" className="btn btn-primary mt-6">
          Back to your systems
        </Link>
      </main>
    );
  }

  /* The printable workbook is its own document: no sidebar, no app header. */
  if (pathname.endsWith("/print")) {
    return <main id="main">{children}</main>;
  }

  const base = readOnly ? `/s/${project?.share_slug}` : `/projects/${project?.id}`;
  const progress = overallProgress(data);
  const parts = sectionsByPart();

  return (
    <div className="flex min-h-screen flex-col">
      <header
        className="sticky top-0 z-40 no-print"
        style={{
          background: "var(--surface-page)",
          borderBottom: "1px solid var(--border-subtle)",
        }}
      >
        <div className="flex flex-wrap items-center gap-3 px-4 py-2.5">
          <button
            type="button"
            className="btn btn-ghost lg:hidden"
            aria-expanded={navOpen}
            aria-controls="section-nav"
            onClick={() => setNavOpen((o) => !o)}
            style={{ minWidth: "44px", padding: "0 0.75rem" }}
          >
            <span aria-hidden="true">☰</span>
            <span className="sr-only">Sections</span>
          </button>

          <div className="hidden lg:block">
            <Wordmark href={readOnly ? "/" : "/projects"} />
          </div>

          <div className="flex min-w-0 flex-1 items-center gap-2">
            <span className="hidden lg:inline" style={{ color: "var(--text-muted)" }} aria-hidden="true">
              /
            </span>
            <span className="truncate text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
              {project?.name}
            </span>
            {readOnly ? <span className="chip">Read-only</span> : <SaveIndicator state={saveState} />}
          </div>

          <div className="flex items-center gap-2">
            <ProgressRing ratio={progress.ratio} label={`System ${Math.round(progress.ratio * 100)}% complete`} />
            {!readOnly ? (
              <Link href={`${base}/export`} className="btn btn-secondary" style={{ minHeight: "36px", fontSize: "0.8125rem" }}>
                Export
              </Link>
            ) : null}
            <ThemeToggle />
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* ---------------- Sidebar ---------------- */}
        <nav
          id="section-nav"
          aria-label="Workbook sections"
          className={`${navOpen ? "block" : "hidden"} w-full shrink-0 overflow-y-auto lg:sticky lg:top-[57px] lg:block lg:h-[calc(100vh-57px)] lg:w-72 no-print`}
          style={{ borderRight: "1px solid var(--border-subtle)", background: "var(--surface-page)" }}
        >
          <div className="p-3">
            <Link
              href={base}
              onClick={() => setNavOpen(false)}
              className="mb-3 flex items-center gap-2 rounded-md px-3 py-2 text-[0.875rem] font-medium"
              style={{
                background: pathname === base ? "var(--surface-sunken)" : "transparent",
                color: pathname === base ? "var(--text-primary)" : "var(--text-secondary)",
                minHeight: "40px",
              }}
            >
              Overview &amp; health
            </Link>

            {parts.map(({ part, sections }) => (
              <div key={part} className="mb-4">
                <h2
                  className="mb-1 px-3 text-[0.6875rem] font-semibold tracking-wider uppercase"
                  style={{ color: "var(--text-muted)", letterSpacing: "0.1em" }}
                >
                  {part}
                </h2>
                <ul>
                  {sections.map((section) => {
                    const href = `${base}/s/${section.id}`;
                    const active = pathname === href;
                    const p = sectionProgress(section, data[section.id]);
                    return (
                      <li key={section.id}>
                        <Link
                          href={href}
                          onClick={() => setNavOpen(false)}
                          aria-current={active ? "page" : undefined}
                          className="flex items-center gap-2 rounded-md px-3 py-1.5 text-[0.875rem]"
                          style={{
                            background: active ? "var(--surface-sunken)" : "transparent",
                            color: active ? "var(--text-primary)" : "var(--text-secondary)",
                            fontWeight: active ? 600 : 400,
                            minHeight: "40px",
                            borderLeft: active ? "2px solid var(--action-primary)" : "2px solid transparent",
                          }}
                        >
                          <span
                            aria-hidden="true"
                            className="w-4 shrink-0 text-right text-[0.75rem]"
                            style={{ color: "var(--text-muted)" }}
                          >
                            {section.number}
                          </span>
                          <span className="flex-1 truncate">{section.title}</span>
                          <StatusDot ratio={p.ratio} total={p.total} />
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </nav>

        <main id="main" className={`min-w-0 flex-1 ${navOpen ? "hidden lg:block" : "block"}`}>
          {children}
        </main>
      </div>
    </div>
  );
}

function StatusDot({ ratio, total }: { ratio: number; total: number }) {
  if (total === 0) return null;
  const complete = ratio >= 1;
  const started = ratio > 0;
  return (
    <span
      aria-label={complete ? "Complete" : started ? `${Math.round(ratio * 100)}% complete` : "Not started"}
      role="img"
      className="h-2 w-2 shrink-0 rounded-full"
      style={{
        background: complete
          ? "var(--color-ok-500)"
          : started
            ? "var(--color-warn-500)"
            : "var(--border-default)",
      }}
    />
  );
}

/** Previous / next links so the workbook can be worked straight through. */
export function SectionPager({ sectionId, base }: { sectionId: string; base: string }) {
  const index = SECTIONS.findIndex((s) => s.id === sectionId);
  const prev = index > 0 ? SECTIONS[index - 1] : null;
  const next = index < SECTIONS.length - 1 ? SECTIONS[index + 1] : null;

  return (
    <nav
      aria-label="Section navigation"
      className="mt-10 flex flex-wrap justify-between gap-3 pt-6 no-print"
      style={{ borderTop: "1px solid var(--border-subtle)" }}
    >
      {prev ? (
        <Link href={`${base}/s/${prev.id}`} className="btn btn-secondary">
          <span aria-hidden="true">←</span> {prev.title}
        </Link>
      ) : (
        <span />
      )}
      {next ? (
        <Link href={`${base}/s/${next.id}`} className="btn btn-primary">
          {next.title} <span aria-hidden="true">→</span>
        </Link>
      ) : (
        <Link href={`${base}/export`} className="btn btn-primary">
          Export the system <span aria-hidden="true">→</span>
        </Link>
      )}
    </nav>
  );
}
