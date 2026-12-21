"use client";

import { use } from "react";
import { SharedView } from "@design/components/SharedView";

export default function SharedSectionPage({
  params,
}: {
  params: Promise<{ slug: string; section: string }>;
}) {
  const { slug, section } = use(params);
  return <SharedView slug={slug} view={{ kind: "section", sectionId: section }} />;
}
