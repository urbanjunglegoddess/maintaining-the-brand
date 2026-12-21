"use client";

import { use } from "react";
import { SharedView } from "@design/components/SharedView";

export default function SharedOverviewPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  return <SharedView slug={slug} view={{ kind: "overview" }} />;
}
