"use client";

import { useState } from "react";
import type { Checklist, Worksheet, FieldValue } from "@design/content/types";
import { useProject } from "./ProjectProvider";
import { FieldInput } from "./fields";

/* ------------------------------------------------------------------ */

export function WorksheetPanel({
  sectionId,
  worksheet,
}: {
  sectionId: string;
  worksheet: Worksheet;
}) {
  const { data, setRow, addRow, removeRow, moveRow, readOnly } = useProject();
  const rows = data[sectionId]?.worksheets?.[worksheet.key] ?? [];

  /* A `single` worksheet is one implicit row. Create it lazily on first edit
     so an untouched project stores nothing. */
  const singleRowId = rows[0]?.id ?? `${sectionId}-${worksheet.key}-single`;

  function seedRows() {
    for (const seed of worksheet.seed ?? []) {
      addRow(sectionId, worksheet.key, seed as Record<string, FieldValue>);
    }
  }

  return (
    <section className="surface avoid-break p-5">
      <header className="mb-4">
        <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
          {worksheet.title}
        </h3>
        <p className="measure mt-0.5 text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
          {worksheet.intent}
        </p>
      </header>

      {worksheet.mode === "single" ? (
        <div className="grid gap-4 sm:grid-cols-3">
          {worksheet.fields.map((field) => (
            <FieldInput
              key={field.key}
              field={field}
              value={rows[0]?.values?.[field.key] ?? null}
              disabled={readOnly}
              onChange={(v) => setRow(sectionId, worksheet.key, singleRowId, field.key, v)}
            />
          ))}
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {rows.length === 0 ? (
            <div
              className="rounded-lg p-6 text-center"
              style={{ background: "var(--surface-sunken)", border: "1px dashed var(--border-default)" }}
            >
              <p className="text-[0.9375rem] font-medium" style={{ color: "var(--text-primary)" }}>
                Nothing recorded yet
              </p>
              <p className="mx-auto mt-1 max-w-md text-[0.8125rem]" style={{ color: "var(--text-muted)" }}>
                {worksheet.minimumRows && worksheet.minimumRows > 1
                  ? `This worksheet is considered complete at ${worksheet.minimumRows} entries.`
                  : "Add your first entry to start this worksheet."}
              </p>
              {!readOnly ? (
                <div className="mt-4 flex flex-wrap justify-center gap-2">
                  <button type="button" className="btn btn-primary" onClick={() => addRow(sectionId, worksheet.key)}>
                    {worksheet.addLabel ?? "Add entry"}
                  </button>
                  {worksheet.seed?.length ? (
                    <button type="button" className="btn btn-secondary" onClick={seedRows}>
                      Start from the reference set
                    </button>
                  ) : null}
                </div>
              ) : null}
            </div>
          ) : (
            <>
              {rows.map((row, index) => (
                <RowCard
                  key={row.id}
                  index={index}
                  total={rows.length}
                  title={
                    worksheet.titleField
                      ? String(row.values[worksheet.titleField] ?? "").trim() || `Entry ${index + 1}`
                      : `Entry ${index + 1}`
                  }
                  readOnly={readOnly}
                  onRemove={() => removeRow(sectionId, worksheet.key, row.id)}
                  onMove={(dir) => moveRow(sectionId, worksheet.key, row.id, dir)}
                >
                  <div className="grid gap-4 sm:grid-cols-3">
                    {worksheet.fields.map((field) => (
                      <FieldInput
                        key={field.key}
                        field={field}
                        value={row.values[field.key] ?? null}
                        disabled={readOnly}
                        onChange={(v) => setRow(sectionId, worksheet.key, row.id, field.key, v)}
                      />
                    ))}
                  </div>
                </RowCard>
              ))}
              {!readOnly ? (
                <button
                  type="button"
                  className="btn btn-secondary self-start"
                  onClick={() => addRow(sectionId, worksheet.key)}
                >
                  {worksheet.addLabel ?? "Add entry"}
                </button>
              ) : null}
            </>
          )}
        </div>
      )}
    </section>
  );
}

/* ------------------------------------------------------------------ */

function RowCard({
  title,
  index,
  total,
  readOnly,
  onRemove,
  onMove,
  children,
}: {
  title: string;
  index: number;
  total: number;
  readOnly: boolean;
  onRemove: () => void;
  onMove: (dir: -1 | 1) => void;
  children: React.ReactNode;
}) {
  const [open, setOpen] = useState(total <= 3);
  const [confirming, setConfirming] = useState(false);

  return (
    <div className="avoid-break rounded-lg" style={{ border: "1px solid var(--border-subtle)" }}>
      <div
        className="flex items-center gap-2 rounded-t-lg px-3 py-2"
        style={{ background: "var(--surface-sunken)" }}
      >
        <button
          type="button"
          onClick={() => setOpen((o) => !o)}
          aria-expanded={open}
          className="flex flex-1 items-center gap-2 text-left text-[0.9375rem] font-medium"
          style={{ color: "var(--text-primary)", minHeight: "32px" }}
        >
          <span aria-hidden="true" style={{ color: "var(--text-muted)", fontSize: "0.75rem" }}>
            {open ? "▾" : "▸"}
          </span>
          {title}
        </button>

        {!readOnly ? (
          <div className="flex items-center gap-1">
            <IconButton label={`Move ${title} up`} disabled={index === 0} onClick={() => onMove(-1)}>
              ↑
            </IconButton>
            <IconButton label={`Move ${title} down`} disabled={index === total - 1} onClick={() => onMove(1)}>
              ↓
            </IconButton>
            {confirming ? (
              <>
                <button
                  type="button"
                  onClick={onRemove}
                  className="rounded px-2 py-1 text-xs font-medium"
                  style={{ background: "var(--color-danger-500)", color: "#fff", minHeight: "32px" }}
                >
                  Delete
                </button>
                <button
                  type="button"
                  onClick={() => setConfirming(false)}
                  className="rounded px-2 py-1 text-xs"
                  style={{ color: "var(--text-secondary)", minHeight: "32px" }}
                >
                  Cancel
                </button>
              </>
            ) : (
              <IconButton label={`Delete ${title}`} onClick={() => setConfirming(true)}>
                ×
              </IconButton>
            )}
          </div>
        ) : null}
      </div>

      {open ? <div className="p-4">{children}</div> : null}
    </div>
  );
}

function IconButton({
  label,
  onClick,
  disabled,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      disabled={disabled}
      onClick={onClick}
      className="flex items-center justify-center rounded"
      style={{
        width: "32px",
        height: "32px",
        color: "var(--text-secondary)",
        opacity: disabled ? 0.35 : 1,
        cursor: disabled ? "default" : "pointer",
      }}
    >
      <span aria-hidden="true">{children}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */

export function ChecklistPanel({
  sectionId,
  checklist,
}: {
  sectionId: string;
  checklist: Checklist;
}) {
  const { data, setChecklist, readOnly } = useProject();
  const state = data[sectionId]?.checklists?.[checklist.key] ?? {};
  const done = checklist.items.filter((i) => state[i.key]).length;

  return (
    <section className="surface avoid-break p-5">
      <header className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="text-base font-semibold" style={{ color: "var(--text-primary)" }}>
          {checklist.title}
        </h3>
        <span className="chip">
          {done} of {checklist.items.length}
        </span>
      </header>

      <ul className="flex flex-col gap-1">
        {checklist.items.map((item) => {
          const checked = Boolean(state[item.key]);
          return (
            <li key={item.key}>
              <label
                className="flex cursor-pointer items-start gap-3 rounded-md px-2 py-2"
                style={{ minHeight: "44px" }}
              >
                <input
                  type="checkbox"
                  checked={checked}
                  disabled={readOnly}
                  onChange={(e) => setChecklist(sectionId, checklist.key, item.key, e.target.checked)}
                  className="mt-0.5 h-5 w-5 shrink-0"
                  style={{ accentColor: "var(--action-primary)" }}
                />
                <span>
                  <span
                    className="text-[0.9375rem]"
                    style={{
                      color: checked ? "var(--text-muted)" : "var(--text-primary)",
                      textDecoration: checked ? "line-through" : "none",
                    }}
                  >
                    {item.label}
                  </span>
                  {item.detail ? (
                    <span className="block text-xs" style={{ color: "var(--text-muted)" }}>
                      {item.detail}
                    </span>
                  ) : null}
                </span>
              </label>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
