"use client";

import { use } from "react";
import { ProjectProvider } from "@design/components/ProjectProvider";
import { BuilderShell } from "@design/components/BuilderShell";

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
