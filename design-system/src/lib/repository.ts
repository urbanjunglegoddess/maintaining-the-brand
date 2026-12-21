"use client";

import type { ProjectData } from "@design/content/types";
import { getSupabase, isSupabaseConfigured } from "./supabase/client";

export interface Project {
  id: string;
  owner_id: string | null;
  name: string;
  client: string | null;
  description: string | null;
  accent: string;
  status: "draft" | "active" | "published" | "archived";
  data: ProjectData;
  share_slug: string | null;
  created_at: string;
  updated_at: string;
}

export type NewProject = Pick<Project, "name"> &
  Partial<Pick<Project, "client" | "description" | "accent" | "data">>;

const LOCAL_KEY = "dsw:projects";

/* ------------------------------------------------------------------ */
/* Local backend                                                       */
/* ------------------------------------------------------------------ */

function readLocal(): Project[] {
  if (typeof window === "undefined") return [];
  const raw = window.localStorage.getItem(LOCAL_KEY);
  const projects = raw ? JSON.parse(raw) : [];
  if (!Array.isArray(projects)) throw new Error("Unable to read project storage.");
  return projects;
}

function writeLocal(projects: Project[]) {
  window.localStorage.setItem(LOCAL_KEY, JSON.stringify(projects));
}

function uid(): string {
  return typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `local-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/* ------------------------------------------------------------------ */
/* Repository                                                          */
/* ------------------------------------------------------------------ */

export async function listProjects(): Promise<Project[]> {
  const supabase = getSupabase();
  if (!supabase) {
    return readLocal().sort((a, b) => b.updated_at.localeCompare(a.updated_at));
  }
  const { data, error } = await supabase
    .from("projects")
    .select("*")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []) as Project[];
}

export async function getProject(id: string): Promise<Project | null> {
  const supabase = getSupabase();
  if (!supabase) {
    return readLocal().find((p) => p.id === id) ?? null;
  }
  const { data, error } = await supabase.from("projects").select("*").eq("id", id).maybeSingle();
  if (error) throw error;
  return (data as Project) ?? null;
}

export async function getSharedProject(slug: string): Promise<Project | null> {
  const supabase = getSupabase();
  if (!supabase) {
    return readLocal().find((p) => p.share_slug === slug) ?? null;
  }
  const { data, error } = await supabase.rpc("shared_design_project", { requested_slug: slug }).maybeSingle();
  if (error) throw error;
  return (data as Project) ?? null;
}

export function namedProject(name: string): ProjectData {
  return {
    overview: {
      sectionId: "overview",
      worksheets: { overview: [{ id: "overview-overview-single", values: { system_name: name } }] },
      checklists: {},
    },
  };
}

export async function createProject(input: NewProject): Promise<Project> {
  const now = new Date().toISOString();
  // Use the project title on the cover and in token exports from day one.
  // Restore existing backups verbatim, including deliberately empty overviews.
  const initial: ProjectData = input.data ?? namedProject(input.name);

  const supabase = getSupabase();

  if (!supabase) {
    const project: Project = {
      id: uid(),
      owner_id: null,
      name: input.name,
      client: input.client ?? null,
      description: input.description ?? null,
      accent: input.accent ?? "#2f6f4e",
      status: "draft",
      data: initial,
      share_slug: null,
      created_at: now,
      updated_at: now,
    };
    writeLocal([project, ...readLocal()]);
    return project;
  }

  const { data: auth } = await supabase.auth.getUser();
  if (!auth.user) throw new Error("You need to be signed in to create a project.");

  const { data, error } = await supabase
    .from("projects")
    .insert({
      owner_id: auth.user.id,
      name: input.name,
      client: input.client ?? null,
      description: input.description ?? null,
      accent: input.accent ?? "#2f6f4e",
      data: initial,
    })
    .select()
    .single();
  if (error) throw error;
  return data as Project;
}

export async function updateProject(
  id: string,
  patch: Partial<Pick<Project, "name" | "client" | "description" | "accent" | "status" | "data" | "share_slug">>
): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) {
    const all = readLocal();
    const idx = all.findIndex((p) => p.id === id);
    if (idx === -1) throw new Error("Project no longer exists.");
    all[idx] = { ...all[idx], ...patch, updated_at: new Date().toISOString() };
    writeLocal(all);
    return;
  }
  const { error } = await supabase.from("projects").update(patch).eq("id", id).select("id").single();
  if (error) throw error;
}

export async function deleteProject(id: string): Promise<void> {
  const supabase = getSupabase();
  if (!supabase) {
    writeLocal(readLocal().filter((p) => p.id !== id));
    return;
  }
  const { error } = await supabase.from("projects").delete().eq("id", id);
  if (error) throw error;
}

export async function duplicateProject(id: string, name: string): Promise<Project> {
  const source = await getProject(id);
  if (!source) throw new Error("Project not found.");
  return createProject({
    data: source.data,
    name,
    client: source.client ?? undefined,
    description: source.description ?? undefined,
    accent: source.accent,
  });
}

/** Slugs are short and readable — they appear in the shared URL. */
export function makeSlug(name: string): string {
  const base = name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 32);
  const suffix = crypto.randomUUID();
  return base ? `${base}-${suffix}` : suffix;
}

export async function setShared(id: string, shared: boolean, name: string): Promise<string | null> {
  const slug = shared ? makeSlug(name) : null;
  await updateProject(id, { share_slug: slug });
  return slug;
}

export { isSupabaseConfigured };
