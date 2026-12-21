"use client";

import { use } from "react";
import Link from "next/link";
import { getSection } from "@design/content";
import { SectionView } from "@design/components/SectionView";

export default function SectionPage({
  params,
}: {
  params: Promise<{ id: string; section: string }>;
}) {
  const { id, section: sectionId } = use(params);
  const section = getSection(sectionId);

  if (!section) {
    return (
      <div className="mx-auto max-w-2xl px-5 py-20 text-center">
        <h1 className="text-xl font-semibold" style={{ color: "var(--text-primary)" }}>
          No such section
        </h1>
        <p className="mt-2" style={{ color: "var(--text-secondary)" }}>
          The workbook has no section called &ldquo;{sectionId}&rdquo;.
        </p>
        <Link href={`/projects/${id}`} className="btn btn-primary mt-6">
          Back to the overview
        </Link>
      </div>
    );
  }

  return <SectionView section={section} base={`/projects/${id}`} />;
}
