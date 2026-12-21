"use client";

import { useMemo } from "react";
import { useProject } from "./ProjectProvider";
import { str } from "@design/lib/tokens";

/**
 * Typography specimen. Renders the project's own type styles at their real
 * values so a scale can be judged by eye rather than by arithmetic.
 */
export function TypeSpecimen({ sectionId }: { sectionId: string }) {
  const { data } = useProject();
  const styleRows = data[sectionId]?.worksheets?.["type_styles"] ?? [];
  const familyRows = data[sectionId]?.worksheets?.["families"] ?? [];

  const families = familyRows
    .map((r) => ({ family: str(r, "family"), role: str(r, "role"), fallback: str(r, "fallback") }))
    .filter((f) => f.family);

  const styles = styleRows
    .map((r) => ({
      name: str(r, "name"),
      family: str(r, "family"),
      size: parseFloat(str(r, "size_rem")),
      weight: str(r, "weight"),
      lineHeight: str(r, "line_height"),
      letterSpacing: str(r, "letter_spacing"),
      useCase: str(r, "use_case"),
    }))
    .filter((s) => s.name);

  const stackFor = (familyName: string) => {
    const match = families.find(
      (f) => f.family.toLowerCase() === familyName.toLowerCase() || f.role.toLowerCase() === familyName.toLowerCase()
    );
    if (match) return `${match.family}, ${match.fallback || "sans-serif"}`;
    if (familyName) return `${familyName}, sans-serif`;
    const body = families.find((f) => f.role === "Body") ?? families[0];
    return body ? `${body.family}, ${body.fallback || "sans-serif"}` : "var(--font-sans)";
  };

  if (!styles.length) {
    return (
      <p
        className="rounded-lg p-6 text-center text-[0.9375rem]"
        style={{ background: "var(--surface-sunken)", color: "var(--text-muted)" }}
      >
        Add type styles below and they render here at their real size, weight, and leading — the scale
        judged by eye rather than by arithmetic.
      </p>
    );
  }

  return (
    <div className="surface p-5">
      <h4 className="mb-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        Live specimen
      </h4>
      <div className="flex flex-col gap-5">
        {styles.map((s, i) => {
          const px = Number.isFinite(s.size) ? Math.round(s.size * 16) : null;
          const belowFloor = Number.isFinite(s.size) && s.size < 0.75;
          return (
            <div key={i} className="avoid-break">
              <div className="mb-1 flex flex-wrap items-baseline gap-2 text-[0.75rem]" style={{ color: "var(--text-muted)" }}>
                <span className="font-semibold" style={{ color: "var(--text-secondary)" }}>
                  {s.name}
                </span>
                {px ? <span style={{ fontFamily: "var(--font-mono)" }}>{s.size}rem / {px}px</span> : null}
                {s.weight ? <span style={{ fontFamily: "var(--font-mono)" }}>w{s.weight}</span> : null}
                {s.lineHeight ? <span style={{ fontFamily: "var(--font-mono)" }}>lh {s.lineHeight}</span> : null}
                {belowFloor ? (
                  <span className="chip" style={{ color: "var(--color-danger-600)", borderColor: "var(--color-danger-500)" }}>
                    Below the 12px floor
                  </span>
                ) : null}
              </div>
              <p
                className="measure m-0"
                style={{
                  fontFamily: stackFor(s.family),
                  fontSize: Number.isFinite(s.size) ? `${s.size}rem` : undefined,
                  fontWeight: s.weight || undefined,
                  lineHeight: s.lineHeight || undefined,
                  letterSpacing: s.letterSpacing || undefined,
                  color: "var(--text-primary)",
                  textWrap: "balance",
                }}
              >
                {s.useCase || "The quick brown fox jumps over the lazy dog — 0123456789"}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

/** Spacing scale rendered to scale, so off-rhythm steps are visible. */
export function SpacingSpecimen({ sectionId }: { sectionId: string }) {
  const { data } = useProject();
  const section = data[sectionId];

  const steps = useMemo(
    () =>
      (section?.worksheets?.["spacing_scale"] ?? [])
        .map((r) => ({
          token: str(r, "token"),
          value: str(r, "value"),
          px: parseFloat(str(r, "value")),
          use: str(r, "use"),
        }))
        .filter((s) => s.token && Number.isFinite(s.px)),
    [section]
  );

  if (!steps.length) {
    return (
      <p
        className="rounded-lg p-6 text-center text-[0.9375rem]"
        style={{ background: "var(--surface-sunken)", color: "var(--text-muted)" }}
      >
        Add spacing steps below and they render to scale here. Steps that fall off the 4px base are flagged.
      </p>
    );
  }

  const max = Math.max(...steps.map((s) => s.px));

  return (
    <div className="surface p-5">
      <h4 className="mb-4 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        Scale to size
      </h4>
      <div className="flex flex-col gap-2">
        {steps.map((s, i) => {
          const offBase = s.px % 4 !== 0;
          return (
            <div key={i} className="flex items-center gap-3">
              <span
                className="w-24 shrink-0 text-right text-[0.75rem]"
                style={{ color: "var(--text-secondary)", fontFamily: "var(--font-mono)" }}
              >
                {s.token}
              </span>
              <span
                className="h-5 rounded-sm"
                style={{
                  width: `${Math.max(2, (s.px / max) * 100)}%`,
                  background: offBase ? "var(--color-warn-500)" : "var(--action-primary)",
                  opacity: 0.85,
                }}
                aria-hidden="true"
              />
              <span
                className="w-14 shrink-0 text-[0.75rem]"
                style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
              >
                {s.value}
              </span>
              {offBase ? (
                <span className="chip" style={{ color: "var(--color-warn-700)", borderColor: "var(--color-warn-500)" }}>
                  Off the 4px base
                </span>
              ) : null}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

const REQUIRED_STATES = [
  "Default",
  "Hover",
  "Focus",
  "Active",
  "Selected",
  "Disabled",
  "Loading",
  "Error",
];

/** State coverage grid — the eight states, per component, at a glance. */
export function StateMatrix({ sectionId }: { sectionId: string }) {
  const { data } = useProject();
  const rows = data[sectionId]?.worksheets?.["inventory"] ?? [];

  const items = rows
    .map((r) => ({
      name: str(r, "name"),
      status: str(r, "status"),
      states: Array.isArray(r.values["states"]) ? (r.values["states"] as string[]) : [],
    }))
    .filter((i) => i.name);

  if (!items.length) {
    return (
      <p
        className="rounded-lg p-6 text-center text-[0.9375rem]"
        style={{ background: "var(--surface-sunken)", color: "var(--text-muted)" }}
      >
        Build the inventory below and this grid shows which of the eight required states each component
        has documented.
      </p>
    );
  }

  return (
    <div className="surface p-5">
      <h4 className="mb-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        State coverage
      </h4>
      <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
        Every interactive component must document all eight states.
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-[0.8125rem]">
          <thead>
            <tr>
              <th scope="col" className="p-2 text-left font-medium" style={{ color: "var(--text-secondary)" }}>
                Component
              </th>
              {REQUIRED_STATES.map((s) => (
                <th
                  key={s}
                  scope="col"
                  className="p-1 text-center font-medium"
                  style={{ color: "var(--text-secondary)", fontSize: "0.6875rem" }}
                >
                  {s.slice(0, 4)}
                </th>
              ))}
              <th scope="col" className="p-2 text-right font-medium" style={{ color: "var(--text-secondary)" }}>
                Covered
              </th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => {
              const covered = REQUIRED_STATES.filter((s) => item.states.includes(s)).length;
              const complete = covered === REQUIRED_STATES.length;
              return (
                <tr key={i} style={{ borderTop: "1px solid var(--border-subtle)" }}>
                  <th scope="row" className="p-2 text-left font-medium" style={{ color: "var(--text-primary)" }}>
                    {item.name}
                    {item.status ? (
                      <span className="ml-2 text-[0.6875rem]" style={{ color: "var(--text-muted)" }}>
                        {item.status}
                      </span>
                    ) : null}
                  </th>
                  {REQUIRED_STATES.map((s) => {
                    const has = item.states.includes(s);
                    return (
                      <td key={s} className="p-1 text-center">
                        <span
                          role="img"
                          aria-label={has ? `${s} documented` : `${s} missing`}
                          className="inline-block h-4 w-4 rounded-sm"
                          style={{
                            background: has ? "var(--color-ok-500)" : "var(--surface-sunken)",
                            border: has ? "none" : "1px solid var(--border-default)",
                          }}
                        />
                      </td>
                    );
                  })}
                  <td
                    className="p-2 text-right"
                    style={{
                      color: complete ? "var(--color-ok-500)" : "var(--text-muted)",
                      fontFamily: "var(--font-mono)",
                    }}
                  >
                    {covered}/8
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
