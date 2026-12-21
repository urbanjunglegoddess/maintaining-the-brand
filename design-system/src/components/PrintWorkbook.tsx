"use client";

import { SECTIONS, rowsFor, sectionProgress } from "@design/content";
import type { Section, Worksheet } from "@design/content/types";
import { useProject } from "./ProjectProvider";
import { Guidance } from "./Guidance";
import { str, resolveTokens, validateSystem } from "@design/lib/tokens";
import { parseColor, readableTextOn } from "@design/lib/color";

/**
 * The sellable artifact: the full workbook laid out for print.
 *
 * Print output is produced through the browser's own print-to-PDF rather than
 * a server-side renderer. That keeps fonts, page breaks, and the reader's own
 * paper size correct, and avoids shipping a headless browser to do it.
 * @page rules in globals.css set US Letter and 0.75in margins.
 */
export function PrintWorkbook() {
  const { project, data } = useProject();
  const tokens = resolveTokens(data);
  const issues = validateSystem(data);
  const today = new Date().toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const glossary = rowsFor(data["content"], "glossary")
    .map((r) => ({ term: str(r, "term"), definition: str(r, "definition") }))
    .filter((g) => g.term);

  const changeLog = rowsFor(data["audit"], "log")
    .map((r) => ({
      date: str(r, "date"),
      target: str(r, "target"),
      what: str(r, "what"),
      why: str(r, "why"),
      approvedBy: str(r, "approved_by"),
    }))
    .filter((c) => c.target || c.what);

  const releases = rowsFor(data["release"], "releases")
    .map((r) => ({ version: str(r, "version"), date: str(r, "date"), type: str(r, "type") }))
    .filter((r) => r.version);

  return (
    <div className="mx-auto max-w-4xl px-5 py-10 print:max-w-none print:px-0 print:py-0">
      {/* ---------------- Toolbar ---------------- */}
      <div
        className="mb-10 flex flex-wrap items-center justify-between gap-3 rounded-lg p-4 no-print"
        style={{ background: "var(--surface-sunken)" }}
      >
        <p className="text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
          Print this page and choose <strong>Save as PDF</strong>. Page size and margins are already set to
          US Letter with 0.75in margins.
        </p>
        <button type="button" className="btn btn-primary" onClick={() => window.print()}>
          Print / Save as PDF
        </button>
      </div>

      {/* ---------------- Cover ---------------- */}
      <section className="avoid-break flex min-h-[70vh] flex-col justify-center print:min-h-[8in]">
        <p
          className="mb-4 text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--text-muted)", letterSpacing: "0.2em" }}
        >
          Design System Documentation
        </p>
        <h1 className="text-5xl leading-[1.05] font-bold" style={{ color: "var(--text-primary)" }}>
          {tokens.systemName}
        </h1>
        <p className="mt-4 max-w-xl text-lg" style={{ color: "var(--text-secondary)" }}>
          A complete reference for foundations, components, accessibility, governance, and maintenance in
          one living system.
        </p>
        <dl className="mt-10 grid max-w-md grid-cols-2 gap-3 text-[0.875rem]">
          <Meta label="Version" value={tokens.version} />
          <Meta label="Owner" value={tokens.owner || "—"} />
          <Meta label="Client" value={project?.client || "—"} />
          <Meta label="Generated" value={today} />
        </dl>
      </section>

      {/* ---------------- Contents ---------------- */}
      <section className="page-break pt-10">
        <h2 className="mb-5 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
          Contents
        </h2>
        <ol className="flex flex-col gap-1.5">
          {SECTIONS.map((s) => {
            const p = sectionProgress(s, data[s.id]);
            return (
              <li key={s.id} className="flex items-baseline gap-3 text-[0.9375rem]">
                <span className="w-6 shrink-0 text-right" style={{ color: "var(--text-muted)" }}>
                  {s.number}
                </span>
                <span className="font-medium" style={{ color: "var(--text-primary)" }}>
                  {s.title}
                </span>
                <span
                  className="flex-1"
                  aria-hidden="true"
                  style={{ borderBottom: "1px dotted var(--border-default)", transform: "translateY(-3px)" }}
                />
                <span className="text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
                  {p.total === 0 ? "—" : `${Math.round(p.ratio * 100)}%`}
                </span>
              </li>
            );
          })}
        </ol>

        <h3 className="mt-8 mb-3 text-base font-semibold" style={{ color: "var(--text-primary)" }}>
          How to use this workbook
        </h3>
        <p className="measure text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
          Each section opens with what it covers and why it cannot be skipped, then states the rules, then
          records the decisions this system has actually made. Sections left blank are shown as prompts
          rather than hidden, so the gaps are visible rather than forgotten. Where a rule is broken, it is
          listed in the open checks at the back.
        </p>
      </section>

      {/* ---------------- Sections ---------------- */}
      {SECTIONS.map((section) => (
        <PrintSection key={section.id} section={section} />
      ))}

      {/* ---------------- Back matter ---------------- */}
      {glossary.length > 0 ? (
        <section className="page-break pt-10">
          <h2 className="mb-4 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Glossary
          </h2>
          <dl className="flex flex-col gap-3">
            {glossary.map((g, i) => (
              <div key={i} className="avoid-break">
                <dt className="text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
                  {g.term}
                </dt>
                <dd className="text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
                  {g.definition}
                </dd>
              </div>
            ))}
          </dl>
        </section>
      ) : null}

      {releases.length > 0 ? (
        <section className="page-break pt-10">
          <h2 className="mb-4 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Release history
          </h2>
          <PrintTable
            headers={["Version", "Date", "Type"]}
            rows={releases.map((r) => [r.version, r.date || "—", r.type || "—"])}
          />
        </section>
      ) : null}

      {changeLog.length > 0 ? (
        <section className="page-break pt-10">
          <h2 className="mb-4 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Change log
          </h2>
          <PrintTable
            headers={["Date", "Page or component", "What changed", "Why", "Approved by"]}
            rows={changeLog.map((c) => [c.date || "—", c.target, c.what, c.why || "—", c.approvedBy || "—"])}
          />
        </section>
      ) : null}

      {issues.length > 0 ? (
        <section className="page-break pt-10">
          <h2 className="mb-1 text-2xl font-bold" style={{ color: "var(--text-primary)" }}>
            Open checks
          </h2>
          <p className="measure mb-4 text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
            Automated checks against the rules this workbook states. Each is either a fix to make or a
            deviation to justify in writing.
          </p>
          <PrintTable
            headers={["Severity", "Section", "Finding"]}
            rows={issues.map((i) => [
              i.severity === "error" ? "Error" : "Warning",
              SECTIONS.find((s) => s.id === i.sectionId)?.title ?? i.sectionId,
              `${i.title} — ${i.detail}`,
            ])}
          />
        </section>
      ) : null}

      <footer className="page-break pt-10 text-center">
        <p className="text-[0.875rem]" style={{ color: "var(--text-muted)" }}>
          {tokens.systemName} · Version {tokens.version} · {today}
        </p>
        <p className="mt-1 text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
          Produced with the Design System Workbook.
        </p>
      </footer>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function PrintSection({ section }: { section: Section }) {
  const { data } = useProject();
  const entry = data[section.id];
  const progress = sectionProgress(section, entry);

  return (
    <section className="page-break pt-10">
      {/* Section opener */}
      <header className="mb-6 pb-4" style={{ borderBottom: "2px solid var(--border-default)" }}>
        <p
          className="mb-1 text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--text-muted)", letterSpacing: "0.15em" }}
        >
          {section.part} · Section {section.number}
        </p>
        <h2 className="text-3xl font-bold" style={{ color: "var(--text-primary)" }}>
          {section.title}
        </h2>
        <p className="measure mt-2 text-[1.0625rem]" style={{ color: "var(--text-secondary)" }}>
          {section.summary}
        </p>
        <p className="measure mt-3 text-[0.9375rem] italic" style={{ color: "var(--text-muted)" }}>
          {section.whyItMatters}
        </p>
      </header>

      {/* Teaching content */}
      <Guidance blocks={section.guidance} />

      {/* Recorded decisions */}
      <div className="mt-8">
        <h3
          className="mb-4 text-xs font-semibold tracking-widest uppercase"
          style={{ color: "var(--text-muted)", letterSpacing: "0.12em" }}
        >
          This system&rsquo;s decisions
          {progress.total > 0 ? ` · ${progress.completed} of ${progress.total} recorded` : ""}
        </h3>

        {section.worksheets.map((ws) => (
          <PrintWorksheet key={ws.key} section={section} worksheet={ws} />
        ))}

        {(section.checklists ?? []).map((cl) => {
          const state = entry?.checklists?.[cl.key] ?? {};
          return (
            <div key={cl.key} className="avoid-break mb-6">
              <h4 className="mb-2 text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
                {cl.title}
              </h4>
              <ul className="flex flex-col gap-1">
                {cl.items.map((item) => (
                  <li key={item.key} className="flex items-start gap-2 text-[0.875rem]">
                    <span
                      aria-hidden="true"
                      className="mt-[3px] inline-flex h-[14px] w-[14px] shrink-0 items-center justify-center text-[10px]"
                      style={{ border: "1px solid var(--border-default)", borderRadius: "2px" }}
                    >
                      {state[item.key] ? "✓" : ""}
                    </span>
                    <span style={{ color: "var(--text-secondary)" }}>{item.label}</span>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */

function PrintWorksheet({ section, worksheet }: { section: Section; worksheet: Worksheet }) {
  const { data } = useProject();
  const rows = rowsFor(data[section.id], worksheet.key);
  const filled = rows.filter((r) =>
    worksheet.fields.some((f) => String(r.values[f.key] ?? "").trim() !== "")
  );

  const isColorPalette = section.id === "color" && worksheet.key === "colors";

  return (
    <div className="mb-8">
      <h4 className="mb-1 text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
        {worksheet.title}
      </h4>
      <p className="mb-3 text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
        {worksheet.intent}
      </p>

      {filled.length === 0 ? (
        /* Blank worksheets print as fill-in prompts — the workbook is meant to
           be usable on paper, not only as a record of finished work. */
        <div
          className="avoid-break rounded-md p-4"
          style={{ border: "1px dashed var(--border-default)", background: "var(--surface-sunken)" }}
        >
          <p className="mb-3 text-[0.8125rem] font-medium" style={{ color: "var(--text-secondary)" }}>
            Not yet recorded. Complete:
          </p>
          <dl className="grid gap-x-6 gap-y-2 sm:grid-cols-2">
            {worksheet.fields.map((f) => (
              <div key={f.key}>
                <dt className="text-[0.75rem] font-medium" style={{ color: "var(--text-secondary)" }}>
                  {f.label}
                  {f.required ? " *" : ""}
                </dt>
                <dd style={{ borderBottom: "1px solid var(--border-default)", height: "18px" }} />
              </div>
            ))}
          </dl>
        </div>
      ) : isColorPalette ? (
        <div className="avoid-break">
          <div className="mb-3 flex flex-wrap gap-1.5">
            {filled.map((r) => {
              const parsed = parseColor(str(r, "light_value"));
              if (!parsed.valid) return null;
              return (
                <div
                  key={r.id}
                  className="flex flex-col justify-end rounded p-1.5"
                  style={{
                    background: parsed.hex,
                    color: readableTextOn(parsed.hex),
                    width: "92px",
                    height: "56px",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <span className="truncate text-[0.625rem] font-semibold">{str(r, "name")}</span>
                  <span className="text-[0.5625rem] opacity-80">{parsed.hex}</span>
                </div>
              );
            })}
          </div>
          <PrintTable
            headers={["Name", "Role", "Light", "Dark", "Intended use", "Do not use for"]}
            rows={filled.map((r) => [
              str(r, "name"),
              str(r, "role"),
              str(r, "light_value"),
              str(r, "dark_value"),
              str(r, "intended_use"),
              str(r, "do_not_use"),
            ])}
          />
        </div>
      ) : worksheet.mode === "single" ? (
        <dl className="avoid-break flex flex-col gap-2">
          {worksheet.fields.map((f) => {
            const value = str(filled[0], f.key);
            if (!value) return null;
            return (
              <div key={f.key} className="flex flex-wrap gap-x-3 text-[0.875rem]">
                <dt className="font-semibold" style={{ color: "var(--text-primary)", minWidth: "160px" }}>
                  {f.label}
                </dt>
                <dd className="flex-1" style={{ color: "var(--text-secondary)" }}>
                  {value}
                </dd>
              </div>
            );
          })}
        </dl>
      ) : (
        <div className="flex flex-col gap-4">
          {filled.map((r) => (
            <div key={r.id} className="avoid-break">
              <h5 className="mb-1 text-[0.875rem] font-semibold" style={{ color: "var(--text-primary)" }}>
                {worksheet.titleField ? str(r, worksheet.titleField) || "Untitled" : "Entry"}
              </h5>
              <dl className="flex flex-col gap-1 pl-3" style={{ borderLeft: "2px solid var(--border-subtle)" }}>
                {worksheet.fields.map((f) => {
                  if (f.key === worksheet.titleField) return null;
                  const value = str(r, f.key);
                  if (!value) return null;
                  return (
                    <div key={f.key} className="flex flex-wrap gap-x-2 text-[0.8125rem]">
                      <dt style={{ color: "var(--text-muted)", minWidth: "140px" }}>{f.label}</dt>
                      <dd className="flex-1" style={{ color: "var(--text-secondary)" }}>
                        {value}
                      </dd>
                    </div>
                  );
                })}
              </dl>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function PrintTable({ headers, rows }: { headers: string[]; rows: string[][] }) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse text-left text-[0.8125rem]">
        <thead>
          <tr style={{ borderBottom: "1.5px solid var(--border-default)" }}>
            {headers.map((h) => (
              <th key={h} scope="col" className="px-2 py-1.5 font-semibold" style={{ color: "var(--text-primary)" }}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid var(--border-subtle)" }}>
              {row.map((cell, j) => (
                <td key={j} className="px-2 py-1.5 align-top" style={{ color: "var(--text-secondary)" }}>
                  {cell || "—"}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function Meta({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-semibold uppercase" style={{ color: "var(--text-muted)", letterSpacing: "0.08em" }}>
        {label}
      </dt>
      <dd style={{ color: "var(--text-primary)" }}>{value}</dd>
    </div>
  );
}
