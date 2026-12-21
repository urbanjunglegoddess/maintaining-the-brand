"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getSharedProject, type Project } from "@design/lib/repository";
import { ProjectProvider } from "./ProjectProvider";
import { BuilderShell } from "./BuilderShell";
import { OverviewDashboard } from "./OverviewDashboard";
import { SectionView } from "./SectionView";
import { PrintWorkbook } from "./PrintWorkbook";
import { getSection } from "@design/content";

type View = { kind: "overview" } | { kind: "section"; sectionId: string } | { kind: "print" };

/**
 * Public read-only view of a shared system. Loads by share slug, which RLS
 * permits for any project that has one.
 */
export function SharedView({ slug, view }: { slug: string; view: View }) {
  const [project, setProject] = useState<Project | null>(null);
  const [state, setState] = useState<"loading" | "ready" | "missing">("loading");

  useEffect(() => {
    let cancelled = false;
    getSharedProject(slug)
      .then((p) => {
        if (cancelled) return;
        setProject(p);
        setState(p ? "ready" : "missing");
      })
      .catch(() => {
        if (!cancelled) setState("missing");
      });
    return () => {
      cancelled = true;
    };
  }, [slug]);

  if (state === "loading") {
    return (
      <main id="main" className="mx-auto max-w-2xl px-5 py-20 text-center">
        <p style={{ color: "var(--text-muted)" }}>Loading…</p>
      </main>
    );
  }

  if (state === "missing" || !project) {
    return (
      <main id="main" className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          This link is not available
        </h1>
        <p className="mt-2" style={{ color: "var(--text-secondary)" }}>
          The system may have been unshared or deleted.
        </p>
        <Link href="/" className="btn btn-primary mt-6">
          Go to the workbook
        </Link>
      </main>
    );
  }

  if (view.kind === "print") {
    return (
      <ProjectProvider initialProject={project} readOnly>
        <PrintWorkbook />
      </ProjectProvider>
    );
  }

  const section = view.kind === "section" ? getSection(view.sectionId) : null;

  return (
    <ProjectProvider initialProject={project} readOnly>
      <BuilderShell>
        {view.kind === "overview" ? (
          <OverviewDashboard base={`/s/${slug}`} />
        ) : section ? (
          <SectionView section={section} base={`/s/${slug}`} />
        ) : (
          <p className="p-10 text-center" style={{ color: "var(--text-muted)" }}>
            No such section.
          </p>
        )}
      </BuilderShell>
    </ProjectProvider>
  );
}
