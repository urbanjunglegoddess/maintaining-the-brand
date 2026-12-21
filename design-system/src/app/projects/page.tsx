"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { overallProgress } from "@/content";
import { validateSystem, issueSummary } from "@/lib/tokens";
import {
  createProject,
  deleteProject,
  duplicateProject,
  listProjects,
  updateProject,
  type Project,
} from "@/lib/repository";
import type { ProjectData } from "@/content/types";
import { ProgressRing, ThemeToggle, Wordmark } from "@/components/chrome";
import { AuthBar } from "@/components/AuthBar";

export default function ProjectsPage() {
  const router = useRouter();
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [client, setClient] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);

  const load = useCallback(() => {
    listProjects()
      .then((p) => {
        setProjects(p);
        setError(null);
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : "Could not load projects."))
      .finally(() => setLoading(false));
  }, []);

  useEffect(load, [load]);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    try {
      const project = await createProject({ name: name.trim(), client: client.trim() || undefined });
      router.push(`/projects/${project.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not create the project.");
    }
  }

  async function handleImport(file: File) {
    try {
      const text = await file.text();
      const parsed = JSON.parse(text) as { name?: string; data?: ProjectData };
      if (!parsed.data || typeof parsed.data !== "object") {
        throw new Error("That file is not a workbook project export.");
      }
      const project = await createProject({ name: parsed.name || file.name.replace(/\.json$/i, "") });
      await updateProject(project.id, { data: parsed.data });
      router.push(`/projects/${project.id}`);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not import that file.");
    }
  }

  return (
    <>
      <header style={{ borderBottom: "1px solid var(--border-subtle)" }}>
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-4 px-5 py-3">
          <Wordmark />
          <div className="flex flex-wrap items-center gap-3">
            <AuthBar onAuthChange={load} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-6xl px-5 py-10">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
              Your systems
            </h1>
            <p className="mt-1 text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
              One workbook per project, product, or client.
            </p>
          </div>
          <div className="flex gap-2">
            <input
              ref={fileInput}
              type="file"
              accept="application/json"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) void handleImport(file);
                e.target.value = "";
              }}
            />
            <button type="button" className="btn btn-secondary" onClick={() => fileInput.current?.click()}>
              Import
            </button>
            <button type="button" className="btn btn-primary" onClick={() => setCreating((c) => !c)}>
              New system
            </button>
          </div>
        </div>

        {error ? (
          <p
            role="alert"
            className="mb-6 rounded-lg p-4 text-[0.9375rem]"
            style={{
              background: "var(--color-danger-100)",
              color: "var(--color-danger-600)",
              borderLeft: "3px solid var(--color-danger-500)",
            }}
          >
            {error}
          </p>
        ) : null}

        {creating ? (
          <form onSubmit={handleCreate} className="surface mb-8 flex flex-wrap items-end gap-3 p-5">
            <div className="min-w-[220px] flex-1">
              <label
                htmlFor="new-name"
                className="mb-1 block text-[0.8125rem] font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                System name
              </label>
              <input
                id="new-name"
                className="field"
                autoFocus
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Canopy"
                style={{ minHeight: "44px" }}
              />
            </div>
            <div className="min-w-[180px] flex-1">
              <label
                htmlFor="new-client"
                className="mb-1 block text-[0.8125rem] font-medium"
                style={{ color: "var(--text-primary)" }}
              >
                Client or product <span style={{ color: "var(--text-muted)" }}>(optional)</span>
              </label>
              <input
                id="new-client"
                className="field"
                value={client}
                onChange={(e) => setClient(e.target.value)}
                style={{ minHeight: "44px" }}
              />
            </div>
            <button type="submit" className="btn btn-primary">
              Create
            </button>
            <button type="button" className="btn btn-ghost" onClick={() => setCreating(false)}>
              Cancel
            </button>
          </form>
        ) : null}

        {loading ? (
          <p style={{ color: "var(--text-muted)" }}>Loading…</p>
        ) : projects.length === 0 ? (
          <div
            className="rounded-xl p-12 text-center"
            style={{ background: "var(--surface-sunken)", border: "1px dashed var(--border-default)" }}
          >
            <h2 className="text-lg font-semibold" style={{ color: "var(--text-primary)" }}>
              No systems yet
            </h2>
            <p className="mx-auto mt-2 max-w-md text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
              Create your first workbook. You will be walked through seventeen sections, from design
              principles to the audit calendar that keeps the system honest.
            </p>
            <button type="button" className="btn btn-primary mt-6" onClick={() => setCreating(true)}>
              Create a system
            </button>
          </div>
        ) : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {projects.map((project) => (
              <ProjectCard key={project.id} project={project} onChanged={load} onError={setError} />
            ))}
          </ul>
        )}
      </main>
    </>
  );
}

/* ------------------------------------------------------------------ */

function ProjectCard({
  project,
  onChanged,
  onError,
}: {
  project: Project;
  onChanged: () => void;
  onError: (message: string) => void;
}) {
  const [confirming, setConfirming] = useState(false);
  const data = project.data ?? {};
  const progress = overallProgress(data);
  const issues = issueSummary(validateSystem(data));

  return (
    <li className="surface flex flex-col p-5">
      <div className="mb-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <Link
            href={`/projects/${project.id}`}
            className="block truncate text-base font-semibold"
            style={{ color: "var(--text-primary)" }}
          >
            {project.name}
          </Link>
          {project.client ? (
            <p className="truncate text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
              {project.client}
            </p>
          ) : null}
        </div>
        <ProgressRing ratio={progress.ratio} label={`${Math.round(progress.ratio * 100)}% complete`} />
      </div>

      <div className="mb-4 flex flex-wrap gap-1.5">
        <span className="chip">
          {progress.sectionsComplete}/17 sections done
        </span>
        {issues.errors > 0 ? (
          <span className="chip" style={{ color: "var(--color-danger-600)", borderColor: "var(--color-danger-500)" }}>
            {issues.errors} error{issues.errors === 1 ? "" : "s"}
          </span>
        ) : null}
        {issues.warnings > 0 ? (
          <span className="chip" style={{ color: "var(--color-warn-700)", borderColor: "var(--color-warn-500)" }}>
            {issues.warnings} warning{issues.warnings === 1 ? "" : "s"}
          </span>
        ) : null}
        {project.share_slug ? <span className="chip">Shared</span> : null}
      </div>

      <div className="mt-auto flex flex-wrap gap-2 pt-2" style={{ borderTop: "1px solid var(--border-subtle)" }}>
        <Link href={`/projects/${project.id}`} className="btn btn-ghost" style={{ minHeight: "36px", fontSize: "0.8125rem" }}>
          Open
        </Link>
        <button
          type="button"
          className="btn btn-ghost"
          style={{ minHeight: "36px", fontSize: "0.8125rem" }}
          onClick={async () => {
            try {
              await duplicateProject(project.id, `${project.name} copy`);
              onChanged();
            } catch (e) {
              onError(e instanceof Error ? e.message : "Could not duplicate.");
            }
          }}
        >
          Duplicate
        </button>
        {confirming ? (
          <>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ minHeight: "36px", fontSize: "0.8125rem", color: "var(--color-danger-600)" }}
              onClick={async () => {
                try {
                  await deleteProject(project.id);
                  onChanged();
                } catch (e) {
                  onError(e instanceof Error ? e.message : "Could not delete.");
                }
              }}
            >
              Confirm delete
            </button>
            <button
              type="button"
              className="btn btn-ghost"
              style={{ minHeight: "36px", fontSize: "0.8125rem" }}
              onClick={() => setConfirming(false)}
            >
              Cancel
            </button>
          </>
        ) : (
          <button
            type="button"
            className="btn btn-ghost"
            style={{ minHeight: "36px", fontSize: "0.8125rem" }}
            onClick={() => setConfirming(true)}
          >
            Delete
          </button>
        )}
      </div>
    </li>
  );
}
