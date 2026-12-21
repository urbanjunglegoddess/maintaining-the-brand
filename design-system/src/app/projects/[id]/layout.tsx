"use client";

import { use } from "react";
import { ProjectProvider } from "@/components/ProjectProvider";
import { BuilderShell } from "@/components/BuilderShell";

export default function ProjectLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ id: string }>;
}) {
  const { id } = use(params);
  return (
    <ProjectProvider projectId={id}>
      <BuilderShell>{children}</BuilderShell>
    </ProjectProvider>
  );
}
