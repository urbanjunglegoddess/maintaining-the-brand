import type { Section } from "../types";

export const tokens: Section = {
  id: "tokens",
  number: 4,
  title: "Design Tokens",
  part: "Foundations",
  summary:
    "Named values that store design decisions, layered primitive → semantic → component → theme.",
  whyItMatters:
    "Without tokens, design decisions exist only in visual files and get re-interpreted every time an engineer writes CSS. With tokens, the decision is made once and referenced everywhere.",
  guidance: [
    {
      kind: "prose",
      text: "Design tokens are the named values that store design decisions like color, spacing, type size, and border radius. They make the system consistent because the same underlying values can be used across design tools and code.",
    },
    {
      kind: "callout",
      tone: "definition",
      title: "Tokens are the bridge",
      text: "They connect design intent to code implementation. Organize them by type and meaning: base tokens, semantic tokens, and component-specific tokens where needed.",
    },
    { kind: "heading", text: "Layer 1 — Primitive tokens (raw values)" },
    {
      kind: "prose",
      text: "Primitive tokens are the lowest level. They store raw values without meaning attached. They are the palette from which semantic tokens draw.",
    },
    {
      kind: "code",
      language: "css",
      code: `color-green-500: oklch(58% 0.12 150);
space-16: 16px;
font-size-20: 1.25rem;
radius-8: 8px;`,
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Never reference primitives from components",
      text: "Primitive tokens exist only to feed semantic tokens. A component that reaches for `color-green-500` has hardcoded a brand decision it cannot later escape.",
    },
    { kind: "heading", text: "Layer 2 — Semantic tokens (meaning-based)" },
    {
      kind: "prose",
      text: "Semantic tokens assign meaning to primitive values. They describe purpose, not appearance. Semantic tokens are what components reference. When the brand changes, you remap semantic tokens to different primitives and the components never change.",
    },
    {
      kind: "code",
      language: "css",
      code: `color-action-primary: {color-green-500};
space-section: {space-16};
font-size-body: {font-size-20};
radius-card: {radius-8};`,
    },
    { kind: "heading", text: "Layer 3 — Component tokens" },
    {
      kind: "prose",
      text: "Component tokens are scoped to a single component and reference semantic tokens. They exist for components complex enough to need their own overrides without disrupting the global system.",
    },
    {
      kind: "code",
      language: "css",
      code: `button-padding-horizontal: {space-action};
button-background-primary: {color-action-primary};
button-radius: {radius-interactive};`,
    },
    { kind: "heading", text: "Layer 4 — Theme tokens (mode and brand variants)" },
    {
      kind: "prose",
      text: "Theme tokens are semantic tokens that resolve differently depending on context: light mode versus dark mode, brand A versus brand B, compact versus comfortable density. For example, `color-surface-default` resolves to white in light mode and gray-900 in dark mode; `space-section` resolves to 48px in comfortable density and 32px in compact.",
    },
    { kind: "heading", text: "Naming convention" },
    {
      kind: "code",
      language: "text",
      code: `[category]-[property]-[element]-[variant]-[state]

color-background-surface-default
color-text-body-primary
color-border-input-error
space-padding-button-compact
font-size-heading-xl`,
    },
    {
      kind: "compare",
      dont: [
        "`--blue-primary-button-bg-2` — invented order, unsearchable",
        "`--spacing-8` for a value that is not 8px",
        "Two tokens with the same value and different names",
        "Semantic tokens that describe appearance: `color-light-gray-border`",
      ],
      do: [
        "`--color-background-surface-default` — reads left to right, general to specific",
        "`--space-4` mapped to a semantic `--space-padding-card`",
        "One token per decision, aliased where reused",
        "Semantic tokens that describe purpose: `color-border-subtle`",
      ],
    },
  ],
  worksheets: [
    {
      key: "tokens",
      title: "Token map",
      intent:
        "Produces the primitive → semantic mapping that your CSS, Tailwind, and JSON exports are generated from.",
      mode: "collection",
      addLabel: "Add token",
      titleField: "name",
      minimumRows: 8,
      fields: [
        {
          key: "name",
          label: "Token name",
          type: "text",
          required: true,
          placeholder: "color-background-surface-default",
          span: 2,
        },
        {
          key: "category",
          label: "Category",
          type: "select",
          required: true,
          options: [
            "Color",
            "Spacing",
            "Typography",
            "Radius",
            "Elevation",
            "Border",
            "Motion",
            "Size",
            "Z-index",
          ],
        },
        {
          key: "layer",
          label: "Layer",
          type: "select",
          required: true,
          options: ["Primitive", "Semantic", "Component", "Theme"],
        },
        {
          key: "primitive_value",
          label: "Primitive value",
          type: "text",
          placeholder: "oklch(58% 0.12 150)",
          help: "The raw value, or the primitive token this one references.",
          span: 2,
        },
        {
          key: "meaning",
          label: "Semantic meaning",
          type: "longtext",
          help: "What decision this token stores. Purpose, not appearance.",
          span: 3,
        },
        { key: "usage", label: "Where it is used", type: "longtext", span: 3 },
        { key: "light_value", label: "Light theme value", type: "text" },
        { key: "dark_value", label: "Dark theme value", type: "text" },
        { key: "owner", label: "Owner", type: "text" },
        { key: "a11y_notes", label: "Accessibility notes", type: "longtext", span: 3 },
      ],
    },
  ],
  checklists: [
    {
      key: "token_health",
      title: "Token architecture check",
      items: [
        {
          key: "three_layers",
          label: "Primitive, semantic, and component layers are separated",
          detail: "Components reference semantic tokens only.",
        },
        {
          key: "no_raw",
          label: "No component references a primitive token directly",
        },
        {
          key: "naming",
          label: "Every token follows the documented naming convention",
        },
        {
          key: "both_themes",
          label: "Every semantic color token has a light and a dark value",
        },
        { key: "no_orphans", label: "No token is defined but unused" },
        { key: "no_dupes", label: "No two tokens hold the same value for the same purpose" },
        { key: "owned", label: "Every token has a named owner" },
      ],
    },
  ],
};

export const color: Section = {
  id: "color",
  number: 5,
  title: "Color System",
  part: "Foundations",
  summary:
    "The full palette with assigned roles, contrast pairs, and intentional light and dark themes.",
  whyItMatters:
    "Color is the most mismanaged part of most design systems. Teams add colors without removing old ones, use random values instead of tokens, and ignore contrast until an audit forces corrections.",
  editor: "color",
  guidance: [
    {
      kind: "prose",
      text: "The color section should explain the full palette, not just brand colors. Include primary, secondary, neutral, semantic, state, background, border, text, and chart colors, plus when each should and should not be used. Document contrast requirements and theming rules so colors remain usable and readable across light and dark surfaces.",
    },
    {
      kind: "callout",
      tone: "rule",
      title: "Every color needs a role",
      text: "Colors without assigned roles are unmanaged, and unmanaged colors drift. If you cannot name a color's role, it does not belong in the system.",
    },
    { kind: "heading", text: "Color roles" },
    {
      kind: "terms",
      items: [
        {
          term: "Brand",
          definition:
            "The core identity palette. Used in logos, key brand moments, and marketing. Not necessarily used in UI.",
        },
        {
          term: "Neutral",
          definition:
            "Tinted neutrals for backgrounds, borders, dividers, and secondary text. Pure gray is not allowed — all neutrals carry a slight hue from the primary brand color (chroma 0.005 to 0.015 in OKLCH).",
        },
        {
          term: "Semantic",
          definition:
            "Colors that carry fixed meaning: success (green), warning (amber/orange), danger (red), info (blue). These meanings never change.",
        },
        {
          term: "State",
          definition: "Hover, focus, active, selected, disabled. These modify base colors to show interaction.",
        },
        {
          term: "Surface",
          definition: "Background layers for cards, modals, overlays, and page sections. Multiple elevation levels.",
        },
        {
          term: "Interactive",
          definition: "Colors for clickable elements, links, buttons, and form controls.",
        },
        {
          term: "Data visualization",
          definition:
            "A separate palette optimized for charts and graphs. Must remain distinguishable for colorblind users.",
        },
      ],
    },
    { kind: "heading", text: "Contrast standards" },
    {
      kind: "table",
      headers: ["Element", "Minimum ratio"],
      rows: [
        ["Normal text (under 18px, or under 14px bold)", "4.5:1"],
        ["Large text (18px+, or 14px+ bold)", "3:1"],
        ["UI components and graphical objects", "3:1"],
        ["Focus indicators against adjacent colors", "3:1"],
        ["Non-text indicators (icons, state borders)", "3:1"],
      ],
    },
    { kind: "heading", text: "Theming rules" },
    {
      kind: "list",
      items: [
        "Light mode: use shadows for depth. Darker surfaces recede.",
        "Dark mode: use lighter surfaces for depth. No shadows. Reduce chroma slightly on accent colors. Increase body text lightness.",
        "In dark mode, consider reducing font weight by one step, because light text on dark reads heavier.",
        "Never invert light mode to create dark mode. Design dark mode intentionally.",
        "Test all semantic colors in both modes for sufficient contrast.",
      ],
    },
    {
      kind: "callout",
      tone: "practice",
      title: "Use in practice",
      text: "Pick your primary brand hue first, then derive neutrals by pulling that hue down to chroma 0.005–0.015. The result is a gray that belongs to your brand instead of a gray borrowed from Bootstrap.",
    },
  ],
  worksheets: [
    {
      key: "colors",
      title: "Color palette",
      intent:
        "Produces your live palette with contrast validated on every pairing, in both themes.",
      mode: "collection",
      addLabel: "Add color",
      titleField: "name",
      minimumRows: 6,
      fields: [
        { key: "name", label: "Color name", type: "text", required: true, span: 2 },
        {
          key: "token",
          label: "Token reference",
          type: "text",
          placeholder: "color-action-primary",
          span: 2,
        },
        {
          key: "role",
          label: "Role",
          type: "select",
          required: true,
          options: [
            "Brand",
            "Neutral",
            "Semantic",
            "State",
            "Surface",
            "Interactive",
            "Text",
            "Border",
            "Data visualization",
          ],
        },
        { key: "light_value", label: "Light theme value", type: "color", required: true },
        { key: "dark_value", label: "Dark theme value", type: "color", required: true },
        {
          key: "contrast_pair",
          label: "Contrast pair",
          type: "text",
          help: "What text or element colors are safe to pair with this one.",
          span: 2,
        },
        {
          key: "min_text_size",
          label: "Minimum accessible text size",
          type: "text",
          help: "The smallest text meeting WCAG AA on this background.",
        },
        { key: "intended_use", label: "Intended use", type: "longtext", span: 3 },
        {
          key: "do_not_use",
          label: "Do not use for",
          type: "longtext",
          help: "Explicit misuse cases. This field prevents drift.",
          span: 3,
        },
      ],
    },
  ],
  checklists: [
    {
      key: "color_audit",
      title: "Color audit",
      items: [
        { key: "roles", label: "Every color has an assigned role" },
        { key: "tinted", label: "Neutrals are tinted, not pure gray (chroma 0.005–0.015)" },
        { key: "aa_body", label: "All body text pairings meet 4.5:1" },
        { key: "aa_ui", label: "All UI component colors meet 3:1" },
        { key: "dark_intentional", label: "Dark mode was designed, not inverted" },
        { key: "cvd", label: "Palette tested for protanopia, deuteranopia, and tritanopia" },
        { key: "not_alone", label: "No meaning is conveyed by color alone" },
        { key: "charts", label: "Data visualization palette is separate and distinguishable" },
      ],
    },
  ],
};
