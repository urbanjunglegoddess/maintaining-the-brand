import type { Section } from "../types";

export const typography: Section = {
  id: "typography",
  number: 6,
  title: "Typography System",
  part: "Foundations",
  summary:
    "Families, scale, weights, line heights, measure, and the responsive and dark-mode rules that keep them readable.",
  whyItMatters:
    "Typography is how users read hierarchy before they read content. The difference between a clear interface and a confusing one is almost always typographic.",
  editor: "typography",
  guidance: [
    {
      kind: "prose",
      text: "Typography should define type families, sizes, weights, line heights, letter spacing, and usage hierarchy. Explain how headings, body text, labels, captions, and data text differ, because typography is one of the main ways users understand structure.",
    },
    { kind: "heading", text: "Font selection rules" },
    {
      kind: "list",
      items: [
        "System fonts are a strong default for data-dense and utilitarian pages. They load instantly, render crisply, and look native to every platform.",
        "Custom fonts are appropriate when the page needs its own personality. Brand sites, marketing pages, and editorial products benefit from distinctive type.",
        "One well-chosen family in multiple weights almost always creates cleaner hierarchy than two competing typefaces. Only add a second font when you need genuine structural contrast.",
        "Never pair fonts that are similar but not identical. Two geometric sans-serifs, or two humanist serifs, create visual tension without clear hierarchy.",
        "Do not default to the same fonts every project uses. A technical tool does not need a serif for warmth. Make deliberate choices.",
      ],
    },
    { kind: "heading", text: "Type scale" },
    {
      kind: "table",
      caption:
        "A 5-size system covers most needs. Popular ratios: 1.25 (major third), 1.333 (perfect fourth), 1.5 (perfect fifth). Pick one and commit.",
      headers: ["Role", "Typical size", "Use case"],
      rows: [
        ["xs", "0.75rem (12px)", "Captions, legal text, timestamps"],
        ["sm", "0.875rem (14px)", "Secondary UI, metadata, helper text"],
        ["base", "1rem (16px)", "Body text, primary reading"],
        ["lg", "1.25–1.5rem (20–24px)", "Subheadings, lead text, section titles"],
        ["xl", "2rem (32px)", "Page headings, hero text"],
        ["2xl", "3rem (48px)", "Display headings"],
        ["3xl", "4rem+ (64px+)", "Hero display, campaign titles"],
      ],
    },
    { kind: "heading", text: "Line height and measure" },
    {
      kind: "list",
      items: [
        "Body text: 1.5 line-height. On 16px type this creates a 24px vertical rhythm.",
        "Headings: 1.0 to 1.2 — tighter, because headings are larger and need less leading.",
        "Captions and small text: 1.4 to 1.5.",
        "Line-height is the base unit for vertical spacing. If body line-height is 24px, spacing values should be multiples of 24px.",
        "Body measure: 65 to 75 characters per line. Use `ch` units (`max-width: 65ch`).",
        "Narrow columns (under 45ch) need tighter line-height. Wide columns (over 75ch) need looser.",
        "Never let body text run full-width on a large screen.",
      ],
    },
    { kind: "heading", text: "Weight and emphasis" },
    {
      kind: "list",
      items: [
        "Use at least two weight steps for clear hierarchy (Regular 400 and Bold 700).",
        "Medium (500) is useful for UI labels and secondary emphasis.",
        "Avoid more than 3–4 weights in a single interface. More creates noise.",
        "Italic for inline emphasis, quotations, or foreign terms. Not for decoration.",
        "ALL-CAPS requires 5–12% letter-spacing (0.05em–0.12em), because capitals sit too close at default spacing.",
      ],
    },
    { kind: "heading", text: "Responsive typography" },
    {
      kind: "code",
      language: "css",
      code: `/* Fluid display heading */
font-size: clamp(2rem, 5vw, 4rem);

/* Body stays fixed at 16px minimum across all breakpoints */
font-size: 1rem;`,
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Floors that do not move",
      text: "Never go below 12px for any text a user needs to read. Body stays at 16px minimum at every breakpoint. Test typography at 200% zoom.",
    },
    { kind: "heading", text: "OpenType features and rendering polish" },
    {
      kind: "code",
      language: "css",
      code: `font-variant-numeric: tabular-nums;      /* tables, metrics, dashboards */
font-variant-numeric: diagonal-fractions; /* amounts and measurements */
font-variant-caps: all-small-caps;        /* abbreviations */
font-variant-ligatures: none;             /* code */
font-optical-sizing: auto;                /* variable fonts */

text-wrap: balance;  /* headings — evens out line lengths */
text-wrap: pretty;   /* body — reduces orphans and ragged endings */`,
    },
    { kind: "heading", text: "Dark mode adjustments" },
    {
      kind: "prose",
      text: "Light text on dark backgrounds needs compensation on three axes: bump line-height by 0.05 to 0.1, add letter-spacing of 0.01 to 0.02em, and optionally step body weight up one notch, because light-on-dark reads as lighter.",
    },
    {
      kind: "compare",
      dont: [
        "Two similar sans-serifs fighting for the same job",
        "px font sizes that ignore user zoom settings",
        "Body text at 14px because it looks tighter",
        "ALL-CAPS at default letter-spacing",
        "Full-width paragraphs on a 1920px monitor",
      ],
      do: [
        "One family, three weights, clear size contrast",
        "rem/em sizing with a px floor only where required",
        "16px body minimum, everywhere",
        "ALL-CAPS with 0.08em tracking",
        "`max-width: 65ch` on reading columns",
      ],
    },
  ],
  worksheets: [
    {
      key: "families",
      title: "Font families",
      intent: "Produces the family and fallback declarations for your CSS export.",
      mode: "collection",
      addLabel: "Add family",
      titleField: "family",
      minimumRows: 1,
      fields: [
        { key: "family", label: "Font family", type: "text", required: true, span: 2 },
        {
          key: "role",
          label: "Role",
          type: "select",
          required: true,
          options: ["Display", "Body", "UI", "Mono", "Accent"],
        },
        {
          key: "fallback",
          label: "Fallback stack",
          type: "text",
          required: true,
          placeholder: "ui-sans-serif, system-ui, sans-serif",
          span: 3,
        },
        { key: "source", label: "Source or license", type: "text", span: 2 },
        {
          key: "weights",
          label: "Weights available",
          type: "text",
          placeholder: "400, 500, 700",
        },
      ],
    },
    {
      key: "type_styles",
      title: "Type styles",
      intent:
        "Produces the named type scale that components reference instead of inventing sizes.",
      mode: "collection",
      addLabel: "Add type style",
      titleField: "name",
      minimumRows: 5,
      seed: [
        { name: "Display", size_rem: "3", weight: "700", line_height: "1.1" },
        { name: "Heading 1", size_rem: "2", weight: "700", line_height: "1.2" },
        { name: "Heading 2", size_rem: "1.5", weight: "600", line_height: "1.25" },
        { name: "Body", size_rem: "1", weight: "400", line_height: "1.5" },
        { name: "Caption", size_rem: "0.75", weight: "400", line_height: "1.4" },
      ],
      fields: [
        { key: "name", label: "Style name", type: "text", required: true, span: 2 },
        { key: "family", label: "Font family", type: "text" },
        { key: "size_rem", label: "Size (rem)", type: "text", required: true },
        { key: "weight", label: "Weight", type: "text", required: true },
        { key: "line_height", label: "Line height", type: "text", required: true },
        { key: "letter_spacing", label: "Letter spacing", type: "text" },
        { key: "use_case", label: "Use case", type: "longtext", span: 3 },
        {
          key: "responsive",
          label: "Responsive behavior",
          type: "longtext",
          placeholder: "clamp(2rem, 5vw, 4rem)",
          span: 3,
        },
        { key: "do_not_use", label: "Do not use for", type: "longtext", span: 3 },
      ],
    },
  ],
  checklists: [
    {
      key: "type_checklist",
      title: "Typography documentation checklist",
      items: [
        { key: "families", label: "Font families with full names and sources" },
        { key: "fallbacks", label: "Fallback font stack for every family" },
        { key: "weights", label: "Complete weight inventory" },
        { key: "scale", label: "Full type scale with pixel and rem values" },
        { key: "headings", label: "Heading hierarchy with levels, sizes, weights, and spacing" },
        { key: "body", label: "Body text styles with line-height and measure" },
        { key: "ui", label: "UI labels, helper text, and caption styles" },
        { key: "numerals", label: "Numeral and tabular figure settings" },
        { key: "truncation", label: "Truncation and wrapping rules" },
        { key: "responsive", label: "Responsive scaling behavior" },
        { key: "dark", label: "Dark mode adjustments" },
      ],
    },
  ],
};

export const spacing: Section = {
  id: "spacing",
  number: 7,
  title: "Spacing and Layout",
  part: "Foundations",
  summary:
    "The 4px-based scale, grids, containers, breakpoints, and density modes that end arbitrary spacing decisions.",
  whyItMatters:
    "Spacing is invisible structure. When it is wrong, everything looks wrong but nobody can articulate why. When it is right, interfaces feel calm without anyone noticing.",
  editor: "spacing",
  guidance: [
    {
      kind: "prose",
      text: "Spacing rules define rhythm, alignment, and breathing room. The system should explain spacing units, layout grids, container widths, and responsive spacing behavior so teams stop making arbitrary decisions.",
    },
    {
      kind: "callout",
      tone: "rule",
      title: "Use a 4px base unit",
      text: "An 8px system is too coarse — you will frequently need 12px, which sits between 8 and 16. A 4px base gives you the granularity real interfaces need.",
    },
    {
      kind: "table",
      caption: "Reference scale. Adjust values, but keep the 4px base.",
      headers: ["Token", "Value", "Typical use"],
      rows: [
        ["space-1", "4px", "Hairline gaps, icon-to-text offset"],
        ["space-2", "8px", "Tight inline spacing, small gaps"],
        ["space-3", "12px", "Form field internal padding, compact groups"],
        ["space-4", "16px", "Default padding, card internal spacing"],
        ["space-5", "24px", "Section sub-groups, comfortable padding"],
        ["space-6", "32px", "Section spacing, generous padding"],
        ["space-7", "48px", "Major section breaks, page section gaps"],
        ["space-8", "64px", "Hero spacing, primary page breathing room"],
        ["space-9", "96px", "Page-level spacing, dramatic whitespace"],
      ],
    },
    {
      kind: "callout",
      tone: "tip",
      title: "Gap, not margin",
      text: "Use `gap` for spacing between siblings. It eliminates margin collapse and the cleanup hacks that follow it. Name tokens semantically (`--space-sm`, `--space-lg`) rather than by raw step number.",
    },
    { kind: "heading", text: "Layout grid" },
    {
      kind: "code",
      language: "css",
      code: `/* Responsive grid without breakpoints */
grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));`,
    },
    {
      kind: "list",
      items: [
        "For complex page layouts, use CSS Grid with named areas and redefine them at breakpoints.",
        "Standard column systems: 4 columns mobile, 8 tablet, 12 desktop.",
        "Gutters should match the spacing scale — 16px or 24px are common.",
        "Prefer intrinsic sizing (`auto-fit`, `minmax`, `clamp`) over breakpoints when possible.",
      ],
    },
    { kind: "heading", text: "Containers and breakpoints" },
    {
      kind: "table",
      headers: ["Container", "Max width", "Use case"],
      rows: [
        ["Narrow", "640px", "Reading content, forms, settings"],
        ["Default", "1024px", "Standard app layouts"],
        ["Wide", "1280px", "Dashboards, data-dense pages"],
        ["Full", "100%", "Edge-to-edge layouts, heroes"],
      ],
    },
    {
      kind: "table",
      caption: "Use min-width (mobile-first) for breakpoints.",
      headers: ["Name", "Width", "Context"],
      rows: [
        ["sm", "640px", "Large phones, small tablets"],
        ["md", "768px", "Tablets, small laptops"],
        ["lg", "1024px", "Laptops, standard desktops"],
        ["xl", "1280px", "Large desktops, wide monitors"],
        ["2xl", "1536px", "Ultra-wide displays"],
      ],
    },
    { kind: "heading", text: "What changes across viewports" },
    {
      kind: "terms",
      items: [
        {
          term: "Layout",
          definition:
            "Columns collapse. Sidebars become drawers or tabs. Navigation moves to bottom on mobile.",
        },
        { term: "Typography", definition: "Headings scale down. Body stays fixed at 16px minimum." },
        {
          term: "Spacing",
          definition: "Reduce generous desktop whitespace on mobile, but keep rhythm intact.",
        },
        {
          term: "Touch",
          definition: "44px minimum tap targets. Hover states need touch-friendly equivalents.",
        },
        {
          term: "Content",
          definition: "Hide secondary content on small screens rather than cramming everything in.",
        },
      ],
    },
    { kind: "heading", text: "Alignment rules" },
    {
      kind: "list",
      items: [
        "Text aligns left in LTR languages. Centered text is reserved for short headlines and callouts.",
        "Numbers align right in tables.",
        "Form labels align consistently: all above fields, or all inline — not a mix.",
        "Icons align to the optical center, not the geometric center.",
      ],
    },
    { kind: "heading", text: "Density levels" },
    {
      kind: "terms",
      items: [
        { term: "Comfortable", definition: "Default spacing for general use." },
        {
          term: "Compact",
          definition: "Reduced spacing for data-dense interfaces, power users, and admin panels.",
        },
        {
          term: "Spacious",
          definition: "Increased spacing for marketing pages, reading experiences, and consumer apps.",
        },
      ],
    },
  ],
  worksheets: [
    {
      key: "spacing_scale",
      title: "Spacing scale",
      intent: "Produces the spacing tokens your CSS and Tailwind exports are built from.",
      mode: "collection",
      addLabel: "Add step",
      titleField: "token",
      minimumRows: 6,
      seed: [
        { token: "space-1", value: "4px", use: "Hairline gaps, icon-to-text offset" },
        { token: "space-2", value: "8px", use: "Tight inline spacing" },
        { token: "space-3", value: "12px", use: "Form field padding, compact groups" },
        { token: "space-4", value: "16px", use: "Default padding, card internal spacing" },
        { token: "space-5", value: "24px", use: "Section sub-groups" },
        { token: "space-6", value: "32px", use: "Section spacing" },
        { token: "space-7", value: "48px", use: "Major section breaks" },
        { token: "space-8", value: "64px", use: "Hero spacing" },
        { token: "space-9", value: "96px", use: "Page-level spacing" },
      ],
      fields: [
        { key: "token", label: "Spacing token", type: "text", required: true, span: 2 },
        { key: "value", label: "Pixel value", type: "text", required: true },
        { key: "use", label: "Typical use", type: "longtext", span: 3 },
        { key: "min_case", label: "Minimum use case", type: "text", span: 2 },
        { key: "max_case", label: "Maximum use case", type: "text", span: 2 },
        { key: "responsive", label: "Responsive behavior", type: "longtext", span: 3 },
        {
          key: "density",
          label: "Density variant",
          type: "select",
          options: ["Comfortable", "Compact", "Spacious", "All"],
        },
      ],
    },
    {
      key: "layout",
      title: "Layout and breakpoints",
      intent: "Produces the container widths and breakpoints your grid is built on.",
      mode: "single",
      fields: [
        {
          key: "base_unit",
          label: "Base unit",
          type: "text",
          required: true,
          placeholder: "4px",
        },
        {
          key: "columns",
          label: "Column system",
          type: "text",
          placeholder: "4 mobile / 8 tablet / 12 desktop",
          span: 2,
        },
        { key: "gutter", label: "Gutter", type: "text", placeholder: "24px" },
        { key: "container_narrow", label: "Narrow container", type: "text", placeholder: "640px" },
        { key: "container_default", label: "Default container", type: "text", placeholder: "1024px" },
        { key: "container_wide", label: "Wide container", type: "text", placeholder: "1280px" },
        {
          key: "breakpoints",
          label: "Breakpoints",
          type: "longtext",
          placeholder: "sm 640 · md 768 · lg 1024 · xl 1280 · 2xl 1536",
          span: 3,
        },
        {
          key: "densities",
          label: "Density modes supported",
          type: "multiselect",
          options: ["Comfortable", "Compact", "Spacious"],
        },
        { key: "alignment", label: "Alignment rules", type: "longtext", span: 3 },
      ],
    },
  ],
};
