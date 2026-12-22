import { sanitizeEvent, type AnalyticsEvent, type EventName } from "./events";

/**
 * Turns raw events into the funnel report. Pure: same events in, same report
 * out, so the synthetic-journey tests exercise exactly what production runs.
 *
 * Every rule here is written down in docs/ANALYTICS.md. Change both together.
 */

const DAY = 24 * 3600_000;
/** How long after activation a later step still counts for that cohort. */
export const WINDOW_DAYS = 30;

export type StepStatus = "measured" | "unknown";

export interface FunnelStep {
  key: string;
  label: string;
  status: StepStatus;
  /** Null when unknown. */
  count: number | null;
  denominator: number | null;
  /** count / denominator, 0–1. Null when unknown or the denominator is 0. */
  rate: number | null;
  denominatorLabel: string;
}

export interface FunnelReport {
  from: string;
  to: string;
  windowDays: number;
  steps: FunnelStep[];
  /** The measured step that loses the most people, or null if none lose any. */
  largestDropOff: { key: string; label: string; lost: number; rate: number } | null;
  extra: {
    /** Activated subjects whose only export attempts failed. */
    exportFailedOnly: number;
    /** Activated subjects whose paid upgrade was later refunded (not in upgraded). */
    upgradesRefunded: number;
    /** Average 1–3 rating among feedback givers, null if none. */
    averageRating: number | null;
    /** Events dropped by deduplication (replays, retries, repeat triggers). */
    duplicatesIgnored: number;
    /** Events rejected by the sanitizer. Should be 0. */
    rejected: number;
  };
}

/** Steps on marketplaces we cannot observe from the workbook. Always unknown. */
const UNOBSERVABLE: { key: string; label: string }[] = [
  { key: "storefront_purchase", label: "Bought on Etsy or Wix" },
  { key: "storefront_delivery", label: "Received the download" },
];

/** Events that count once per subject regardless of project. */
const ONCE_PER_SUBJECT: EventName[] = ["activated"];
/** Events that count once per subject and project. */
const ONCE_PER_SCOPE: EventName[] = ["completed", "feedback_given"];
// Everything else is deduplicated by event id only. Stripe events use an id
// derived from the session or charge, so a webhook replay is a duplicate id.

function dedupe(events: AnalyticsEvent[]) {
  const sorted = [...events].sort((a, b) => a.at.localeCompare(b.at) || a.id.localeCompare(b.id));
  const seenIds = new Set<string>();
  const seenKeys = new Set<string>();
  const kept: AnalyticsEvent[] = [];
  let dropped = 0;
  for (const e of sorted) {
    if (seenIds.has(e.id)) {
      dropped++;
      continue;
    }
    seenIds.add(e.id);
    let key: string | null = null;
    if (ONCE_PER_SUBJECT.includes(e.name)) key = `${e.name}|${e.subject}`;
    else if (ONCE_PER_SCOPE.includes(e.name)) key = `${e.name}|${e.subject}|${e.scope}`;
    if (key) {
      if (seenKeys.has(key)) {
        dropped++;
        continue;
      }
      seenKeys.add(key);
    }
    kept.push(e);
  }
  return { kept, dropped };
}

function rate(count: number, denominator: number) {
  return denominator === 0 ? null : count / denominator;
}

/**
 * @param input raw rows (validated again here — a report never trusts storage)
 * @param from  cohort start, inclusive: subjects whose first open falls in [from, to)
 * @param to    cohort end, exclusive
 */
export function buildReport(input: unknown[], from: Date, to: Date, now = Date.now()): FunnelReport {
  const valid: AnalyticsEvent[] = [];
  let rejected = 0;
  for (const raw of input) {
    const e = sanitizeEvent(raw, now);
    if (e) valid.push(e);
    else rejected++;
  }
  const { kept, dropped } = dedupe(valid);

  const bySubject = new Map<string, AnalyticsEvent[]>();
  for (const e of kept) {
    const list = bySubject.get(e.subject) ?? [];
    list.push(e);
    bySubject.set(e.subject, list);
  }

  const first = (list: AnalyticsEvent[], name: EventName, after = -Infinity, before = Infinity) =>
    list.find((e) => e.name === name && Date.parse(e.at) >= after && Date.parse(e.at) <= before);

  let opened = 0;
  let activated = 0;
  let completed = 0;
  let exported = 0;
  let upgraded = 0;
  let feedbackGivers = 0;
  let exportFailedOnly = 0;
  let upgradesRefunded = 0;
  const ratings: number[] = [];

  for (const list of bySubject.values()) {
    const open = first(list, "workbook_opened");
    if (!open) continue;
    const openAt = Date.parse(open.at);
    if (openAt < from.getTime() || openAt >= to.getTime()) continue;
    opened++;

    const act = first(list, "activated", openAt, openAt + WINDOW_DAYS * DAY);
    if (!act) continue;
    activated++;
    const actAt = Date.parse(act.at);
    const until = actAt + WINDOW_DAYS * DAY;

    if (first(list, "completed", actAt, until)) completed++;

    const success = list.some((e) => e.name === "export_succeeded" && Date.parse(e.at) <= until);
    if (success) exported++;
    else if (list.some((e) => e.name === "export_failed" && Date.parse(e.at) <= until)) exportFailedOnly++;

    // An upgrade can happen before activation (buy first, start later).
    const paid = list.filter((e) => e.name === "upgrade_paid" && Date.parse(e.at) <= until);
    if (paid.length) {
      // Net: a refund cancels one purchase, so buy → refund → buy again counts.
      const refunds = list.filter((e) => e.name === "upgrade_refunded").length;
      if (paid.length > refunds) upgraded++;
      else upgradesRefunded++;
    }

    if (success) {
      const fb = list.filter((e) => e.name === "feedback_given" && Date.parse(e.at) <= until);
      if (fb.length) {
        feedbackGivers++;
        // One rating per subject: their first, so repeat submitters don't dominate.
        ratings.push(fb[0].props!.rating!);
      }
    }
  }

  const measured = (key: string, label: string, count: number, denominator: number, denominatorLabel: string): FunnelStep => ({
    key,
    label,
    status: "measured",
    count,
    denominator,
    rate: rate(count, denominator),
    denominatorLabel,
  });

  const steps: FunnelStep[] = [
    ...UNOBSERVABLE.map((s) => ({
      ...s,
      status: "unknown" as const,
      count: null,
      denominator: null,
      rate: null,
      denominatorLabel: "not observable from the workbook",
    })),
    measured("opened", "Opened a project", opened, opened, "subjects who opened a project in the period"),
    measured("activated", "Saved a first answer", activated, opened, "opened"),
    measured("exported", "Exported successfully", exported, activated, "activated"),
    measured("completed", "Completed the workbook", completed, activated, "activated"),
    measured("upgraded", "Upgraded (net of refunds)", upgraded, activated, "activated"),
    measured("feedback", "Left optional feedback", feedbackGivers, exported, "exported"),
  ];

  // Feedback is optional by design, so it is never "the" drop-off.
  let largestDropOff: FunnelReport["largestDropOff"] = null;
  for (const s of steps) {
    if (s.status !== "measured" || s.key === "opened" || s.key === "feedback") continue;
    const lost = s.denominator! - s.count!;
    if (lost <= 0) continue;
    if (!largestDropOff || lost > largestDropOff.lost || (lost === largestDropOff.lost && (s.rate ?? 0) < largestDropOff.rate)) {
      largestDropOff = { key: s.key, label: s.label, lost, rate: s.rate ?? 0 };
    }
  }

  return {
    from: from.toISOString(),
    to: to.toISOString(),
    windowDays: WINDOW_DAYS,
    steps,
    largestDropOff,
    extra: {
      exportFailedOnly,
      upgradesRefunded,
      averageRating: ratings.length ? ratings.reduce((a, b) => a + b, 0) / ratings.length : null,
      duplicatesIgnored: dropped,
      rejected,
    },
  };
}

/** Plain-text rendering for the CLI and for pasting into an issue. */
export function formatReport(r: FunnelReport): string {
  const pct = (v: number | null) => (v === null ? "—" : `${Math.round(v * 100)}%`);
  const lines = [
    `Funnel ${r.from.slice(0, 10)} → ${r.to.slice(0, 10)} (later steps within ${r.windowDays} days of activation)`,
    "",
  ];
  for (const s of r.steps) {
    lines.push(
      s.status === "unknown"
        ? `  ${s.label.padEnd(28)} unknown (${s.denominatorLabel})`
        : `  ${s.label.padEnd(28)} ${String(s.count).padStart(6)} / ${String(s.denominator).padEnd(6)} ${pct(s.rate).padStart(5)}  of ${s.denominatorLabel}`
    );
  }
  lines.push("");
  lines.push(
    r.largestDropOff
      ? `Largest drop-off: ${r.largestDropOff.label} — ${r.largestDropOff.lost} people lost (${pct(r.largestDropOff.rate)} convert)`
      : "Largest drop-off: none measured"
  );
  lines.push(
    `Export failed with no success: ${r.extra.exportFailedOnly} · refunded upgrades: ${r.extra.upgradesRefunded} · ` +
      `average rating: ${r.extra.averageRating === null ? "—" : r.extra.averageRating.toFixed(2)} / 3 · ` +
      `duplicates ignored: ${r.extra.duplicatesIgnored} · rejected: ${r.extra.rejected}`
  );
  return lines.join("\n");
}
