import type { Section } from "../types";

export const governance: Section = {
  id: "governance",
  number: 14,
  title: "Governance and Contribution",
  part: "Operations",
  summary:
    "Ownership, contribution criteria, review paths, versioning, deprecation, and how disagreements end.",
  whyItMatters:
    "A design system without governance is a suggestion box. Anyone can ignore it, override it, or contribute conflicting elements. Governance converts the system from a resource into an authority.",
  guidance: [
    {
      kind: "prose",
      text: "Governance is the decision system that controls how the design system changes. It should explain ownership, contribution rules, review criteria, approval paths, deprecation rules, and conflict resolution.",
    },
    { kind: "heading", text: "Ownership structure" },
    {
      kind: "terms",
      items: [
        { term: "System owner", definition: "The individual or role with final decision-making authority." },
        { term: "Core team", definition: "Responsible for day-to-day maintenance, reviews, and releases." },
        { term: "Contributors", definition: "Anyone who can propose additions or changes." },
        { term: "Consumers", definition: "Teams who use the system but do not maintain it." },
        {
          term: "Stakeholders",
          definition: "Leadership or cross-functional representatives who influence direction.",
        },
      ],
    },
    { kind: "heading", text: "What qualifies for inclusion" },
    {
      kind: "compare",
      doTitle: "Qualifies",
      dont: [
        "One-off solutions for a single screen or product",
        "Aesthetic preferences without functional justification",
        "Duplicates of existing elements with minor visual differences",
        "Elements that cannot meet accessibility requirements",
        "Elements without clear documentation",
      ],
      do: [
        "Used in 3+ places across 2+ products",
        "Solves a documented user need or design problem",
        "Does not duplicate existing system elements",
        "Has been reviewed for accessibility",
        "Follows existing naming conventions and ships with full documentation",
      ],
    },
    { kind: "heading", text: "Contribution process" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Proposal — contributor submits a problem statement, proposed solution, and usage evidence.",
        "Triage — core team reviews within the defined SLA, e.g. 5 business days.",
        "Design review — evaluated against system principles, accessibility, and consistency.",
        "Implementation — approved proposals are built to system standards.",
        "Documentation — new elements are documented before release.",
        "Release — the element ships in the next scheduled release.",
      ],
    },
    { kind: "heading", text: "Review criteria" },
    {
      kind: "terms",
      items: [
        {
          term: "Design review",
          definition:
            "Consistency with principles, accessibility compliance, documentation completeness, naming adherence, responsive behavior defined.",
        },
        {
          term: "Code review",
          definition:
            "Token usage, accessibility implementation, responsive testing, browser support, performance.",
        },
      ],
    },
    { kind: "heading", text: "Versioning" },
    {
      kind: "table",
      headers: ["Version", "Meaning"],
      rows: [
        ["Major (X.0.0)", "Breaking changes that require consumer migration"],
        ["Minor (0.X.0)", "New features, new components, non-breaking additions"],
        ["Patch (0.0.X)", "Bug fixes, documentation updates, minor adjustments"],
      ],
    },
    { kind: "heading", text: "Deprecation" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Announcement — communicated with at least one full release cycle of warning.",
        "Migration guide — a documented path from the deprecated element to its replacement.",
        "Sunset date — a specific date after which the element is removed.",
        "Support period — deprecated elements get bug fixes but no new features.",
        "Removal — after the sunset date the element is removed and its documentation archived.",
      ],
    },
    {
      kind: "callout",
      tone: "rule",
      title: "Escalation path",
      text: "Core team attempts consensus → system owner makes the final call → stakeholder review for decisions affecting multiple products. Design principles are the tiebreaker when opinions conflict.",
    },
  ],
  worksheets: [
    {
      key: "roles",
      title: "Ownership structure",
      intent: "Produces the named accountability chart. Roles, not job titles.",
      mode: "single",
      fields: [
        { key: "system_owner", label: "System owner", type: "text", required: true, span: 2 },
        { key: "core_team", label: "Core team", type: "longtext", required: true, span: 3 },
        { key: "contributors", label: "Who may contribute", type: "longtext", span: 3 },
        { key: "consumers", label: "Consuming teams", type: "longtext", span: 3 },
        { key: "stakeholders", label: "Stakeholders", type: "longtext", span: 3 },
        { key: "triage_sla", label: "Triage SLA", type: "text", placeholder: "5 business days" },
        { key: "review_sla", label: "Full review SLA", type: "text", placeholder: "10 business days" },
        {
          key: "versioning",
          label: "Versioning method",
          type: "select",
          options: ["Semantic versioning", "CalVer", "Sequential releases", "Other"],
          required: true,
        },
        { key: "escalation", label: "Escalation path", type: "longtext", span: 3 },
      ],
    },
    {
      key: "decisions",
      title: "Governance decision log",
      intent: "Produces the record of who decided what and why — the audit trail governance depends on.",
      mode: "collection",
      addLabel: "Log a decision",
      titleField: "area",
      fields: [
        { key: "area", label: "Decision area", type: "text", required: true, span: 2 },
        { key: "date", label: "Date", type: "date" },
        { key: "rule", label: "Rule or decision", type: "longtext", required: true, span: 3 },
        { key: "rationale", label: "Rationale", type: "longtext", span: 3 },
        { key: "owner", label: "Owner", type: "text" },
        { key: "approver", label: "Approver", type: "text" },
        { key: "notes", label: "Notes", type: "longtext", span: 3 },
      ],
    },
  ],
};

export const release: Section = {
  id: "release",
  number: 15,
  title: "Release Management",
  part: "Operations",
  summary:
    "Cadence, what counts as breaking, changelog format, and how consumers hear about changes.",
  whyItMatters:
    "Teams cannot plan safely unless they know what will break and when it will ship.",
  guidance: [
    {
      kind: "prose",
      text: "Release management explains how updates ship and how users learn about them. Include your versioning method, changelog format, release cadence, and migration support.",
    },
    { kind: "heading", text: "Cadence options" },
    {
      kind: "terms",
      items: [
        {
          term: "Continuous",
          definition:
            "Changes ship as soon as they are reviewed and approved. Fastest, but requires strong automation.",
        },
        {
          term: "Scheduled",
          definition:
            "Changes batch into regular releases — weekly, bi-weekly, monthly. More predictable. Most teams benefit from this.",
        },
        {
          term: "On-demand",
          definition:
            "Changes ship when enough work accumulates. Less predictable, higher risk of large releases.",
        },
      ],
    },
    { kind: "heading", text: "What counts as a breaking change" },
    {
      kind: "compare",
      doTitle: "Not breaking",
      dont: [
        "Removing a component, token, or variant",
        "Changing a token name, or a value in a way that alters appearance",
        "Changing component API: required props, event signatures, structural HTML",
        "Changing default behavior",
        "Changing spacing or sizing in a way that breaks existing compositions",
      ],
      do: [
        "Adding new components or tokens",
        "Adding new variants to existing components",
        "Bug fixes that correct incorrect behavior",
        "Documentation updates",
        "Performance improvements with no visual change",
      ],
    },
    { kind: "heading", text: "Changelog format" },
    {
      kind: "prose",
      text: "Every release must carry a version number and date, then sections for Added, Changed, Deprecated, Removed, Fixed, and Security where applicable.",
    },
    { kind: "heading", text: "Communication channels" },
    {
      kind: "list",
      items: [
        "Changelog in the documentation site.",
        "Release notes via email or internal messaging.",
        "Migration guides for breaking changes.",
        "Office hours or Q&A for major releases.",
        "Automated notifications when new versions are available.",
      ],
    },
    {
      kind: "callout",
      tone: "practice",
      title: "Migration support is part of the release",
      text: "Provide step-by-step instructions, offer codemods where possible, allow a grace period where both versions are available, and track migration progress across consuming teams.",
    },
  ],
  worksheets: [
    {
      key: "policy",
      title: "Release policy",
      intent: "Produces the release contract consuming teams plan against.",
      mode: "single",
      fields: [
        {
          key: "cadence",
          label: "Cadence",
          type: "select",
          required: true,
          options: ["Continuous", "Weekly", "Bi-weekly", "Monthly", "Quarterly", "On-demand"],
        },
        { key: "breaking_def", label: "What counts as breaking here", type: "longtext", span: 3 },
        { key: "grace", label: "Grace period for breaking changes", type: "text", span: 2 },
        {
          key: "channels",
          label: "Communication channels",
          type: "multiselect",
          options: [
            "Changelog page",
            "Email",
            "Slack / Teams",
            "Migration guides",
            "Office hours",
            "Automated notifications",
          ],
        },
      ],
    },
    {
      key: "releases",
      title: "Release log",
      intent: "Produces the changelog published with each version.",
      mode: "collection",
      addLabel: "Add release",
      titleField: "version",
      fields: [
        { key: "version", label: "Version number", type: "text", required: true },
        { key: "date", label: "Release date", type: "date", required: true },
        {
          key: "type",
          label: "Release type",
          type: "select",
          required: true,
          options: ["Major", "Minor", "Patch"],
        },
        { key: "added", label: "Added", type: "longtext", span: 3 },
        { key: "changed", label: "Changed", type: "longtext", span: 3 },
        { key: "deprecated", label: "Deprecated", type: "longtext", span: 3 },
        { key: "removed", label: "Removed", type: "longtext", span: 3 },
        { key: "fixed", label: "Fixed", type: "longtext", span: 3 },
        { key: "breaking", label: "Breaking changes", type: "longtext", span: 3 },
        { key: "migration", label: "Migration required", type: "longtext", span: 3 },
        { key: "comms", label: "Communication sent", type: "text", span: 2 },
      ],
    },
  ],
};

export const docStandards: Section = {
  id: "documentation",
  number: 16,
  title: "Documentation Standards",
  part: "Operations",
  summary:
    "The design system for the design system's documentation — page templates, naming, writing style, and examples.",
  whyItMatters:
    "Without documentation standards, pages drift in quality, format, and completeness over time.",
  guidance: [
    {
      kind: "prose",
      text: "This section defines how every page in the system should be written: naming conventions, page layout, labeling, image use, example formats, and metadata, so the whole library feels consistent.",
    },
    { kind: "heading", text: "Every documentation page must include" },
    {
      kind: "list",
      items: [
        "Clear title matching the component, token, or pattern name exactly.",
        "Short summary — one sentence on what this page documents.",
        "Status badge: Stable, Beta, Deprecated, or Experimental.",
        "Usage rules: when to use, when not to use.",
        "Examples showing correct usage.",
        "Do and don't examples side by side.",
        "Accessibility notes specific to this element.",
        "Related links to connected components, patterns, or tokens.",
        "Version history: when the page was last updated and what changed.",
        "Owner: who maintains this page.",
      ],
    },
    { kind: "heading", text: "Naming conventions" },
    {
      kind: "table",
      headers: ["Thing", "Convention", "Example"],
      rows: [
        ["Component name in code", "PascalCase", "TextInput"],
        ["Component name in docs", "Sentence case", "Text input"],
        ["Token name", "kebab-case with category prefix", "color-background-surface"],
        ["File name", "Matches the element name exactly", "text-input.tsx"],
        ["Page URL", "Lowercase, hyphen-separated", "/components/text-input"],
      ],
    },
    { kind: "heading", text: "Writing style" },
    {
      kind: "compare",
      dont: [
        "“The button will show a loading state”",
        "“This component should be used when…”",
        "“It is generally recommended that you consider…”",
        "Undefined jargon on first use",
      ],
      do: [
        "“The button shows a loading state” — present tense",
        "“Use this component when…” — active voice, second person",
        "“Use this when…” — direct, no filler",
        "Define jargon the first time it appears",
      ],
    },
    { kind: "heading", text: "Image and example standards" },
    {
      kind: "list",
      items: [
        "Use realistic data, never lorem ipsum or “example” placeholder text.",
        "Images high-resolution and properly cropped.",
        "Interactive examples (live code, Storybook embeds) are preferred over static images.",
        "Show both correct and incorrect usage.",
        "Annotate images when anatomy or spacing is being explained.",
      ],
    },
    { kind: "heading", text: "The repeating page pattern" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Definition.",
        "Why it matters.",
        "Rules.",
        "Examples.",
        "Anti-patterns.",
        "Worksheet or checklist.",
        "Related references.",
        "Last updated date and owner.",
      ],
    },
  ],
  worksheets: [
    {
      key: "standards",
      title: "Documentation standards",
      intent: "Produces the page contract every contributor writes against.",
      mode: "single",
      fields: [
        { key: "title_format", label: "Page title format", type: "text", span: 2 },
        { key: "summary_format", label: "Summary format", type: "text", span: 2 },
        { key: "required_sections", label: "Required sections", type: "longtext", span: 3 },
        { key: "example_format", label: "Example format", type: "longtext", span: 3 },
        { key: "image_standards", label: "Image standards", type: "longtext", span: 3 },
        { key: "naming", label: "Naming convention", type: "longtext", span: 3 },
        {
          key: "review_frequency",
          label: "Review frequency",
          type: "select",
          options: ["Monthly", "Quarterly", "Twice yearly", "Annually"],
        },
        { key: "owner", label: "Owner", type: "text" },
      ],
    },
  ],
  checklists: [
    {
      key: "page_check",
      title: "Page template check",
      items: [
        { key: "title", label: "Clear title matching the element name" },
        { key: "summary", label: "One-sentence summary" },
        { key: "status", label: "Status badge present" },
        { key: "usage", label: "When to use and when not to use" },
        { key: "examples", label: "Examples with realistic data" },
        { key: "compare", label: "Do and don't examples side by side" },
        { key: "a11y", label: "Accessibility notes" },
        { key: "related", label: "Related links" },
        { key: "history", label: "Version history" },
        { key: "owner", label: "Named owner" },
      ],
    },
  ],
};

export const audit: Section = {
  id: "audit",
  number: 17,
  title: "Audit and Maintenance",
  part: "Operations",
  summary:
    "Scheduled design, code, content, and documentation audits, plus the maintenance log and adoption metrics.",
  whyItMatters:
    "Systems that are not maintained become lies. The documentation says one thing, the product does another, and teams stop trusting the system.",
  guidance: [
    {
      kind: "prose",
      text: "A design system workbook should include a process for keeping documentation current: scheduled audits, usage reviews, issue tracking, and periodic alignment with product and engineering teams.",
    },
    {
      kind: "callout",
      tone: "warning",
      title: "Maintenance is not housekeeping",
      text: "It is what keeps the system authoritative. An unmaintained system is worse than no system, because teams have been told to trust it.",
    },
    { kind: "heading", text: "Audit types" },
    {
      kind: "terms",
      items: [
        {
          term: "Design audit",
          definition:
            "Compare live screens against documented components. Identify product elements missing from the system, and system elements used nowhere. Flag visual inconsistencies and accessibility failures.",
        },
        {
          term: "Code audit",
          definition:
            "Check token adoption versus hardcoded values, component usage versus custom rebuilds, deprecated elements still in use, bundle size, and whether accessibility implementation matches documentation.",
        },
        {
          term: "Content audit",
          definition:
            "Check UI copy against voice and tone guidelines, find terminology inconsistencies, review error messages for clarity, and confirm readability requirements.",
        },
        {
          term: "Documentation audit",
          definition:
            "Review every page for accuracy, find out-of-date pages, confirm full state documentation, verify examples match implementation, and check that links still work.",
        },
      ],
    },
    { kind: "heading", text: "Audit schedule" },
    {
      kind: "table",
      headers: ["Audit type", "Frequency", "Owner", "Duration"],
      rows: [
        ["Design audit (spot check)", "Monthly", "Design lead", "2–4 hours"],
        ["Design audit (comprehensive)", "Quarterly", "Core team", "1–2 weeks"],
        ["Code audit", "Quarterly", "Engineering lead", "1 week"],
        ["Content audit", "Quarterly", "Content designer", "3–5 days"],
        ["Documentation audit", "Monthly", "Core team", "2–4 hours"],
        ["Accessibility audit", "Quarterly", "Accessibility lead", "1–2 weeks"],
        ["Full system review", "Annually", "All stakeholders", "2–4 weeks"],
      ],
    },
    { kind: "heading", text: "Maintenance process" },
    {
      kind: "list",
      ordered: true,
      items: [
        "Issue identification — flag problems found during audits, feedback, or regular use.",
        "Prioritization — rank by impact (teams affected) and severity (breaking vs. cosmetic).",
        "Assignment — route to the appropriate owner.",
        "Resolution — fix following the contribution process.",
        "Verification — confirm the fix is correct and documented.",
        "Communication — notify affected teams.",
      ],
    },
    { kind: "heading", text: "Usage metrics" },
    {
      kind: "terms",
      items: [
        { term: "Adoption rate", definition: "Percentage of product UI built with system components." },
        {
          term: "Token compliance",
          definition: "Percentage of styles using system tokens versus hardcoded values.",
        },
        { term: "Contribution rate", definition: "Proposals submitted per quarter." },
        { term: "Time to review", definition: "Average days from proposal to decision." },
        { term: "Defect rate", definition: "Accessibility or consistency issues found per audit." },
        { term: "Consumer satisfaction", definition: "Survey score from teams using the system." },
      ],
    },
  ],
  worksheets: [
    {
      key: "calendar",
      title: "Maintenance calendar",
      intent: "Produces the year's audit schedule with named owners.",
      mode: "collection",
      addLabel: "Add audit",
      titleField: "audit_type",
      minimumRows: 4,
      seed: [
        { audit_type: "Design audit (spot check)", frequency: "Monthly" },
        { audit_type: "Design audit (comprehensive)", frequency: "Quarterly" },
        { audit_type: "Code audit", frequency: "Quarterly" },
        { audit_type: "Content audit", frequency: "Quarterly" },
        { audit_type: "Documentation audit", frequency: "Monthly" },
        { audit_type: "Accessibility audit", frequency: "Quarterly" },
        { audit_type: "Full system review", frequency: "Annually" },
      ],
      fields: [
        { key: "audit_type", label: "Audit type", type: "text", required: true, span: 2 },
        {
          key: "frequency",
          label: "Frequency",
          type: "select",
          required: true,
          options: ["Weekly", "Monthly", "Quarterly", "Twice yearly", "Annually"],
        },
        { key: "owner", label: "Owner", type: "text", required: true },
        { key: "duration", label: "Expected duration", type: "text" },
        { key: "next_run", label: "Next scheduled", type: "date" },
      ],
    },
    {
      key: "log",
      title: "Maintenance log",
      intent: "Produces the running record of what changed, why, and who approved it.",
      mode: "collection",
      addLabel: "Log a change",
      titleField: "target",
      fields: [
        { key: "date", label: "Date", type: "date", required: true },
        { key: "target", label: "Page or component", type: "text", required: true, span: 2 },
        { key: "what", label: "What changed", type: "longtext", required: true, span: 3 },
        { key: "why", label: "Why it changed", type: "longtext", span: 3 },
        { key: "approved_by", label: "Approved by", type: "text" },
        { key: "next_review", label: "Next review date", type: "date" },
      ],
    },
    {
      key: "metrics",
      title: "System health metrics",
      intent: "Produces the numbers you report to leadership when asked if the system is working.",
      mode: "single",
      fields: [
        { key: "adoption", label: "Adoption rate (%)", type: "number" },
        { key: "token_compliance", label: "Token compliance (%)", type: "number" },
        { key: "contributions", label: "Contributions this quarter", type: "number" },
        { key: "time_to_review", label: "Average days to review", type: "number" },
        { key: "defects", label: "Defects found in last audit", type: "number" },
        { key: "satisfaction", label: "Consumer satisfaction score", type: "number" },
        { key: "notes", label: "Notes", type: "longtext", span: 3 },
      ],
    },
  ],
};
