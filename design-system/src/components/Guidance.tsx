import type { GuidanceBlock, Callout } from "@design/content/types";

const CALLOUT_STYLE: Record<Callout, { label: string; bg: string; border: string; fg: string }> = {
  definition: {
    label: "Definition",
    bg: "var(--color-info-500)",
    border: "var(--color-info-500)",
    fg: "var(--color-info-500)",
  },
  rule: {
    label: "Rule",
    bg: "var(--color-brand-500)",
    border: "var(--color-brand-500)",
    fg: "var(--color-brand-600)",
  },
  warning: {
    label: "Warning",
    bg: "var(--color-danger-500)",
    border: "var(--color-danger-500)",
    fg: "var(--color-danger-600)",
  },
  tip: {
    label: "Tip",
    bg: "var(--color-warn-500)",
    border: "var(--color-warn-500)",
    fg: "var(--color-warn-700)",
  },
  practice: {
    label: "Use in practice",
    bg: "var(--color-ok-500)",
    border: "var(--color-ok-500)",
    fg: "var(--color-ok-500)",
  },
};

/**
 * Renders a guidance block tree. Inline `code` spans are supported in prose
 * because the source content uses them for token and CSS references.
 */
function Inline({ text }: { text: string }) {
  const parts = text.split(/(`[^`]+`)/g);
  return (
    <>
      {parts.map((part, i) =>
        part.startsWith("`") && part.endsWith("`") && part.length > 2 ? (
          <code
            key={i}
            className="rounded px-1 py-0.5 text-[0.875em]"
            style={{
              background: "var(--surface-sunken)",
              border: "1px solid var(--border-subtle)",
              fontFamily: "var(--font-mono)",
            }}
          >
            {part.slice(1, -1)}
          </code>
        ) : (
          <span key={i}>{part}</span>
        )
      )}
    </>
  );
}

export function Guidance({ blocks }: { blocks: GuidanceBlock[] }) {
  return (
    <div className="flex flex-col gap-5">
      {blocks.map((block, i) => {
        switch (block.kind) {
          case "prose":
            return (
              <p key={i} className="measure text-[0.9375rem] leading-relaxed" style={{ color: "var(--text-secondary)" }}>
                <Inline text={block.text} />
              </p>
            );

          case "heading":
            return (
              <h3
                key={i}
                className="mt-2 text-sm font-semibold tracking-wide uppercase"
                style={{ color: "var(--text-muted)", letterSpacing: "0.08em" }}
              >
                {block.text}
              </h3>
            );

          case "list": {
            const Tag = block.ordered ? "ol" : "ul";
            return (
              <Tag
                key={i}
                className={`measure flex flex-col gap-2 pl-5 text-[0.9375rem] ${
                  block.ordered ? "list-decimal" : "list-disc"
                }`}
                style={{ color: "var(--text-secondary)" }}
              >
                {block.items.map((item, j) => (
                  <li key={j}>
                    <Inline text={item} />
                  </li>
                ))}
              </Tag>
            );
          }

          case "terms":
            return (
              <dl key={i} className="measure flex flex-col gap-3">
                {block.items.map((item, j) => (
                  <div key={j} className="avoid-break">
                    <dt className="text-[0.9375rem] font-semibold" style={{ color: "var(--text-primary)" }}>
                      {item.term}
                    </dt>
                    <dd className="text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
                      <Inline text={item.definition} />
                    </dd>
                  </div>
                ))}
              </dl>
            );

          case "callout": {
            const style = CALLOUT_STYLE[block.tone];
            return (
              <aside
                key={i}
                className="avoid-break measure rounded-lg p-4"
                style={{
                  background: "var(--surface-sunken)",
                  borderLeft: `3px solid ${style.border}`,
                }}
              >
                <p
                  className="mb-1 text-xs font-semibold uppercase"
                  style={{ color: style.fg, letterSpacing: "0.08em" }}
                >
                  {block.title ?? style.label}
                </p>
                <p className="text-[0.9375rem]" style={{ color: "var(--text-secondary)" }}>
                  <Inline text={block.text} />
                </p>
              </aside>
            );
          }

          case "table":
            return (
              <figure key={i} className="avoid-break m-0">
                <div className="overflow-x-auto rounded-lg" style={{ border: "1px solid var(--border-subtle)" }}>
                  <table className="w-full border-collapse text-left text-[0.875rem]">
                    <thead>
                      <tr style={{ background: "var(--surface-sunken)" }}>
                        {block.headers.map((h, j) => (
                          <th
                            key={j}
                            scope="col"
                            className="px-3 py-2 font-semibold whitespace-nowrap"
                            style={{ color: "var(--text-primary)" }}
                          >
                            {h}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {block.rows.map((row, j) => (
                        <tr key={j} style={{ borderTop: "1px solid var(--border-subtle)" }}>
                          {row.map((cell, k) => (
                            <td key={k} className="px-3 py-2 align-top" style={{ color: "var(--text-secondary)" }}>
                              <Inline text={cell} />
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {block.caption ? (
                  <figcaption className="mt-2 text-xs" style={{ color: "var(--text-muted)" }}>
                    {block.caption}
                  </figcaption>
                ) : null}
              </figure>
            );

          case "code":
            return (
              <pre
                key={i}
                className="avoid-break overflow-x-auto rounded-lg p-4 text-[0.8125rem] leading-relaxed"
                style={{
                  background: "var(--surface-sunken)",
                  border: "1px solid var(--border-subtle)",
                  fontFamily: "var(--font-mono)",
                  color: "var(--text-primary)",
                }}
              >
                <code>{block.code}</code>
              </pre>
            );

          case "compare":
            return (
              <div key={i} className="avoid-break grid gap-3 sm:grid-cols-2">
                <div
                  className="rounded-lg p-4"
                  style={{ background: "var(--surface-sunken)", borderTop: "3px solid var(--color-danger-500)" }}
                >
                  <p
                    className="mb-2 text-xs font-semibold uppercase"
                    style={{ color: "var(--color-danger-600)", letterSpacing: "0.08em" }}
                  >
                    Don&rsquo;t
                  </p>
                  <ul className="flex list-disc flex-col gap-1.5 pl-4 text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
                    {block.dont.map((d, j) => (
                      <li key={j}>
                        <Inline text={d} />
                      </li>
                    ))}
                  </ul>
                </div>
                <div
                  className="rounded-lg p-4"
                  style={{ background: "var(--surface-sunken)", borderTop: "3px solid var(--color-ok-500)" }}
                >
                  <p
                    className="mb-2 text-xs font-semibold uppercase"
                    style={{ color: "var(--color-ok-500)", letterSpacing: "0.08em" }}
                  >
                    {block.doTitle ?? "Do"}
                  </p>
                  <ul className="flex list-disc flex-col gap-1.5 pl-4 text-[0.875rem]" style={{ color: "var(--text-secondary)" }}>
                    {block.do.map((d, j) => (
                      <li key={j}>
                        <Inline text={d} />
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            );

          default:
            return null;
        }
      })}
    </div>
  );
}
