import type { Section } from "../types";

export const iconography: Section = {
  id: "iconography",
  number: 8,
  title: "Iconography and Illustration",
  part: "Interface",
  summary:
    "Icons documented as a language — one grid, one stroke weight, one metaphor per concept — plus illustration art direction.",
  whyItMatters:
    "If some icons are 1px stroke and others 2px, some rounded and others sharp, the set communicates nothing. Consistency in icon treatment matters as much as consistency in color.",
  guidance: [
    {
      kind: "prose",
      text: "Icons should be documented as a system, not a random asset set. Explain style, grid size, stroke weight, fill rules, corner treatment, and when icons should be paired with text.",
    },
    { kind: "heading", text: "Style rules" },
    {
      kind: "terms",
      items: [
        {
          term: "Grid size",
          definition:
            "Define the base grid icons are drawn on, typically 24×24px or 20×20px. All icons must use the same grid.",
        },
        {
          term: "Stroke weight",
          definition:
            "A single stroke weight across all icons, typically 1.5px or 2px. Mixed weights break visual cohesion.",
        },
        {
          term: "Stroke or fill",
          definition:
            "Choose one default. Outline feels lighter and more modern; filled feels bolder and more visible at small sizes. Do not mix randomly.",
        },
        {
          term: "Corner treatment",
          definition:
            "Define whether corners are rounded or sharp, and at what radius. Match the system's border-radius approach.",
        },
        {
          term: "Optical sizing",
          definition:
            "Icons used at 12–16px may need simplified geometry versus the standard 24px version.",
        },
      ],
    },
    { kind: "heading", text: "Metaphor rules" },
    {
      kind: "list",
      items: [
        "Every icon must represent one clear concept. Ambiguous metaphors force users to guess.",
        "Prefer universally understood metaphors over clever or obscure ones.",
        "When an icon's meaning is not immediately obvious, pair it with a text label.",
        "Document the intended meaning of every icon so teams do not reuse the same icon for different concepts.",
      ],
    },
    { kind: "heading", text: "Accessibility requirements" },
    {
      kind: "code",
      language: "html",
      code: `<!-- Decorative: paired with visible text -->
<svg aria-hidden="true">…</svg> Save

<!-- Informational: standalone, conveys meaning -->
<svg role="img" aria-label="Sync failed">…</svg>

<!-- Interactive: parent carries the accessible name -->
<button aria-label="Delete project"><svg aria-hidden="true">…</svg></button>`,
    },
    {
      kind: "list",
      items: [
        "Icons must meet 3:1 contrast against their background when they convey meaning.",
        "Touch targets for icon buttons: 44px minimum, regardless of the icon's visual size.",
      ],
    },
    { kind: "heading", text: "Illustration direction" },
    {
      kind: "prose",
      text: "Illustrations are not icons. They serve different purposes: onboarding, empty states, celebration moments, error recovery, and brand expression.",
    },
    {
      kind: "terms",
      items: [
        { term: "Tone", definition: "Playful, serious, abstract, literal, minimal, or detailed?" },
        {
          term: "Complexity",
          definition: "How many elements and colors can a single illustration contain?",
        },
        { term: "Subject matter", definition: "What subjects are allowed? What is off-limits?" },
        {
          term: "Composition",
          definition: "Do illustrations bleed, contain, float, or anchor relative to content?",
        },
        {
          term: "Color",
          definition:
            "Full brand palette, a limited subset, or an illustration-specific palette?",
        },
        {
          term: "Placement",
          definition: "Hero sections? Empty states? Inline with content? Backgrounds?",
        },
        {
          term: "Size and proportion",
          definition: "Maximum and minimum dimensions, and responsive scaling behavior.",
        },
      ],
    },
  ],
  worksheets: [
    {
      key: "icon_system",
      title: "Icon system rules",
      intent: "Produces the one-page spec any designer needs before drawing a new icon.",
      mode: "single",
      fields: [
        { key: "grid", label: "Grid size", type: "text", required: true, placeholder: "24 × 24px" },
        { key: "stroke", label: "Stroke weight", type: "text", required: true, placeholder: "1.5px" },
        {
          key: "style",
          label: "Stroke or fill default",
          type: "select",
          required: true,
          options: ["Outline", "Filled", "Duotone", "Mixed (documented)"],
        },
        { key: "corners", label: "Corner treatment", type: "text", placeholder: "2px rounded" },
        { key: "optical", label: "Optical sizing rules", type: "longtext", span: 3 },
        { key: "library", label: "Source library or custom set", type: "text", span: 2 },
        { key: "when_labeled", label: "When icons require a text label", type: "longtext", span: 3 },
      ],
    },
    {
      key: "icons",
      title: "Icon inventory",
      intent: "Produces the meaning registry that stops one icon being reused for two concepts.",
      mode: "collection",
      addLabel: "Add icon",
      titleField: "name",
      fields: [
        { key: "name", label: "Icon name", type: "text", required: true, span: 2 },
        { key: "meaning", label: "Meaning", type: "text", required: true, span: 2 },
        { key: "label", label: "Recommended text label", type: "text", span: 2 },
        {
          key: "contexts",
          label: "Approved contexts",
          type: "multiselect",
          options: ["Navigation", "Action", "Status", "Decoration", "Empty state"],
        },
        { key: "avoid", label: "Avoid when", type: "longtext", span: 3 },
        {
          key: "a11y",
          label: "Accessibility treatment",
          type: "select",
          options: ["Decorative (aria-hidden)", "Informational (aria-label)", "Interactive (parent named)"],
        },
      ],
    },
    {
      key: "illustration",
      title: "Illustration direction",
      intent: "Produces the art direction brief you hand an illustrator.",
      mode: "single",
      fields: [
        { key: "tone", label: "Tone", type: "text", span: 2 },
        { key: "complexity", label: "Complexity limit", type: "text", span: 2 },
        { key: "subjects", label: "Allowed subject matter", type: "longtext", span: 3 },
        { key: "off_limits", label: "Off-limits subject matter", type: "longtext", span: 3 },
        { key: "composition", label: "Composition rules", type: "longtext", span: 3 },
        { key: "palette", label: "Color approach", type: "longtext", span: 3 },
        { key: "placement", label: "Approved placements", type: "longtext", span: 3 },
        { key: "sizing", label: "Size and proportion rules", type: "longtext", span: 3 },
      ],
    },
  ],
};

export const motion: Section = {
  id: "motion",
  number: 9,
  title: "Motion and Feedback",
  part: "Interface",
  summary:
    "Purpose, duration, easing, and reduced-motion rules — plus the motion that is explicitly banned.",
  whyItMatters:
    "Motion is the most commonly misused tool in UI. Animation for its own sake creates noise, slows users down, and causes accessibility problems.",
  guidance: [
    {
      kind: "prose",
      text: "Motion documentation should describe purpose, timing, easing, and accessibility-safe behavior. Motion should support orientation, feedback, and hierarchy — not decoration for its own sake.",
    },
    { kind: "heading", text: "Every animation must serve one purpose" },
    {
      kind: "terms",
      items: [
        {
          term: "Feedback",
          definition: "Confirming an action was received: button press, toggle, submission.",
        },
        {
          term: "Orientation",
          definition: "Showing where something came from or went: drawer opening, page transition.",
        },
        {
          term: "Hierarchy",
          definition: "Drawing attention to the most important change: notification, new content.",
        },
        {
          term: "Continuity",
          definition: "Maintaining spatial relationships: expanding accordion, reordering list.",
        },
      ],
    },
    {
      kind: "callout",
      tone: "rule",
      title: "The purpose test",
      text: "If an animation does not serve feedback, orientation, hierarchy, or continuity, it should not exist.",
    },
    { kind: "heading", text: "Duration" },
    {
      kind: "table",
      headers: ["Duration", "Use case", "Examples"],
      rows: [
        ["100–150ms", "Instant feedback", "Button press, toggle, color change, checkbox"],
        ["200–300ms", "State changes", "Menu open, tooltip appear, hover, dropdown"],
        ["300–500ms", "Layout changes", "Accordion expand, modal appear, drawer slide, tab change"],
        ["500–800ms", "Entrance animations", "Page load, hero reveal, staggered list appearance"],
      ],
    },
    {
      kind: "callout",
      tone: "tip",
      title: "Exits are faster than entrances",
      text: "Use roughly 75% of the enter duration for the exit. Users want things to leave quickly.",
    },
    { kind: "heading", text: "Easing" },
    {
      kind: "table",
      caption:
        "Do not use the CSS `ease` keyword. It is a compromise that is rarely optimal.",
      headers: ["Curve", "Use for", "CSS value"],
      rows: [
        ["Ease-out (exponential)", "Elements entering the viewport", "cubic-bezier(0.16, 1, 0.3, 1)"],
        ["Ease-in", "Elements leaving the viewport", "cubic-bezier(0.7, 0, 0.84, 0)"],
        ["Ease-in-out", "State toggles, position changes", "cubic-bezier(0.65, 0, 0.35, 1)"],
        ["Ease-out quart", "Micro-interactions", "cubic-bezier(0.25, 1, 0.5, 1)"],
        ["Ease-out quint", "Micro-interactions", "cubic-bezier(0.22, 1, 0.36, 1)"],
      ],
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Bounce and elastic curves are banned",
      text: "They feel amateur. Real objects decelerate smoothly.",
    },
    { kind: "heading", text: "What to animate" },
    {
      kind: "prose",
      text: "Only animate `transform` and `opacity`. Everything else causes layout recalculation and jank.",
    },
    {
      kind: "compare",
      dont: [
        "`width`, `height`, `top`, `left`",
        "`margin`, `padding`",
        "Animating `height: auto` with a JS measurement hack",
      ],
      do: [
        "`transform: translateX/Y` for position",
        "`transform: scale` for size",
        "`opacity` for visibility",
        "`grid-template-rows: 0fr → 1fr` for accordions",
      ],
    },
    { kind: "heading", text: "Loading behavior" },
    {
      kind: "list",
      items: [
        "Use skeleton screens instead of spinners for content loading. Skeletons preview the content shape and feel faster.",
        "Spinners are acceptable for discrete actions where the result shape is unknown.",
        "Show loading states within 300ms. If loading completes under 300ms, show nothing — it creates flicker.",
        "For operations over 4 seconds, add a progress indicator or status message.",
      ],
    },
    { kind: "heading", text: "Staggered animations" },
    {
      kind: "list",
      items: [
        "Use stagger for lists and grids entering the viewport.",
        "Per-item delay: 30–60ms.",
        "Cap total stagger time: 10 items at 50ms = 500ms maximum.",
        "For lists longer than 10 items, reduce the delay or only stagger the first 8–10.",
      ],
    },
    { kind: "heading", text: "Reduced motion" },
    {
      kind: "code",
      language: "css",
      code: `@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}`,
    },
    {
      kind: "callout",
      tone: "rule",
      title: "Remove the animation, never the state change",
      text: "Replace motion with instant state changes or a crossfade of 100ms maximum. Test the interface with reduced motion enabled to confirm every transition still communicates its state change. Reduced motion is a system requirement, not a preference.",
    },
    { kind: "heading", text: "Banned motion" },
    {
      kind: "list",
      items: [
        "Parallax scrolling on content-reading pages.",
        "Auto-playing carousels or sliders.",
        "Bounce or elastic easing.",
        "Animation on page load that blocks interaction.",
        "Looping animations that cannot be paused.",
        "Motion that moves content the user is currently reading.",
      ],
    },
  ],
  worksheets: [
    {
      key: "motion",
      title: "Motion inventory",
      intent: "Produces the animation registry, each entry justified by a purpose category.",
      mode: "collection",
      addLabel: "Add animation",
      titleField: "name",
      fields: [
        { key: "name", label: "Animation name", type: "text", required: true, span: 2 },
        {
          key: "purpose",
          label: "Purpose category",
          type: "select",
          required: true,
          options: ["Feedback", "Orientation", "Hierarchy", "Continuity"],
          help: "If none of these fit, the animation should not exist.",
        },
        { key: "duration", label: "Duration", type: "text", required: true, placeholder: "200ms" },
        {
          key: "easing",
          label: "Easing curve",
          type: "text",
          required: true,
          placeholder: "cubic-bezier(0.16, 1, 0.3, 1)",
          span: 2,
        },
        {
          key: "properties",
          label: "Properties animated",
          type: "multiselect",
          options: ["transform", "opacity", "grid-template-rows", "filter", "Other (justify)"],
        },
        { key: "trigger", label: "Trigger", type: "text", span: 2 },
        {
          key: "reduced",
          label: "Reduced-motion fallback",
          type: "longtext",
          required: true,
          span: 3,
        },
      ],
    },
  ],
  checklists: [
    {
      key: "motion_audit",
      title: "Motion audit",
      items: [
        { key: "purpose", label: "Every animation maps to feedback, orientation, hierarchy, or continuity" },
        { key: "props", label: "Only transform and opacity are animated" },
        { key: "no_ease", label: "No use of the bare `ease` keyword" },
        { key: "no_bounce", label: "No bounce or elastic curves" },
        { key: "exit_faster", label: "Exit durations are ~75% of enter durations" },
        { key: "reduced", label: "prefers-reduced-motion is respected everywhere" },
        { key: "tested", label: "Interface tested with reduced motion enabled" },
        { key: "no_autoplay", label: "No auto-playing carousels or unpausable loops" },
      ],
    },
  ],
};
