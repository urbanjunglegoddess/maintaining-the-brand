import type { Section } from "../types";

export const accessibility: Section = {
  id: "accessibility",
  number: 13,
  title: "Accessibility",
  part: "Interface",
  summary:
    "WCAG-aligned requirements for contrast, focus, keyboard, semantics, targets, text, and media — as a constraint, not a checklist.",
  whyItMatters:
    "If documentation treats accessibility as an appendix, teams treat it as optional. It is a constraint that applies to every decision in the system.",
  guidance: [
    {
      kind: "prose",
      text: "Accessibility should be a core system requirement, not a final checklist. WCAG-aligned documentation should include contrast, focus visibility, keyboard support, semantic structure, touch targets, readable text, alt text, and support for media alternatives.",
    },
    {
      kind: "callout",
      tone: "rule",
      title: "Accessibility is not a feature",
      text: "It is woven into every section of this workbook and also has its own chapter for cross-cutting requirements. A section that skips accessibility is not done.",
    },
    { kind: "heading", text: "Choosing a compliance level" },
    {
      kind: "terms",
      items: [
        {
          term: "WCAG 2.1 Level A",
          definition: "Minimum legal requirement in most jurisdictions. Covers the most critical barriers.",
        },
        {
          term: "WCAG 2.1 Level AA",
          definition: "The standard target for most organizations. Covers contrast, resize, keyboard, and more.",
        },
        {
          term: "WCAG 2.1 Level AAA",
          definition: "The highest standard. Rarely achievable site-wide but useful for specific content.",
        },
        {
          term: "WCAG 2.2",
          definition:
            "The latest version. Adds requirements for focus appearance, dragging alternatives, and target size.",
        },
      ],
    },
    { kind: "heading", text: "Contrast requirements" },
    {
      kind: "table",
      headers: ["Element type", "Minimum ratio", "Standard"],
      rows: [
        ["Normal text (under 18px)", "4.5:1", "WCAG AA"],
        ["Large text (18px+, or 14px+ bold)", "3:1", "WCAG AA"],
        ["UI components (borders, icons)", "3:1", "WCAG AA"],
        ["Focus indicators", "3:1 against adjacent colors", "WCAG 2.2"],
        ["Non-text content conveying info", "3:1", "WCAG AA"],
        ["Enhanced contrast", "7:1 normal, 4.5:1 large", "WCAG AAA"],
      ],
    },
    {
      kind: "list",
      items: [
        "Never use color alone to convey meaning. Always pair with shape, text, or icon.",
        "Test contrast in both light and dark modes.",
        "Test with simulated color blindness: protanopia, deuteranopia, tritanopia.",
        "Document the contrast ratio for every color pairing in the system.",
      ],
    },
    { kind: "heading", text: "Focus indicators" },
    {
      kind: "code",
      language: "css",
      code: `:focus-visible {
  outline: 3px solid var(--color-focus-ring);
  outline-offset: 2px;
}`,
    },
    {
      kind: "list",
      items: [
        "Never use `outline: none` without a visible replacement.",
        "Use `:focus-visible` so focus shows for keyboard users and not on mouse click.",
        "Focus rings: 2–3px thick, 3:1 minimum contrast against adjacent colors, offset from the element.",
        "Focus style must be consistent across all interactive elements, and visible on every background the element can appear on.",
        "Test focus visibility in both light and dark modes.",
      ],
    },
    { kind: "heading", text: "Keyboard navigation" },
    {
      kind: "table",
      headers: ["Key", "Behavior"],
      rows: [
        ["Tab", "Moves focus to the next interactive element"],
        ["Shift + Tab", "Moves focus to the previous interactive element"],
        ["Enter / Space", "Activates the focused element"],
        ["Escape", "Closes modals, popovers, dropdowns; dismisses overlays"],
        ["Arrow keys", "Navigates within composite widgets: tabs, menus, radio groups, sliders"],
      ],
    },
    {
      kind: "list",
      items: [
        "Tab order must match visual reading order.",
        "No keyboard traps: focus must never get stuck in a region with no exit.",
        "Skip links should let keyboard users bypass repetitive navigation.",
        "Manage focus when content changes: modals trap focus, and closing one returns focus to the trigger.",
        "Custom interactive elements must implement the appropriate WAI-ARIA keyboard pattern.",
      ],
    },
    { kind: "heading", text: "Semantic HTML" },
    {
      kind: "list",
      items: [
        "Use the correct element for the job: `<button>` for actions, `<a>` for navigation, `<input>` for form fields.",
        "Never use `<div>` or `<span>` as interactive elements without ARIA roles and keyboard handlers.",
        "Heading levels must be hierarchical and never skip levels.",
        "Lists use `<ul>`, `<ol>`, or `<dl>`. Tables use `<table>` with `<th>` and proper scope attributes.",
        "Landmarks — `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>` — must be present and meaningful.",
      ],
    },
    { kind: "heading", text: "The five rules of ARIA" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Do not use ARIA if native HTML can do the job.",
        "Do not change native semantics unless absolutely necessary.",
        "All interactive ARIA elements must be keyboard operable.",
        "Do not use `role=\"presentation\"` or `aria-hidden=\"true\"` on focusable elements.",
        "All interactive elements must have an accessible name.",
      ],
    },
    { kind: "heading", text: "Touch targets, text, and media" },
    {
      kind: "list",
      items: [
        "Minimum touch target 44×44px. WCAG 2.2 permits 24×24px with sufficient spacing.",
        "Targets may look smaller than 44px but must expand the tap area with padding or pseudo-elements.",
        "Body text minimum 16px; resizable to 200% without loss of content or function.",
        "Text must reflow at 320px viewport width with no horizontal scrolling.",
        "Line spacing at least 1.5×; paragraph spacing at least 2× the font size. No justified text.",
        "Meaningful images need descriptive alt text; decorative images need empty `alt=\"\"`.",
        "Complex images need long descriptions. Video needs synchronized captions and transcripts. Audio needs transcripts.",
        "Flashing content must not flash more than three times per second.",
      ],
    },
    { kind: "heading", text: "Form accessibility" },
    {
      kind: "list",
      items: [
        "Every input has a visible, associated label via `<label for>` or `aria-labelledby`.",
        "Required fields are indicated programmatically, not only with color or an asterisk.",
        "Error messages are associated with their fields via `aria-describedby` and announced when they appear.",
        "Validation never relies solely on color.",
        "Autocomplete attributes are used for common fields: name, email, address, payment.",
      ],
    },
    { kind: "heading", text: "Testing cadence" },
    {
      kind: "table",
      headers: ["Test type", "Tool or method", "Frequency"],
      rows: [
        ["Automated scan", "axe, Lighthouse, WAVE", "Every commit"],
        ["Keyboard testing", "Manual tab-through", "Every new component"],
        ["Screen reader testing", "VoiceOver, NVDA, JAWS", "Every new pattern"],
        ["Color contrast", "Contrast checker", "Every color change"],
        ["Zoom testing", "200% browser zoom", "Every layout change"],
        ["Reduced motion", "OS setting enabled", "Every animation"],
        ["Touch target", "Device testing", "Every interactive element"],
      ],
    },
  ],
  worksheets: [
    {
      key: "commitment",
      title: "Compliance commitment",
      intent: "Produces the stated standard your system will be held to, and its exceptions.",
      mode: "single",
      fields: [
        {
          key: "level",
          label: "Target conformance level",
          type: "select",
          required: true,
          options: ["WCAG 2.1 A", "WCAG 2.1 AA", "WCAG 2.1 AAA", "WCAG 2.2 AA", "WCAG 2.2 AAA"],
        },
        {
          key: "exceptions",
          label: "Documented exceptions",
          type: "longtext",
          help: "Where the level is not met, and the justification. An undocumented exception is a defect.",
          span: 3,
        },
        { key: "owner", label: "Accessibility owner", type: "text", span: 2 },
        {
          key: "tools",
          label: "Testing tools in use",
          type: "multiselect",
          options: ["axe", "Lighthouse", "WAVE", "VoiceOver", "NVDA", "JAWS", "Manual keyboard", "Device testing"],
        },
      ],
    },
    {
      key: "review",
      title: "Accessibility review log",
      intent: "Produces the scorecard used in quarterly accessibility audits.",
      mode: "collection",
      addLabel: "Add finding",
      titleField: "requirement",
      fields: [
        { key: "requirement", label: "Requirement", type: "text", required: true, span: 2 },
        { key: "criterion", label: "WCAG criterion", type: "text", placeholder: "1.4.3 Contrast (Minimum)" },
        {
          key: "result",
          label: "Pass or fail",
          type: "select",
          required: true,
          options: ["Pass", "Fail", "Not applicable", "Not tested"],
        },
        { key: "evidence", label: "Evidence / test method", type: "longtext", span: 3 },
        { key: "affected", label: "Affected components", type: "text", span: 2 },
        { key: "fix", label: "Fix needed", type: "longtext", span: 3 },
        { key: "owner", label: "Owner", type: "text" },
        {
          key: "priority",
          label: "Priority",
          type: "select",
          options: ["Critical", "High", "Medium", "Low"],
        },
        { key: "due", label: "Due date", type: "date" },
      ],
    },
  ],
  checklists: [
    {
      key: "a11y_core",
      title: "Cross-cutting accessibility check",
      items: [
        { key: "contrast", label: "All text and UI meets its contrast minimum in both themes" },
        { key: "not_color", label: "No information is conveyed by color alone" },
        { key: "focus", label: "Focus is visible on every interactive element, on every background" },
        { key: "keyboard", label: "Every interaction is possible with the keyboard alone" },
        { key: "no_trap", label: "No keyboard traps; focus returns to the trigger after modals" },
        { key: "semantics", label: "Native HTML elements used; headings never skip levels" },
        { key: "aria", label: "ARIA used only where native HTML cannot do the job" },
        { key: "targets", label: "Touch targets meet 44×44px" },
        { key: "zoom", label: "Text resizes to 200% and reflows at 320px" },
        { key: "alt", label: "All meaningful images have alt text; decorative ones have empty alt" },
        { key: "motion", label: "prefers-reduced-motion respected across the system" },
        { key: "forms", label: "Every input has a programmatically associated label and error" },
      ],
    },
  ],
};
