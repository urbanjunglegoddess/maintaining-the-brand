/**
 * The complete analytics vocabulary. Nothing outside this file can be recorded.
 *
 * Privacy is enforced by construction rather than by review: an event is an
 * allowlisted name, random identifiers, a timestamp and at most two enumerated
 * properties. There is no field a worksheet answer, an email, an account id, a
 * project name or a URL could be put in — `sanitizeEvent` rejects any event
 * that carries an unknown key or a value outside its enum.
 *
 * Definitions (denominators, windows, deduplication) live in docs/ANALYTICS.md
 * and are implemented in ./report.ts.
 */

export const EVENT_NAMES = [
  /** A project was opened in the builder. Denominator for activation. */
  "workbook_opened",
  /** First worksheet answer that was successfully saved. Once per subject. */
  "activated",
  /** Every required field and checklist item complete. Once per project. */
  "completed",
  /** A code export was downloaded or copied. */
  "export_succeeded",
  /** A download or copy threw. Retries are expected; see report.ts. */
  "export_failed",
  /** A paid Stripe checkout, recorded server-side by the webhook. */
  "upgrade_paid",
  /** A refund or dispute on that checkout, recorded by the webhook. */
  "upgrade_refunded",
  /** Optional 1–3 rating after an export. Never free text. */
  "feedback_given",
] as const;

export type EventName = (typeof EVENT_NAMES)[number];

/** Must match EXPORT_FORMATS ids; a test enforces it. */
export const FORMAT_IDS = ["css", "tailwind", "dtcg", "markdown", "project"] as const;
export type FormatId = (typeof FORMAT_IDS)[number];

export const CHANNELS = ["stripe"] as const;
export type Channel = (typeof CHANNELS)[number];

export interface EventProps {
  format?: FormatId;
  rating?: 1 | 2 | 3;
  channel?: Channel;
}

export interface AnalyticsEvent {
  /** Random per event. Makes delivery retries idempotent. */
  id: string;
  name: EventName;
  /** Random per browser, created only after consent. Not an account id. */
  subject: string;
  /** Random per project, held only in this browser. Not the project id. */
  scope?: string;
  /** ISO-8601 time the event happened. */
  at: string;
  props?: EventProps;
}

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Which properties each event may carry. Anything else is rejected. */
const ALLOWED_PROPS: Record<EventName, (keyof EventProps)[]> = {
  workbook_opened: [],
  activated: [],
  completed: [],
  export_succeeded: ["format"],
  export_failed: ["format"],
  upgrade_paid: ["channel"],
  upgrade_refunded: ["channel"],
  feedback_given: ["rating"],
};

const SCOPED: EventName[] = ["workbook_opened", "completed", "export_succeeded", "export_failed", "feedback_given"];

export function isUuid(v: unknown): v is string {
  return typeof v === "string" && UUID.test(v);
}

/**
 * Returns a clean copy of the event, or null if anything about it is outside
 * the vocabulary. Rejecting (instead of stripping) means a bug that tries to
 * send content fails loudly in tests instead of quietly sending part of it.
 */
export function sanitizeEvent(input: unknown, now = Date.now()): AnalyticsEvent | null {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const e = input as Record<string, unknown>;

  for (const key of Object.keys(e)) {
    if (!["id", "name", "subject", "scope", "at", "props"].includes(key)) return null;
  }
  if (!isUuid(e.id) || !isUuid(e.subject)) return null;
  if (typeof e.name !== "string" || !(EVENT_NAMES as readonly string[]).includes(e.name)) return null;
  const name = e.name as EventName;

  if (e.scope !== undefined && !isUuid(e.scope)) return null;
  if (SCOPED.includes(name) && e.scope === undefined) return null;

  if (typeof e.at !== "string") return null;
  const t = Date.parse(e.at);
  // Reject clocks far in the future and anything before this feature existed.
  if (Number.isNaN(t) || t > now + 24 * 3600_000 || t < Date.parse("2026-01-01T00:00:00Z")) return null;

  const props: EventProps = {};
  if (e.props !== undefined) {
    if (!e.props || typeof e.props !== "object" || Array.isArray(e.props)) return null;
    const p = e.props as Record<string, unknown>;
    for (const key of Object.keys(p)) {
      if (!ALLOWED_PROPS[name].includes(key as keyof EventProps)) return null;
    }
    if (p.format !== undefined) {
      if (!(FORMAT_IDS as readonly unknown[]).includes(p.format)) return null;
      props.format = p.format as FormatId;
    }
    if (p.rating !== undefined) {
      if (p.rating !== 1 && p.rating !== 2 && p.rating !== 3) return null;
      props.rating = p.rating;
    }
    if (p.channel !== undefined) {
      if (!(CHANNELS as readonly unknown[]).includes(p.channel)) return null;
      props.channel = p.channel as Channel;
    }
  }
  if ((name === "export_succeeded" || name === "export_failed") && !props.format) return null;
  if (name === "feedback_given" && !props.rating) return null;

  return {
    id: e.id.toLowerCase(),
    name,
    subject: e.subject.toLowerCase(),
    ...(e.scope ? { scope: (e.scope as string).toLowerCase() } : {}),
    at: new Date(t).toISOString(),
    ...(Object.keys(props).length ? { props } : {}),
  };
}

/**
 * Whether a value someone typed counts as an answer. Activation is triggered
 * from the edit itself (then confirmed by a successful save), not by scanning
 * project data — new projects are seeded with the system name, which the
 * person did not type.
 */
export function isAnswer(v: unknown): boolean {
  if (typeof v === "string") return v.trim() !== "";
  if (Array.isArray(v)) return v.length > 0;
  return v !== null && v !== undefined && v !== false;
}
