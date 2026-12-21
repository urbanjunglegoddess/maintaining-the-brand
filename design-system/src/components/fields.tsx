"use client";

import { useId } from "react";
import type { Field, FieldValue } from "@design/content/types";
import { parseColor, readableTextOn } from "@design/lib/color";

interface FieldInputProps {
  field: Field;
  value: FieldValue;
  onChange: (value: FieldValue) => void;
  disabled?: boolean;
}

/**
 * One worksheet input. Every variant carries a real <label> association and
 * help text via aria-describedby — the accessibility section requires it, and
 * the tool should not violate the rules it teaches.
 */
export function FieldInput({ field, value, onChange, disabled }: FieldInputProps) {
  const id = useId();
  const helpId = field.help ? `${id}-help` : undefined;
  const common = {
    id,
    disabled,
    "aria-describedby": helpId,
    "aria-required": field.required || undefined,
    className: "field",
  };

  return (
    <div
      className={
        field.span === 3 ? "sm:col-span-3" : field.span === 2 ? "sm:col-span-2" : "sm:col-span-1"
      }
    >
      <label htmlFor={id} className="mb-1 block text-[0.8125rem] font-medium" style={{ color: "var(--text-primary)" }}>
        {field.label}
        {field.required ? (
          <span style={{ color: "var(--color-danger-500)" }} aria-label=" (required)">
            {" "}
            *
          </span>
        ) : null}
      </label>

      {field.type === "longtext" ? (
        <textarea
          {...common}
          rows={2}
          value={typeof value === "string" ? value : ""}
          placeholder={field.placeholder}
          onChange={(e) => onChange(e.target.value)}
          style={{ resize: "vertical", minHeight: "44px" }}
        />
      ) : field.type === "select" ? (
        <select
          {...common}
          value={typeof value === "string" ? value : ""}
          onChange={(e) => onChange(e.target.value)}
          style={{ minHeight: "44px" }}
        >
          <option value="">—</option>
          {(field.options ?? []).map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>
      ) : field.type === "multiselect" ? (
        <MultiSelect
          options={field.options ?? []}
          value={Array.isArray(value) ? value : []}
          onChange={onChange}
          disabled={disabled}
          describedBy={helpId}
          label={field.label}
        />
      ) : field.type === "color" ? (
        <ColorField
          value={typeof value === "string" ? value : ""}
          onChange={onChange}
          disabled={disabled}
          id={id}
          describedBy={helpId}
          placeholder={field.placeholder}
        />
      ) : field.type === "boolean" ? (
        <div className="flex items-center gap-2" style={{ minHeight: "44px" }}>
          <input
            id={id}
            type="checkbox"
            disabled={disabled}
            aria-describedby={helpId}
            checked={value === true}
            onChange={(e) => onChange(e.target.checked)}
            className="h-5 w-5"
            style={{ accentColor: "var(--action-primary)" }}
          />
        </div>
      ) : (
        <input
          {...common}
          type={field.type === "number" ? "number" : field.type === "date" ? "date" : "text"}
          value={value === null || value === undefined ? "" : String(value)}
          placeholder={field.placeholder}
          onChange={(e) =>
            onChange(field.type === "number" ? (e.target.value === "" ? null : Number(e.target.value)) : e.target.value)
          }
          style={{ minHeight: "44px" }}
        />
      )}

      {field.help ? (
        <p id={helpId} className="mt-1 text-xs" style={{ color: "var(--text-muted)" }}>
          {field.help}
        </p>
      ) : null}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function MultiSelect({
  options,
  value,
  onChange,
  disabled,
  describedBy,
  label,
}: {
  options: string[];
  value: string[];
  onChange: (v: string[]) => void;
  disabled?: boolean;
  describedBy?: string;
  label: string;
}) {
  function toggle(option: string) {
    onChange(value.includes(option) ? value.filter((v) => v !== option) : [...value, option]);
  }

  return (
    <div role="group" aria-label={label} aria-describedby={describedBy} className="flex flex-wrap gap-1.5">
      {options.map((option) => {
        const selected = value.includes(option);
        return (
          <button
            key={option}
            type="button"
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => toggle(option)}
            className="rounded-full px-3 text-[0.8125rem] font-medium transition-colors"
            style={{
              minHeight: "36px",
              background: selected ? "var(--action-primary)" : "var(--surface-raised)",
              color: selected ? "#fff" : "var(--text-secondary)",
              border: `1px solid ${selected ? "transparent" : "var(--border-default)"}`,
              cursor: disabled ? "default" : "pointer",
              opacity: disabled ? 0.6 : 1,
            }}
          >
            {option}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */

function ColorField({
  value,
  onChange,
  disabled,
  id,
  describedBy,
  placeholder,
}: {
  value: string;
  onChange: (v: string) => void;
  disabled?: boolean;
  id: string;
  describedBy?: string;
  placeholder?: string;
}) {
  const parsed = parseColor(value);

  return (
    <div className="flex items-stretch gap-2">
      <div
        className="flex w-14 shrink-0 items-center justify-center rounded-md text-[0.625rem] font-medium"
        style={{
          background: parsed.valid ? parsed.hex : "var(--surface-sunken)",
          border: "1px solid var(--border-default)",
          color: parsed.valid ? readableTextOn(parsed.hex) : "var(--text-muted)",
          minHeight: "44px",
        }}
        aria-hidden="true"
      >
        {parsed.valid ? "" : "—"}
      </div>
      <input
        id={id}
        type="text"
        disabled={disabled}
        aria-describedby={describedBy}
        aria-invalid={value.trim() !== "" && !parsed.valid}
        value={value}
        placeholder={placeholder ?? "#2f6f4e or oklch(58% 0.12 155)"}
        onChange={(e) => onChange(e.target.value)}
        className="field"
        style={{
          minHeight: "44px",
          fontFamily: "var(--font-mono)",
          fontSize: "0.8125rem",
          borderColor: value.trim() !== "" && !parsed.valid ? "var(--color-danger-500)" : undefined,
        }}
      />
      <input
        type="color"
        disabled={disabled}
        aria-label="Pick a color"
        value={parsed.valid ? parsed.hex : "#000000"}
        onChange={(e) => onChange(e.target.value)}
        className="w-11 shrink-0 cursor-pointer rounded-md"
        style={{ minHeight: "44px", border: "1px solid var(--border-default)", background: "var(--surface-raised)" }}
      />
    </div>
  );
}
