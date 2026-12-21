import { converter, parse, formatHex, formatCss, wcagContrast } from "culori";

const toOklch = converter("oklch");
const toRgb = converter("rgb");

export interface ParsedColor {
  input: string;
  hex: string;
  oklch: { l: number; c: number; h: number };
  /** Formatted `oklch(58% 0.12 150)` string. */
  oklchCss: string;
  valid: boolean;
}

/**
 * Accepts anything CSS accepts — hex, rgb(), hsl(), oklch(), named colors —
 * and normalizes it. Invalid input returns `valid: false` rather than throwing,
 * because this runs on every keystroke in the color editor.
 */
export function parseColor(input: string): ParsedColor {
  const fallback: ParsedColor = {
    input,
    hex: "#000000",
    oklch: { l: 0, c: 0, h: 0 },
    oklchCss: "oklch(0% 0 0)",
    valid: false,
  };
  if (!input || !input.trim()) return fallback;

  try {
    const parsed = parse(input.trim());
    if (!parsed) return fallback;
    const ok = toOklch(parsed);
    if (!ok) return fallback;
    return {
      input,
      hex: formatHex(parsed) ?? "#000000",
      oklch: {
        l: ok.l ?? 0,
        c: ok.c ?? 0,
        h: ok.h ?? 0,
      },
      oklchCss: formatOklch(ok.l ?? 0, ok.c ?? 0, ok.h ?? 0),
      valid: true,
    };
  } catch {
    return fallback;
  }
}

export function formatOklch(l: number, c: number, h: number): string {
  const pct = (l * 100).toFixed(1).replace(/\.0$/, "");
  return `oklch(${pct}% ${c.toFixed(3)} ${(h || 0).toFixed(1)})`;
}

export function oklchToHex(l: number, c: number, h: number): string {
  const rgb = toRgb({ mode: "oklch", l, c, h });
  return rgb ? (formatHex(rgb) ?? "#000000") : "#000000";
}

export function cssColor(input: string): string {
  const p = parse(input);
  return p ? (formatCss(p) ?? input) : input;
}

/* ------------------------------------------------------------------ */
/* Contrast                                                            */
/* ------------------------------------------------------------------ */

export type ContrastUse =
  | "body"          // normal text — 4.5:1
  | "large"         // 18px+ or 14px+ bold — 3:1
  | "ui"            // components, borders, icons — 3:1
  | "focus"         // focus indicators — 3:1
  | "enhanced";     // AAA normal text — 7:1

export const CONTRAST_THRESHOLDS: Record<ContrastUse, { ratio: number; label: string }> = {
  body: { ratio: 4.5, label: "Body text (WCAG AA)" },
  large: { ratio: 3, label: "Large text (WCAG AA)" },
  ui: { ratio: 3, label: "UI components (WCAG AA)" },
  focus: { ratio: 3, label: "Focus indicator (WCAG 2.2)" },
  enhanced: { ratio: 7, label: "Enhanced contrast (WCAG AAA)" },
};

/** WCAG 2.x contrast ratio, 1–21. Returns 0 for unparseable input. */
export function contrast(a: string, b: string): number {
  try {
    const ratio = wcagContrast(a, b);
    return Number.isFinite(ratio) ? ratio : 0;
  } catch {
    return 0;
  }
}

export interface ContrastResult {
  ratio: number;
  /** Rounded to 2dp for display, e.g. "4.53". */
  display: string;
  passes: Record<ContrastUse, boolean>;
  /** The strictest level this pairing clears. */
  bestLevel: "AAA" | "AA" | "AA Large" | "Fail";
}

export function checkContrast(foreground: string, background: string): ContrastResult {
  const ratio = contrast(foreground, background);
  const passes = {
    body: ratio >= 4.5,
    large: ratio >= 3,
    ui: ratio >= 3,
    focus: ratio >= 3,
    enhanced: ratio >= 7,
  };
  const bestLevel: ContrastResult["bestLevel"] =
    ratio >= 7 ? "AAA" : ratio >= 4.5 ? "AA" : ratio >= 3 ? "AA Large" : "Fail";
  return {
    ratio,
    display: ratio.toFixed(2),
    passes,
    bestLevel,
  };
}

/** Picks black or white text for a background, whichever contrasts more. */
export function readableTextOn(background: string): "#ffffff" | "#000000" {
  return contrast("#ffffff", background) >= contrast("#000000", background)
    ? "#ffffff"
    : "#000000";
}

/* ------------------------------------------------------------------ */
/* Palette generation                                                  */
/* ------------------------------------------------------------------ */

/** Lightness stops used for generated ramps, in OKLCH L (0–1). */
const RAMP_STOPS = [
  { step: 50, l: 0.97 },
  { step: 100, l: 0.94 },
  { step: 200, l: 0.88 },
  { step: 300, l: 0.8 },
  { step: 400, l: 0.7 },
  { step: 500, l: 0.58 },
  { step: 600, l: 0.5 },
  { step: 700, l: 0.42 },
  { step: 800, l: 0.34 },
  { step: 900, l: 0.26 },
  { step: 950, l: 0.18 },
];

export interface RampStop {
  step: number;
  hex: string;
  oklch: string;
  /** Contrast against white and black, for at-a-glance usability. */
  onWhite: number;
  onBlack: number;
}

/**
 * Builds a tonal ramp from a base color by holding hue and easing chroma
 * toward the light and dark ends, where high chroma clips out of sRGB.
 */
export function buildRamp(base: string): RampStop[] {
  const p = parseColor(base);
  if (!p.valid) return [];
  const { c, h } = p.oklch;

  return RAMP_STOPS.map(({ step, l }) => {
    // Chroma peaks in the mid range and falls off at both extremes.
    const distanceFromMid = Math.abs(l - 0.58) / 0.58;
    const chroma = Math.max(0.008, c * (1 - distanceFromMid * 0.55));
    const hex = oklchToHex(l, chroma, h);
    return {
      step,
      hex,
      oklch: formatOklch(l, chroma, h),
      onWhite: contrast(hex, "#ffffff"),
      onBlack: contrast(hex, "#000000"),
    };
  });
}

/**
 * Section 5 forbids pure gray: every neutral carries a slight hue from the
 * primary brand color, at chroma 0.005–0.015 in OKLCH.
 */
export function buildTintedNeutrals(brand: string, chroma = 0.01): RampStop[] {
  const p = parseColor(brand);
  if (!p.valid) return [];
  const h = p.oklch.h;
  const clamped = Math.min(0.015, Math.max(0.005, chroma));

  return RAMP_STOPS.map(({ step, l }) => {
    const hex = oklchToHex(l, clamped, h);
    return {
      step,
      hex,
      oklch: formatOklch(l, clamped, h),
      onWhite: contrast(hex, "#ffffff"),
      onBlack: contrast(hex, "#000000"),
    };
  });
}

/** True when a neutral is pure gray — which the color section disallows. */
export function isPureGray(input: string): boolean {
  const p = parseColor(input);
  return p.valid && p.oklch.c < 0.004;
}

/**
 * Dark-mode counterpart for a light-mode color: the section's rule is to
 * reduce chroma slightly and lift lightness, never to invert.
 */
export function suggestDarkVariant(light: string): string {
  const p = parseColor(light);
  if (!p.valid) return light;
  const { l, c, h } = p.oklch;
  // Mirror lightness around the midpoint, then pull chroma back ~15%.
  const newL = Math.min(0.95, Math.max(0.12, 1 - l * 0.82));
  return oklchToHex(newL, c * 0.85, h);
}

/* ------------------------------------------------------------------ */
/* Color-vision simulation                                             */
/* ------------------------------------------------------------------ */

export type CvdType = "protanopia" | "deuteranopia" | "tritanopia";

/**
 * Brettel/Viénot-style linear approximations in linear-RGB. Good enough to
 * catch "these two chart colors collapse into one" during design review.
 */
const CVD_MATRICES: Record<CvdType, number[][]> = {
  protanopia: [
    [0.567, 0.433, 0.0],
    [0.558, 0.442, 0.0],
    [0.0, 0.242, 0.758],
  ],
  deuteranopia: [
    [0.625, 0.375, 0.0],
    [0.7, 0.3, 0.0],
    [0.0, 0.3, 0.7],
  ],
  tritanopia: [
    [0.95, 0.05, 0.0],
    [0.0, 0.433, 0.567],
    [0.0, 0.475, 0.525],
  ],
};

function srgbToLinear(v: number): number {
  return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
}

function linearToSrgb(v: number): number {
  const clamped = Math.min(1, Math.max(0, v));
  return clamped <= 0.0031308
    ? clamped * 12.92
    : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
}

export function simulateCvd(input: string, type: CvdType): string {
  const rgb = toRgb(parse(input) ?? undefined);
  if (!rgb) return input;

  const lin = [srgbToLinear(rgb.r), srgbToLinear(rgb.g), srgbToLinear(rgb.b)];
  const m = CVD_MATRICES[type];
  const out = m.map((row) => row[0] * lin[0] + row[1] * lin[1] + row[2] * lin[2]);

  return (
    formatHex({
      mode: "rgb",
      r: linearToSrgb(out[0]),
      g: linearToSrgb(out[1]),
      b: linearToSrgb(out[2]),
    }) ?? input
  );
}

/**
 * Flags palette entries that become indistinguishable under any simulated
 * color-vision deficiency. Used by the data-visualization check.
 */
export function findCvdCollisions(
  colors: { name: string; value: string }[],
  threshold = 1.15
): { a: string; b: string; type: CvdType; ratio: number }[] {
  const collisions: { a: string; b: string; type: CvdType; ratio: number }[] = [];
  const types: CvdType[] = ["protanopia", "deuteranopia", "tritanopia"];

  for (const type of types) {
    for (let i = 0; i < colors.length; i++) {
      for (let j = i + 1; j < colors.length; j++) {
        const a = simulateCvd(colors[i].value, type);
        const b = simulateCvd(colors[j].value, type);
        const ratio = contrast(a, b);
        if (ratio > 0 && ratio < threshold) {
          collisions.push({ a: colors[i].name, b: colors[j].name, type, ratio });
        }
      }
    }
  }
  return collisions;
}
