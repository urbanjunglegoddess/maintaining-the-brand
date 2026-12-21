import Link from "next/link";
import { SECTIONS, sectionsByPart } from "@design/content";
import { ThemeToggle, Wordmark } from "@design/components/chrome";

const CAPABILITIES = [
  {
    title: "Guidance beside the work",
    body: "Every section carries the full teaching content — rules, tables, do-and-don't comparisons — next to the worksheet it governs. You are never asked to recall a rule you read three screens ago.",
  },
  {
    title: "Checks that actually run",
    body: "Contrast is computed on every colour pairing in both themes. Type below the 16px body floor, spacing off the 4px base, banned easing curves, components missing states — all flagged as you work.",
  },
  {
    title: "Real outputs, not a document",
    body: "Export CSS custom properties, a Tailwind v4 theme, W3C design tokens for Figma and Style Dictionary, Markdown documentation, and a print-ready workbook.",
  },
  {
    title: "One system per project",
    body: "Each client or product gets its own workbook. Duplicate a finished system as the starting point for the next one instead of beginning from an empty page.",
  },
];

export default function Home() {
  const parts = sectionsByPart();
  const worksheetCount = SECTIONS.reduce((n, s) => n + s.worksheets.length, 0);
  const checklistCount = SECTIONS.reduce(
    (n, s) => n + (s.checklists ?? []).reduce((m, c) => m + c.items.length, 0),
    0
  );

  return (
    <>
      <header
        className="sticky top-0 z-40 backdrop-blur"
        style={{ background: "color-mix(in oklch, var(--surface-page) 88%, transparent)", borderBottom: "1px solid var(--border-subtle)" }}
      >
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-3">
          <Wordmark />
          {process.env.NEXT_PUBLIC_DESIGN_HOME && <Link href="/workbook" className="btn btn-ghost">Brand workbook</Link>}
          <nav className="flex items-center gap-2">
            <ThemeToggle />
            <Link href="/projects" className="btn btn-primary">
              Open the builder
            </Link>
          </nav>
        </div>
      </header>

      <main id="main">
        {/* ---------------- Hero ---------------- */}
        <section className="mx-auto max-w-6xl px-5 pt-16 pb-14">
          <p
            className="mb-4 text-xs font-semibold tracking-wider uppercase"
            style={{ color: "var(--action-primary)", letterSpacing: "0.12em" }}
          >
            {SECTIONS.length} sections · {worksheetCount} worksheets · {checklistCount} checks
          </p>
          <h1
            className="max-w-3xl text-4xl leading-[1.1] font-bold sm:text-5xl"
            style={{ color: "var(--text-primary)" }}
          >
            Build a design system for every project, not a document about one.
          </h1>
          <p className="measure mt-5 text-lg" style={{ color: "var(--text-secondary)" }}>
            A guided workbook that walks a team from principles through foundations, components,
            accessibility, and governance — validating the result as you go, then exporting it as
            tokens, code, documentation, and a print-ready workbook.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/projects" className="btn btn-primary" style={{ paddingInline: "1.5rem" }}>
              Start a system
            </Link>
            <Link href="#sections" className="btn btn-secondary">
              See what it covers
            </Link>
          </div>
          <p className="mt-4 text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
            Works immediately in your browser. Connect Supabase for accounts, saved projects, and share links.
          </p>
        </section>

        {/* ---------------- Capabilities ---------------- */}
        <section className="mx-auto max-w-6xl px-5 pb-16">
          <div className="grid gap-4 sm:grid-cols-2">
            {CAPABILITIES.map((c) => (
              <div key={c.title} className="surface p-6">
                <h2 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
                  {c.title}
                </h2>
                <p className="mt-2 text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
                  {c.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* ---------------- Sections ---------------- */}
        <section
          id="sections"
          className="border-y py-16"
          style={{ background: "var(--surface-sunken)", borderColor: "var(--border-subtle)" }}
        >
          <div className="mx-auto max-w-6xl px-5">
            <h2 className="text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
              The full system
            </h2>
            <p className="measure mt-2 text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
              Strategy first, then the foundations everything depends on, then the interface layer, then
              the operations that keep it true. Each section teaches, then makes you decide.
            </p>

            <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {parts.map(({ part, sections }) => (
                <div key={part}>
                  <h3
                    className="mb-3 text-xs font-semibold tracking-wider uppercase"
                    style={{ color: "var(--action-primary)", letterSpacing: "0.1em" }}
                  >
                    {part}
                  </h3>
                  <ul className="flex flex-col gap-3">
                    {sections.map((s) => (
                      <li key={s.id}>
                        <span className="block text-[0.9375rem] font-medium" style={{ color: "var(--text-primary)" }}>
                          {s.number}. {s.title}
                        </span>
                        <span className="block text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
                          {s.summary}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ---------------- Standard ---------------- */}
        <section className="mx-auto max-w-6xl px-5 py-16">
          <blockquote
            className="measure mx-auto text-center text-xl leading-relaxed"
            style={{ color: "var(--text-primary)" }}
          >
            “If a section reads like a school essay, it is not done. If a section cannot force a decision
            from the reader, it is not done. If a section skips accessibility, it is not done.”
          </blockquote>
          <p className="mt-4 text-center text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
            The final quality standard this tool is built to enforce.
          </p>
        </section>
      </main>

      <footer style={{ borderTop: "1px solid var(--border-subtle)" }}>
        <div
          className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-[0.8125rem]"
          style={{ color: "var(--text-muted)" }}
        >
          <span>Design System Workbook</span>
          <Link href="/projects" style={{ color: "var(--action-primary)" }}>
            Open the builder →
          </Link>
        </div>
      </footer>
    </>
  );
}
