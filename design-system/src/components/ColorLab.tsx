"use client";

import { useMemo, useState } from "react";
import { useProject } from "./ProjectProvider";
import { str } from "@design/lib/tokens";
import {
  buildRamp,
  buildTintedNeutrals,
  checkContrast,
  findCvdCollisions,
  parseColor,
  readableTextOn,
  simulateCvd,
  suggestDarkVariant,
  type CvdType,
} from "@design/lib/color";

type Theme = "light" | "dark";

/**
 * The color section's live surface: a contrast matrix over the project's own
 * palette, a ramp generator, and color-vision simulation. The workbook says
 * "document the contrast ratio for every color pairing" — this computes them.
 */
export function ColorLab({ sectionId }: { sectionId: string }) {
  const { data, addRow, readOnly } = useProject();
  const [theme, setTheme] = useState<Theme>("light");
  const [cvd, setCvd] = useState<CvdType | "none">("none");
  const [rampBase, setRampBase] = useState("#2f6f4e");

  const section = data[sectionId];

  const palette = useMemo(
    () =>
      (section?.worksheets?.["colors"] ?? [])
        .map((r) => ({
          name: str(r, "name") || "Untitled",
          role: str(r, "role"),
          light: str(r, "light_value"),
          dark: str(r, "dark_value") || str(r, "light_value"),
        }))
        .filter((c) => parseColor(c.light).valid),
    [section]
  );

  const shown = useMemo(
    () =>
      palette.map((c) => {
        const raw = theme === "light" ? c.light : c.dark;
        return { ...c, value: cvd === "none" ? raw : simulateCvd(raw, cvd) };
      }),
    [palette, theme, cvd]
  );

  const collisions = useMemo(
    () => findCvdCollisions(palette.map((c) => ({ name: c.name, value: theme === "light" ? c.light : c.dark }))),
    [palette, theme]
  );

  const ramp = useMemo(() => buildRamp(rampBase), [rampBase]);
  const neutrals = useMemo(() => buildTintedNeutrals(rampBase), [rampBase]);

  return (
    <div className="flex flex-col gap-4">
      {/* ---------------- Controls ---------------- */}
      <div className="surface flex flex-wrap items-center gap-4 p-4">
        <fieldset className="flex items-center gap-2">
          <legend className="sr-only">Theme</legend>
          <span className="text-[0.8125rem] font-medium" style={{ color: "var(--text-secondary)" }}>
            Theme
          </span>
          {(["light", "dark"] as Theme[]).map((t) => (
            <button
              key={t}
              type="button"
              aria-pressed={theme === t}
              onClick={() => setTheme(t)}
              className="rounded-md px-3 text-[0.8125rem] font-medium capitalize"
              style={{
                minHeight: "36px",
                background: theme === t ? "var(--action-primary)" : "var(--surface-sunken)",
                color: theme === t ? "#fff" : "var(--text-secondary)",
                border: "1px solid var(--border-subtle)",
              }}
            >
              {t}
            </button>
          ))}
        </fieldset>

        <div className="flex items-center gap-2">
          <label htmlFor="cvd-select" className="text-[0.8125rem] font-medium" style={{ color: "var(--text-secondary)" }}>
            Simulate
          </label>
          <select
            id="cvd-select"
            className="field"
            value={cvd}
            onChange={(e) => setCvd(e.target.value as CvdType | "none")}
            style={{ minHeight: "36px", width: "auto" }}
          >
            <option value="none">Normal vision</option>
            <option value="protanopia">Protanopia</option>
            <option value="deuteranopia">Deuteranopia</option>
            <option value="tritanopia">Tritanopia</option>
          </select>
        </div>
      </div>

      {palette.length === 0 ? (
        <p
          className="rounded-lg p-6 text-center text-[0.9375rem]"
          style={{ background: "var(--surface-sunken)", color: "var(--text-muted)" }}
        >
          Add colors below and this panel fills in: every pairing gets a contrast ratio, and the palette
          is checked against all three color-vision deficiencies.
        </p>
      ) : (
        <>
          {/* ---------------- Swatches ---------------- */}
          <div className="surface p-4">
            <h4 className="mb-3 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
              Palette · {theme} theme
              {cvd !== "none" ? ` · ${cvd}` : ""}
            </h4>
            <div className="grid gap-2" style={{ gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))" }}>
              {shown.map((c) => (
                <div
                  key={c.name}
                  className="flex flex-col justify-end rounded-lg p-3"
                  style={{
                    background: c.value,
                    color: readableTextOn(c.value),
                    minHeight: "88px",
                    border: "1px solid var(--border-subtle)",
                  }}
                >
                  <span className="text-[0.8125rem] font-semibold">{c.name}</span>
                  <span className="text-[0.6875rem] opacity-80">{c.role || "no role"}</span>
                  <span className="text-[0.6875rem] opacity-80" style={{ fontFamily: "var(--font-mono)" }}>
                    {parseColor(c.value).hex}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* ---------------- Contrast matrix ---------------- */}
          <ContrastMatrix palette={palette} theme={theme} />

          {/* ---------------- CVD collisions ---------------- */}
          {collisions.length > 0 ? (
            <div
              className="rounded-lg p-4"
              style={{ background: "var(--surface-sunken)", borderLeft: "3px solid var(--color-warn-500)" }}
            >
              <h4 className="mb-2 text-sm font-semibold" style={{ color: "var(--color-warn-700)" }}>
                {collisions.length} color-vision collision{collisions.length === 1 ? "" : "s"}
              </h4>
              <ul className="flex list-disc flex-col gap-1 pl-5 text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
                {collisions.slice(0, 8).map((c, i) => (
                  <li key={i}>
                    <strong>{c.a}</strong> and <strong>{c.b}</strong> become near-identical under {c.type}.
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
                Never use color alone to convey meaning. Pair these with shape, text, or icon.
              </p>
            </div>
          ) : null}
        </>
      )}

      {/* ---------------- Ramp generator ---------------- */}
      <div className="surface p-4">
        <div className="mb-3 flex flex-wrap items-end gap-3">
          <div>
            <label
              htmlFor="ramp-base"
              className="mb-1 block text-[0.8125rem] font-medium"
              style={{ color: "var(--text-primary)" }}
            >
              Generate a ramp from a brand color
            </label>
            <div className="flex gap-2">
              <input
                id="ramp-base"
                type="text"
                className="field"
                value={rampBase}
                onChange={(e) => setRampBase(e.target.value)}
                style={{ minHeight: "44px", width: "220px", fontFamily: "var(--font-mono)", fontSize: "0.8125rem" }}
              />
              <input
                type="color"
                aria-label="Pick a base color"
                value={parseColor(rampBase).valid ? parseColor(rampBase).hex : "#000000"}
                onChange={(e) => setRampBase(e.target.value)}
                className="w-11 shrink-0 cursor-pointer rounded-md"
                style={{ minHeight: "44px", border: "1px solid var(--border-default)" }}
              />
            </div>
          </div>
        </div>

        <RampRow
          label="Tonal ramp"
          stops={ramp}
          onAdd={
            readOnly
              ? undefined
              : (hex, step) =>
                  addRow(sectionId, "colors", {
                    name: `Brand ${step}`,
                    role: "Brand",
                    light_value: hex,
                    dark_value: suggestDarkVariant(hex),
                  })
          }
        />

        <p className="mt-4 mb-2 text-xs" style={{ color: "var(--text-muted)" }}>
          Tinted neutrals — the same hue at chroma 0.01, as the color section requires. Never pure gray.
        </p>
        <RampRow
          label="Tinted neutrals"
          stops={neutrals}
          onAdd={
            readOnly
              ? undefined
              : (hex, step) =>
                  addRow(sectionId, "colors", {
                    name: `Neutral ${step}`,
                    role: "Neutral",
                    light_value: hex,
                    dark_value: suggestDarkVariant(hex),
                  })
          }
        />
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function RampRow({
  label,
  stops,
  onAdd,
}: {
  label: string;
  stops: ReturnType<typeof buildRamp>;
  onAdd?: (hex: string, step: number) => void;
}) {
  if (!stops.length) {
    return (
      <p className="text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
        Enter a valid color to generate {label.toLowerCase()}.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <div className="flex min-w-max gap-1" role="list" aria-label={label}>
        {stops.map((stop) => {
          const fg = readableTextOn(stop.hex);
          const best = Math.max(stop.onWhite, stop.onBlack);
          return (
            <div key={stop.step} role="listitem" className="flex w-[76px] shrink-0 flex-col">
              <button
                type="button"
                disabled={!onAdd}
                onClick={() => onAdd?.(stop.hex, stop.step)}
                title={onAdd ? `Add ${stop.step} to the palette` : stop.oklch}
                className="flex flex-col items-start justify-end rounded-md p-1.5 text-left"
                style={{
                  background: stop.hex,
                  color: fg,
                  height: "64px",
                  border: "1px solid var(--border-subtle)",
                  cursor: onAdd ? "pointer" : "default",
                }}
              >
                <span className="text-[0.6875rem] font-semibold">{stop.step}</span>
              </button>
              <span
                className="mt-1 text-center text-[0.625rem]"
                style={{ color: "var(--text-muted)", fontFamily: "var(--font-mono)" }}
              >
                {best.toFixed(1)}:1
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ContrastMatrix({
  palette,
  theme,
}: {
  palette: { name: string; light: string; dark: string }[];
  theme: Theme;
}) {
  const value = (c: { light: string; dark: string }) => (theme === "light" ? c.light : c.dark);

  return (
    <div className="surface p-4">
      <h4 className="mb-1 text-sm font-semibold" style={{ color: "var(--text-primary)" }}>
        Contrast matrix
      </h4>
      <p className="mb-3 text-xs" style={{ color: "var(--text-muted)" }}>
        Foreground down the side, background across the top. AA needs 4.5:1 for body text and 3:1 for large
        text and UI.
      </p>
      <div className="overflow-x-auto">
        <table className="border-collapse text-[0.75rem]">
          <thead>
            <tr>
              <th className="p-1" />
              {palette.map((bg) => (
                <th
                  key={bg.name}
                  scope="col"
                  className="p-1 text-left font-medium"
                  style={{ color: "var(--text-secondary)", maxWidth: "72px" }}
                >
                  <span className="block truncate" title={bg.name}>
                    {bg.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {palette.map((fg) => (
              <tr key={fg.name}>
                <th
                  scope="row"
                  className="p-1 text-left font-medium whitespace-nowrap"
                  style={{ color: "var(--text-secondary)", maxWidth: "110px" }}
                >
                  <span className="block truncate" title={fg.name}>
                    {fg.name}
                  </span>
                </th>
                {palette.map((bg) => {
                  if (fg.name === bg.name) {
                    return (
                      <td key={bg.name} className="p-0.5">
                        <div
                          className="flex h-9 items-center justify-center rounded"
                          style={{ background: "var(--surface-sunken)", color: "var(--text-muted)" }}
                        >
                          —
                        </div>
                      </td>
                    );
                  }
                  const result = checkContrast(value(fg), value(bg));
                  const tone =
                    result.bestLevel === "Fail"
                      ? "var(--color-danger-500)"
                      : result.bestLevel === "AA Large"
                        ? "var(--color-warn-500)"
                        : "var(--color-ok-500)";
                  return (
                    <td key={bg.name} className="p-0.5">
                      <div
                        className="flex h-9 flex-col items-center justify-center rounded px-1"
                        title={`${fg.name} on ${bg.name}: ${result.display}:1 — ${result.bestLevel}`}
                        style={{
                          background: value(bg),
                          color: value(fg),
                          border: `2px solid ${tone}`,
                          fontFamily: "var(--font-mono)",
                          fontSize: "0.6875rem",
                        }}
                      >
                        {result.display}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="mt-3 flex flex-wrap gap-3 text-[0.75rem]" style={{ color: "var(--text-muted)" }}>
        <Legend color="var(--color-ok-500)" label="4.5:1+ — passes for body text" />
        <Legend color="var(--color-warn-500)" label="3:1–4.5:1 — large text and UI only" />
        <Legend color="var(--color-danger-500)" label="Under 3:1 — fails" />
      </div>
    </div>
  );
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="flex items-center gap-1.5">
      <span
        aria-hidden="true"
        className="inline-block h-3 w-3 rounded-sm"
        style={{ border: `2px solid ${color}` }}
      />
      {label}
    </span>
  );
}
