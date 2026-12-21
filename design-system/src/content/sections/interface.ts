import type { Section } from "../types";

export const components: Section = {
  id: "components",
  number: 10,
  title: "Components",
  part: "Interface",
  summary:
    "The reusable interface pieces — anatomy, variants, all eight states, accessibility, and anti-patterns.",
  whyItMatters:
    "A poorly documented component library creates more inconsistency than no library at all, because people guess differently.",
  editor: "components",
  guidance: [
    {
      kind: "prose",
      text: "Components are the reusable interface pieces that teams assemble into product experiences. For each component, document anatomy, states, variants, sizes, behavior, accessibility, usage examples, and anti-patterns.",
    },
    {
      kind: "callout",
      tone: "definition",
      title: "Components are not the design system",
      text: "They are one layer of it. But they are the layer most teams touch daily, which is why they need the most rigorous documentation.",
    },
    { kind: "heading", text: "What every component page must include" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Purpose — one sentence on what it does and what user need it serves.",
        "When to use — the specific contexts where this is the correct choice.",
        "When not to use — situations where a different component is better.",
        "Anatomy — a labeled diagram of every sub-part: container, label, icon slot, helper text, action area, state indicator.",
        "Variants — primary, secondary, tertiary, destructive, ghost, outlined, compact, inline, icon-only.",
        "Sizes — small, medium, large, or custom scale tokens.",
        "States — every interactive state the component can be in.",
        "Content rules — allowed text, character limits, capitalization, formatting.",
        "Behavior — response to click, hover, focus, long-press, drag.",
        "Accessibility notes — keyboard interaction, ARIA, focus management, screen reader announcements.",
        "Responsive behavior — across breakpoints and touch versus pointer.",
        "Empty or error states — when data is missing, invalid, or loading.",
        "Implementation notes — token dependencies, required props, optional props, event hooks.",
        "Changelog — history of changes with dates and reasons.",
      ],
    },
    { kind: "heading", text: "The eight required states" },
    {
      kind: "table",
      headers: ["State", "Description", "Visual treatment"],
      rows: [
        ["Default", "Resting, no interaction", "Base styling, standard colors"],
        ["Hover", "Pointer is over the element", "Subtle background shift, cursor change"],
        ["Focus", "Keyboard focus is on the element", "Visible focus ring, 2–3px, high contrast"],
        ["Active", "Being pressed or clicked", "Slightly depressed appearance or color change"],
        ["Selected", "In a chosen selection", "Persistent highlight, check mark, or fill"],
        ["Disabled", "Cannot be interacted with", "Reduced opacity 0.4–0.5, no pointer events"],
        ["Loading", "Processing an action", "Spinner, skeleton, or progress indicator"],
        ["Error", "Invalid input or failed action", "Error color border, icon, and message"],
      ],
    },
    {
      kind: "prose",
      text: "Document these additional states when applicable: success, empty, overflow, read-only, dragging, and connecting.",
    },
    { kind: "heading", text: "Core component library" },
    {
      kind: "terms",
      items: [
        {
          term: "Actions",
          definition:
            "Button (primary, secondary, tertiary, destructive, icon-only, loading), link, icon button, floating action button.",
        },
        {
          term: "Inputs",
          definition:
            "Text input, textarea, select, checkbox, radio, toggle, slider, date picker, time picker, file upload, search, color picker, rich text editor.",
        },
        {
          term: "Display",
          definition:
            "Badge, avatar, tooltip, popover, card, table, list, accordion, tabs, breadcrumbs, pagination, progress bar, skeleton, empty state, stat display.",
        },
        {
          term: "Feedback",
          definition:
            "Alert, toast, dialog, confirmation dialog, inline message, progress indicator, loading spinner.",
        },
        {
          term: "Navigation",
          definition:
            "Top nav, side nav, bottom nav, menu, command palette, stepper.",
        },
        { term: "Layout", definition: "Divider, spacer, container, grid, stack." },
      ],
    },
    { kind: "heading", text: "Anti-patterns to document per component" },
    {
      kind: "compare",
      dont: [
        "Using a button when a link is appropriate, or the reverse",
        "Cramming too many actions into a single component",
        "Interactive elements nested inside other interactive elements",
        "Disabled elements that look like the default state",
        "Removing focus indicators; using color alone to convey state",
      ],
      do: [
        "`<a>` navigates, `<button>` acts",
        "One primary action per component; move the rest to a menu",
        "One interactive element per interactive region",
        "Disabled states at 0.4–0.5 opacity with pointer-events off",
        "Focus rings everywhere; state carried by shape plus color",
      ],
    },
  ],
  worksheets: [
    {
      key: "inventory",
      title: "Component inventory",
      intent:
        "Produces the master list every consuming team checks before building something new.",
      mode: "collection",
      addLabel: "Add component",
      titleField: "name",
      minimumRows: 8,
      seed: [
        { name: "Button", category: "Actions" },
        { name: "Text input", category: "Inputs" },
        { name: "Select", category: "Inputs" },
        { name: "Checkbox", category: "Inputs" },
        { name: "Card", category: "Display" },
        { name: "Table", category: "Display" },
        { name: "Dialog", category: "Feedback" },
        { name: "Toast", category: "Feedback" },
        { name: "Tabs", category: "Navigation" },
        { name: "Empty state", category: "Display" },
      ],
      fields: [
        { key: "name", label: "Component name", type: "text", required: true, span: 2 },
        {
          key: "category",
          label: "Category",
          type: "select",
          required: true,
          options: ["Actions", "Inputs", "Display", "Feedback", "Navigation", "Layout"],
        },
        {
          key: "status",
          label: "Status",
          type: "select",
          required: true,
          options: ["Planned", "Beta", "Stable", "Deprecated"],
        },
        { key: "owner", label: "Owner", type: "text" },
        { key: "dependencies", label: "Dependencies", type: "text", span: 2 },
        { key: "variants", label: "Variants", type: "text", span: 2 },
        {
          key: "states",
          label: "States documented",
          type: "multiselect",
          options: [
            "Default",
            "Hover",
            "Focus",
            "Active",
            "Selected",
            "Disabled",
            "Loading",
            "Error",
          ],
          help: "All eight are required for interactive components.",
        },
        { key: "gaps", label: "Known gaps", type: "longtext", span: 3 },
        {
          key: "a11y_status",
          label: "Accessibility audit status",
          type: "select",
          options: ["Not started", "In progress", "Passed", "Failed — fixes needed"],
        },
        { key: "last_reviewed", label: "Last reviewed", type: "date" },
        { key: "next_review", label: "Next review", type: "date" },
      ],
    },
    {
      key: "component_detail",
      title: "Component documentation",
      intent:
        "Produces the full per-component page. Complete one for every component marked Stable.",
      mode: "collection",
      addLabel: "Document a component",
      titleField: "name",
      fields: [
        { key: "name", label: "Component name", type: "text", required: true, span: 2 },
        { key: "purpose", label: "Purpose (one sentence)", type: "longtext", required: true, span: 3 },
        { key: "when_use", label: "When to use", type: "longtext", required: true, span: 3 },
        { key: "when_not", label: "When NOT to use", type: "longtext", required: true, span: 3 },
        { key: "anatomy", label: "Anatomy parts", type: "longtext", span: 3 },
        { key: "variants", label: "Variants", type: "longtext", span: 3 },
        { key: "sizes", label: "Sizes available", type: "text", span: 2 },
        { key: "content_rules", label: "Content rules", type: "longtext", span: 3 },
        { key: "keyboard", label: "Keyboard interaction", type: "longtext", required: true, span: 3 },
        { key: "aria", label: "ARIA requirements", type: "longtext", required: true, span: 3 },
        { key: "responsive", label: "Responsive behavior", type: "longtext", span: 3 },
        { key: "tokens", label: "Token dependencies", type: "longtext", span: 3 },
        { key: "anti_patterns", label: "Anti-patterns", type: "longtext", span: 3 },
        { key: "related", label: "Related components", type: "text", span: 2 },
      ],
    },
  ],
};

export const patterns: Section = {
  id: "patterns",
  number: 11,
  title: "Patterns and Flows",
  part: "Interface",
  summary:
    "How components compose to solve recurring problems — with every edge case named.",
  whyItMatters:
    "A component is a brick. A pattern is a wall. Without pattern documentation, every team builds the same wall differently and the product feels inconsistent even when every component is correct.",
  guidance: [
    {
      kind: "prose",
      text: "Patterns describe how components work together to solve common problems: navigation, filtering, forms, search, onboarding, and feedback. Each pattern should include the user problem, recommended solution, examples, and common mistakes.",
    },
    {
      kind: "callout",
      tone: "definition",
      title: "Patterns are compositions",
      text: "A pattern is a repeatable solution to a common user problem that involves multiple components working together. They answer: how do we solve this kind of problem consistently?",
    },
    { kind: "heading", text: "Pattern categories" },
    {
      kind: "terms",
      items: [
        {
          term: "Navigation",
          definition:
            "Global nav, local nav (tabs, breadcrumbs, steppers), mobile nav, deep linking and back behavior, contextual navigation.",
        },
        {
          term: "Data entry",
          definition:
            "Single-page forms, multi-step wizards, inline editing, bulk actions, import/upload flows, settings.",
        },
        {
          term: "Search and filtering",
          definition:
            "Global search, faceted filtering, sort controls, saved searches, typeahead, no-results handling.",
        },
        {
          term: "Feedback",
          definition:
            "Form validation, success confirmation, error recovery, progress communication, system status, undo/redo.",
        },
        {
          term: "Onboarding",
          definition:
            "First-run experience, progressive disclosure, tooltips and hints, feature announcements, empty state education.",
        },
        {
          term: "Data display",
          definition:
            "Dashboard composition, list vs. grid, detail panels, comparison layouts, timelines, infinite scroll vs. pagination.",
        },
        {
          term: "Account and permissions",
          definition:
            "Sign up and sign in, password recovery, role-based UI, permission-gated features, account settings.",
        },
      ],
    },
    { kind: "heading", text: "Edge cases every pattern must address" },
    {
      kind: "table",
      headers: ["Edge case", "The question it forces"],
      rows: [
        ["Empty state", "No data exists yet. What does the user see? How do they start?"],
        ["Single item", "Only one result or option. Does the layout still work?"],
        ["Maximum items", "Hundreds or thousands of items. How does the pattern scale?"],
        ["Error state", "Something broke. How does the user recover?"],
        ["Permission denied", "The user cannot access this. What do they see?"],
        ["Offline", "No network connection. What is available?"],
        ["Interrupted flow", "User leaves mid-task. What happens when they return?"],
        ["Slow connection", "Data takes 5+ seconds. What is the experience?"],
      ],
    },
  ],
  worksheets: [
    {
      key: "patterns",
      title: "Pattern map",
      intent:
        "Produces the composition guide that keeps two teams from solving the same problem twice.",
      mode: "collection",
      addLabel: "Add pattern",
      titleField: "name",
      minimumRows: 4,
      fields: [
        { key: "name", label: "Pattern name", type: "text", required: true, span: 2 },
        {
          key: "category",
          label: "Category",
          type: "select",
          options: [
            "Navigation",
            "Data entry",
            "Search and filtering",
            "Feedback",
            "Onboarding",
            "Data display",
            "Account and permissions",
          ],
        },
        { key: "problem", label: "Problem solved", type: "longtext", required: true, span: 3 },
        { key: "when_use", label: "When to use", type: "longtext", span: 3 },
        { key: "when_not", label: "When NOT to use", type: "longtext", span: 3 },
        { key: "approach", label: "Recommended approach", type: "longtext", required: true, span: 3 },
        { key: "components", label: "Components used", type: "text", span: 3 },
        { key: "screens", label: "Applicable screens", type: "text", span: 3 },
        { key: "empty", label: "Empty state behavior", type: "longtext", required: true, span: 3 },
        { key: "error", label: "Error state behavior", type: "longtext", required: true, span: 3 },
        { key: "loading", label: "Loading state behavior", type: "longtext", required: true, span: 3 },
        { key: "a11y", label: "Accessibility considerations", type: "longtext", span: 3 },
        { key: "anti_patterns", label: "Anti-patterns", type: "longtext", span: 3 },
      ],
    },
  ],
};

export const contentVoice: Section = {
  id: "content",
  number: 12,
  title: "Content and Voice",
  part: "Interface",
  summary:
    "Voice, tone, microcopy rules, terminology, and the punctuation decisions that stop the product sounding like fifty authors.",
  whyItMatters:
    "Words are interface. If designers and engineers choose words without guidance, the product sounds like it was written by fifty different people, because it was.",
  guidance: [
    {
      kind: "prose",
      text: "Content standards should define writing style, label rules, error messages, helper text, microcopy, and tone of voice. Wording affects usability just as much as spacing or color.",
    },
    {
      kind: "callout",
      tone: "definition",
      title: "Voice versus tone",
      text: "Voice is the consistent personality of the product. It does not change. Tone is how the voice adapts to context — the same voice shifts depending on whether the user is succeeding, stuck, or making a mistake.",
    },
    { kind: "heading", text: "Button labels" },
    {
      kind: "compare",
      dont: ["“OK”", "“Yes” / “No”", "“Submit”", "“Remove” for a destructive delete"],
      do: ["“Save changes”", "“Delete project” / “Keep project”", "“Send invoice”", "“Delete account”"],
    },
    { kind: "heading", text: "Form labels and helper text" },
    {
      kind: "list",
      items: [
        "Labels above fields, not inside as placeholder text.",
        "Sentence case, not title case.",
        "Concise but unambiguous.",
        "Mark the minority: if most fields are required, mark the optional ones instead.",
        "Helper text appears below the field, explains format or constraints, and never repeats the label.",
      ],
    },
    { kind: "heading", text: "Error messages" },
    {
      kind: "callout",
      tone: "rule",
      title: "The error formula",
      text: "Say what went wrong. Say how to fix it. Do not blame the user. Be specific — “Password must be at least 8 characters,” not “Invalid password.” Appear inline next to the problem field.",
    },
    { kind: "heading", text: "Empty states and system messages" },
    {
      kind: "list",
      items: [
        "Empty states explain what will eventually appear here and give the user an action to populate it. Encouraging, not hollow: “No projects yet. Create your first project to get started.”",
        "Confirmations are brief and specific: “Changes saved,” not “Your changes have been saved successfully.”",
        "Warnings explain the risk and the action needed.",
        "Errors explain the problem, suggest a fix, and offer help.",
      ],
    },
    { kind: "heading", text: "Capitalization and punctuation" },
    {
      kind: "list",
      items: [
        "Sentence case for all UI text — headings, labels, buttons, menu items — unless brand dictates otherwise.",
        "No periods on single-sentence labels, tooltips, or placeholder text.",
        "Periods on multi-sentence helper text and body content.",
        "No exclamation marks in error messages.",
        "Oxford comma: decide yes or no, and enforce it everywhere.",
      ],
    },
    { kind: "heading", text: "Terminology and localization" },
    {
      kind: "list",
      items: [
        "Build a glossary of product-specific terms. One term per concept, everywhere — do not alternate between “workspace” and “project” for the same thing.",
        "Write for translation: avoid idioms, cultural references, and humor that does not travel.",
        "Allow for text expansion — translated text can run 30–50% longer than English.",
        "Use full words instead of abbreviations where possible, and never embed text in images.",
        "Use ICU message format for plurals and variables.",
      ],
    },
  ],
  worksheets: [
    {
      key: "voice",
      title: "Voice definition",
      intent: "Produces the voice chart writers check their drafts against.",
      mode: "single",
      fields: [
        {
          key: "attributes",
          label: "Voice attributes",
          type: "text",
          required: true,
          help: "3–5 adjectives describing how the product sounds.",
          span: 3,
        },
        {
          key: "sounds_like",
          label: "What we sound like",
          type: "longtext",
          required: true,
          help: "Example sentences that demonstrate the voice.",
          span: 3,
        },
        {
          key: "not_like",
          label: "What we do NOT sound like",
          type: "longtext",
          required: true,
          span: 3,
        },
        { key: "tone_success", label: "Tone in success states", type: "longtext", span: 3 },
        { key: "tone_error", label: "Tone in error states", type: "longtext", span: 3 },
        { key: "tone_onboarding", label: "Tone in onboarding", type: "longtext", span: 3 },
        {
          key: "banned",
          label: "Banned words or phrases",
          type: "longtext",
          span: 3,
        },
        {
          key: "oxford",
          label: "Oxford comma",
          type: "select",
          options: ["Yes", "No"],
          required: true,
        },
        {
          key: "case",
          label: "UI capitalization",
          type: "select",
          options: ["Sentence case", "Title case"],
          required: true,
        },
        { key: "error_formula", label: "Error message formula", type: "longtext", span: 3 },
        { key: "empty_formula", label: "Empty state formula", type: "longtext", span: 3 },
      ],
    },
    {
      key: "glossary",
      title: "Terminology glossary",
      intent: "Produces the one-term-per-concept list that keeps product language stable.",
      mode: "collection",
      addLabel: "Add term",
      titleField: "term",
      fields: [
        { key: "term", label: "Term", type: "text", required: true, span: 2 },
        { key: "definition", label: "Definition", type: "longtext", required: true, span: 3 },
        {
          key: "instead_of",
          label: "Use instead of",
          type: "text",
          help: "The synonyms this term replaces.",
          span: 2,
        },
        { key: "capitalization", label: "Capitalization", type: "text" },
      ],
    },
  ],
};
