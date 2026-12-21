"use client";

import Link from "next/link";
import { useSyncExternalStore } from "react";

/* ------------------------------------------------------------------ */

const THEME_EVENT = "dsw:themechange";

/**
 * The theme lives on the document element (an inline script sets it before
 * first paint), not in React state. Subscribing to it as an external store
 * keeps the button label in sync without a setState-on-mount cascade.
 */
function subscribeTheme(onChange: () => void) {
  window.addEventListener(THEME_EVENT, onChange);
  return () => window.removeEventListener(THEME_EVENT, onChange);
}

function readTheme(): "light" | "dark" {
  const attr = document.documentElement.getAttribute("data-theme");
  if (attr === "dark" || attr === "light") return attr;
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function ThemeToggle() {
  const theme = useSyncExternalStore(subscribeTheme, readTheme, () => "light" as const);

  function toggle() {
    const next = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", next);
    try {
      window.localStorage.setItem("dsw:theme", next);
    } catch {
      // Theme preference is a convenience; failing to persist is not an error.
    }
    window.dispatchEvent(new Event(THEME_EVENT));
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className="btn btn-ghost no-print"
      aria-label={`Switch to ${theme === "dark" ? "light" : "dark"} theme`}
      style={{ minWidth: "44px", padding: "0 0.75rem" }}
    >
      <span aria-hidden="true">{theme === "dark" ? "☀" : "☾"}</span>
    </button>
  );
}

/* ------------------------------------------------------------------ */

export function Wordmark({ href = process.env.NEXT_PUBLIC_DESIGN_HOME || "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="flex items-center gap-2 text-[0.9375rem] font-semibold"
      style={{ color: "var(--text-primary)" }}
    >
      <span
        aria-hidden="true"
        className="flex h-7 w-7 items-center justify-center rounded-md text-[0.75rem] font-bold"
        style={{ background: "var(--action-primary)", color: "#fff" }}
      >
        DS
      </span>
      Design System Workbook
    </Link>
  );
}

/* ------------------------------------------------------------------ */

export function ProgressRing({
  ratio,
  size = 36,
  label,
}: {
  ratio: number;
  size?: number;
  label?: string;
}) {
  const stroke = 3;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, ratio));
  const percent = Math.round(clamped * 100);

  return (
    <span
      className="relative inline-flex shrink-0 items-center justify-center"
      role="img"
      aria-label={label ?? `${percent}% complete`}
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} aria-hidden="true" style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="var(--border-subtle)"
          strokeWidth={stroke}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={clamped === 1 ? "var(--color-ok-500)" : "var(--action-primary)"}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
        />
      </svg>
      <span
        className="absolute text-[0.5625rem] font-semibold"
        style={{ color: "var(--text-secondary)" }}
        aria-hidden="true"
      >
        {percent}
      </span>
    </span>
  );
}

/* ------------------------------------------------------------------ */

export function SaveIndicator({ state }: { state: "idle" | "saving" | "saved" | "error" }) {
  const copy = {
    idle: "",
    saving: "Saving…",
    saved: "Saved",
    error: "Not saved",
  }[state];

  if (!copy) return null;

  return (
    <span
      role="status"
      aria-live="polite"
      className="text-xs no-print"
      style={{
        color: state === "error" ? "var(--color-danger-600)" : "var(--text-muted)",
      }}
    >
      {copy}
    </span>
  );
}
