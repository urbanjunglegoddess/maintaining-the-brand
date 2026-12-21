"use client";

import { use } from "react";
import { OverviewDashboard } from "@design/components/OverviewDashboard";

export default function ProjectOverviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <OverviewDashboard base={`/projects/${id}`} />;
}
