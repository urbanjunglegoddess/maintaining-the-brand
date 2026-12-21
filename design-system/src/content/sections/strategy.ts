import type { Section } from "../types";

export const overview: Section = {
  id: "overview",
  number: 1,
  title: "Overview",
  part: "Strategy",
  summary:
    "Define the system at a high level: what it is, who owns it, who it serves, and where its edges are.",
  whyItMatters:
    "The overview is the first thing a new team member, contributor, or client reads. If it cannot name the problems the system solves, the system is too vague to be useful.",
  guidance: [
    {
      kind: "prose",
      text: "This section defines the system at a high level. Include the system name, owner, version, intended audience, supported products, and the problems it solves. Also explain what is inside the system and what is intentionally outside it, because scope prevents confusion and duplication.",
    },
    {
      kind: "callout",
      tone: "rule",
      title: "The 60-second test",
      text: "A reader should be able to answer all six of these in under a minute: What is this system? Who made it? Who is it for? What does it cover? What does it not cover? How current is it?",
    },
    { kind: "heading", text: "What the overview must communicate" },
    {
      kind: "prose",
      text: "The overview should make clear that the design system exists to solve specific business problems: inconsistent user experiences, duplicated effort, slow production, accessibility failures, brand drift, and coordination breakdown across teams.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Scope is the whole job",
      text: "Out-of-scope is not a disclaimer, it is a decision. Teams duplicate work when they cannot tell whether something is the system's responsibility. Name what you are not covering, and why.",
    },
    { kind: "heading", text: "Where this documentation sits" },
    {
      kind: "prose",
      text: "The documentation page is the canonical reference. All other representations of the system — Figma libraries, code repositories, Storybook instances, marketing assets — should point back to this source. When representations disagree, this documentation wins.",
    },
  ],
  worksheets: [
    {
      key: "overview",
      title: "System definition",
      intent:
        "Produces the front-matter block that opens your published system and your PDF workbook.",
      mode: "single",
      fields: [
        {
          key: "system_name",
          label: "System name",
          type: "text",
          required: true,
          placeholder: "e.g. Canopy",
          help: "The official name. Pick something teams will say out loud in meetings.",
          span: 2,
        },
        {
          key: "owner",
          label: "Owner or owning team",
          type: "text",
          required: true,
          help: "The individual or team accountable for maintaining the system.",
        },
        {
          key: "version",
          label: "Current version",
          type: "text",
          placeholder: "1.0.0",
          help: "Semantic version or release identifier.",
        },
        { key: "last_updated", label: "Last reviewed", type: "date" },
        {
          key: "primary_users",
          label: "Primary users",
          type: "multiselect",
          options: [
            "Designers",
            "Developers",
            "Marketers",
            "Content writers",
            "Partners",
            "Clients",
            "Customers",
          ],
          required: true,
        },
        {
          key: "platforms",
          label: "Supported platforms",
          type: "multiselect",
          options: ["Web", "iOS", "Android", "Desktop", "Email", "Print", "Packaging"],
          required: true,
        },
        {
          key: "brands",
          label: "Supported brands or products",
          type: "longtext",
          help: "Which brands, sub-brands, or product lines this system governs.",
          span: 3,
        },
        {
          key: "in_scope",
          label: "In-scope UI",
          type: "longtext",
          required: true,
          help: "What the system currently defines and maintains.",
          span: 3,
        },
        {
          key: "out_of_scope",
          label: "Out-of-scope UI",
          type: "longtext",
          required: true,
          help: "What the system explicitly does not cover, and why. Be specific — this field prevents duplicated work.",
          span: 3,
        },
        {
          key: "problems",
          label: "Problems this system solves",
          type: "longtext",
          required: true,
          help: "Name the actual business problems: inconsistency, duplicated effort, slow production, accessibility failures, brand drift.",
          span: 3,
        },
      ],
    },
  ],
};

export const principles: Section = {
  id: "principles",
  number: 2,
  title: "Design Principles",
  part: "Strategy",
  summary:
    "The rules that shape decisions when no exact pattern exists — ranked, so teams know which one wins.",
  whyItMatters:
    "Principles are the tiebreaker when two reasonable approaches conflict. Unranked principles cannot break a tie, which makes them decoration.",
  guidance: [
    {
      kind: "prose",
      text: "Design principles are the rules that shape decisions when no exact pattern exists. They should be short, memorable, and actionable. Each principle needs a plain-language definition and a short example of what it means in practice.",
    },
    {
      kind: "callout",
      tone: "rule",
      title: "Rank them or lose them",
      text: "Principles are not decoration. They are the tiebreaker when two reasonable approaches conflict. Rank them so teams know which principle wins when principles collide.",
    },
    { kind: "heading", text: "Example principles" },
    {
      kind: "terms",
      items: [
        {
          term: "Clarity beats cleverness",
          definition:
            "Never sacrifice understanding for aesthetics. If a user has to think about what something means, it failed.",
        },
        {
          term: "Consistency beats novelty",
          definition:
            "Reuse existing patterns before inventing new ones. New patterns carry adoption cost.",
        },
        {
          term: "Inclusivity is non-negotiable",
          definition:
            "Every decision must pass accessibility requirements. This is not optional polish.",
        },
        {
          term: "Efficiency through reuse",
          definition:
            "Build once, use everywhere. The system exists to eliminate redundant decisions.",
        },
        {
          term: "Scalability over perfection",
          definition:
            "Favor solutions that work across products and contexts over solutions that are perfect for one screen.",
        },
      ],
    },
    {
      kind: "callout",
      tone: "tip",
      title: "Write yours, do not borrow these",
      text: "The examples above are illustrations. A principle that could belong to any company is not doing work for yours. Test each one by asking: could a reasonable team hold the opposite view? If not, it is a platitude.",
    },
  ],
  worksheets: [
    {
      key: "principles",
      title: "Principles",
      intent:
        "Produces a ranked, tie-breaking list that governs every later decision in this workbook.",
      mode: "collection",
      addLabel: "Add principle",
      titleField: "name",
      minimumRows: 3,
      fields: [
        {
          key: "name",
          label: "Principle name",
          type: "text",
          required: true,
          placeholder: "Clarity beats cleverness",
          help: "Short and memorable. People should be able to quote it.",
          span: 2,
        },
        {
          key: "rank",
          label: "Ranked priority",
          type: "number",
          required: true,
          help: "1 = highest. Used to resolve conflicts.",
        },
        {
          key: "meaning",
          label: "What this principle means",
          type: "longtext",
          required: true,
          help: "One to two sentences of plain language.",
          span: 3,
        },
        {
          key: "in_ui",
          label: "What it looks like in UI",
          type: "longtext",
          help: "A concrete example of the principle applied.",
          span: 3,
        },
        {
          key: "avoids",
          label: "What it avoids",
          type: "longtext",
          help: "What this principle prevents or discourages.",
          span: 3,
        },
        {
          key: "example",
          label: "Example component or pattern",
          type: "text",
          span: 2,
        },
        {
          key: "conflict",
          label: "When it conflicts with another principle",
          type: "longtext",
          help: "How to resolve the tension.",
          span: 3,
        },
      ],
    },
  ],
};

export const foundations: Section = {
  id: "foundations",
  number: 3,
  title: "Foundations",
  part: "Foundations",
  summary:
    "The building blocks everything else depends on. Documented first, changed least.",
  whyItMatters:
    "Foundations are the raw materials components are made from. If foundations change, everything downstream changes.",
  guidance: [
    {
      kind: "prose",
      text: "Foundations are the building blocks that everything else depends on. They should be defined before documenting higher-level components, and be stable enough to scale but flexible enough to support products and themes over time.",
    },
    {
      kind: "callout",
      tone: "definition",
      title: "Foundations are not components",
      text: "They are the raw materials that components are made from. That is why they are documented first and changed least.",
    },
    { kind: "heading", text: "Complete foundations inventory" },
    {
      kind: "terms",
      items: [
        { term: "Color", definition: "Full palette, roles, semantics, theming, contrast rules." },
        { term: "Typography", definition: "Families, scale, weights, hierarchy, responsive behavior." },
        { term: "Spacing", definition: "Scale, rhythm, density, responsive shifts." },
        { term: "Grid and layout", definition: "Columns, gutters, containers, breakpoints, alignment." },
        { term: "Iconography", definition: "Style, grid, weight, metaphor logic, labeling." },
        { term: "Illustration", definition: "Tone, complexity, placement, art direction." },
        { term: "Motion", definition: "Purpose, timing, easing, accessibility, banned motion." },
        { term: "Elevation and shadow", definition: "Depth levels, shadow scale, usage rules." },
        { term: "Borders and radius", definition: "Widths, styles, corner rounding scale, usage logic." },
        {
          term: "Breakpoints and responsiveness",
          definition: "Named sizes, what changes at each, and container queries.",
        },
      ],
    },
    { kind: "heading", text: "What each foundation must include" },
    {
      kind: "list",
      ordered: true,
      items: [
        "A clear definition of what it is.",
        "Why it matters to the system.",
        "The specific values or scales defined.",
        "Rules for when and how to use each value.",
        "What is not allowed.",
        "How it behaves responsively.",
        "Accessibility implications.",
      ],
    },
  ],
  worksheets: [
    {
      key: "foundation_status",
      title: "Foundation coverage",
      intent:
        "Produces an honest map of which foundations are defined, which are assumed, and which are missing.",
      mode: "collection",
      addLabel: "Add foundation",
      titleField: "foundation",
      minimumRows: 10,
      seed: [
        { foundation: "Color" },
        { foundation: "Typography" },
        { foundation: "Spacing" },
        { foundation: "Grid and layout" },
        { foundation: "Iconography" },
        { foundation: "Illustration" },
        { foundation: "Motion" },
        { foundation: "Elevation and shadow" },
        { foundation: "Borders and radius" },
        { foundation: "Breakpoints and responsiveness" },
      ],
      fields: [
        { key: "foundation", label: "Foundation", type: "text", required: true, span: 2 },
        {
          key: "status",
          label: "Status",
          type: "select",
          options: ["Not started", "Drafted", "Defined", "Documented", "Audited"],
          required: true,
        },
        { key: "owner", label: "Owner", type: "text" },
        {
          key: "values",
          label: "Values or scale defined",
          type: "longtext",
          help: "The actual values. A foundation without values is an intention.",
          span: 3,
        },
        {
          key: "not_allowed",
          label: "What is not allowed",
          type: "longtext",
          span: 3,
        },
        {
          key: "responsive",
          label: "Responsive behavior",
          type: "longtext",
          span: 3,
        },
        {
          key: "a11y",
          label: "Accessibility implications",
          type: "longtext",
          span: 3,
        },
      ],
    },
  ],
};
