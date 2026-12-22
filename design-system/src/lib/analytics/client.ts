"use client";

import { sanitizeEvent, type AnalyticsEvent, type EventName, type EventProps } from "./events";

/**
 * Browser side of analytics. Three promises:
 *
 *  1. Nothing is recorded until the person says yes. "Not asked" means no.
 *  2. Saying no (or never answering) changes nothing else: every function here
 *     is a silent no-op, never throws, and never waits on the network.
 *  3. Declining deletes the random ids and any queued events.
 */

const CONSENT_KEY = "dsw:analytics:consent";
const SUBJECT_KEY = "dsw:analytics:subject";
const SCOPES_KEY = "dsw:analytics:scopes";
const ONCE_KEY = "dsw:analytics:once";
const QUEUE_KEY = "dsw:analytics:queue";
const MAX_QUEUE = 50;
export const ENDPOINT = "/api/analytics";

export type Consent = "granted" | "declined" | "unset";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;

function store(): Store | null {
  try {
    return typeof window === "undefined" ? null : window.localStorage;
  } catch {
    return null; // storage blocked: behave exactly like "declined"
  }
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = store()?.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  try {
    store()?.setItem(key, JSON.stringify(value));
  } catch {
    /* quota or blocked: drop silently */
  }
}

function uuid(): string {
  return crypto.randomUUID();
}

const listeners = new Set<(c: Consent) => void>();

export function getConsent(): Consent {
  const v = read<string>(CONSENT_KEY, "unset");
  return v === "granted" || v === "declined" ? v : "unset";
}

export function setConsent(next: "granted" | "declined") {
  write(CONSENT_KEY, next);
  if (next === "declined") {
    for (const k of [SUBJECT_KEY, SCOPES_KEY, ONCE_KEY, QUEUE_KEY]) {
      try {
        store()?.removeItem(k);
      } catch {
        /* ignore */
      }
    }
  }
  listeners.forEach((fn) => fn(next));
}

export function onConsentChange(fn: (c: Consent) => void) {
  listeners.add(fn);
  return () => {
    listeners.delete(fn);
  };
}

/** The random browser id, or null without consent. Created lazily. */
export function analyticsSubject(): string | null {
  if (getConsent() !== "granted") return null;
  let id = read<string | null>(SUBJECT_KEY, null);
  if (!id) {
    id = uuid();
    write(SUBJECT_KEY, id);
  }
  return id;
}

/**
 * A random token standing in for a project. The project id never leaves the
 * browser; only this token does, and the mapping lives only here.
 */
function scopeFor(projectId: string): string {
  const scopes = read<Record<string, string>>(SCOPES_KEY, {});
  if (!scopes[projectId]) {
    scopes[projectId] = uuid();
    write(SCOPES_KEY, scopes);
  }
  return scopes[projectId];
}

/**
 * Records an event if consent is granted. `onceKey` suppresses repeats in this
 * browser (the report also deduplicates, so this only saves requests).
 */
export function track(name: EventName, opts: { projectId?: string; props?: EventProps; onceKey?: string } = {}) {
  try {
    const subject = analyticsSubject();
    if (!subject) return;

    if (opts.onceKey) {
      const once = read<Record<string, true>>(ONCE_KEY, {});
      if (once[opts.onceKey]) return;
      once[opts.onceKey] = true;
      write(ONCE_KEY, once);
    }

    const event = sanitizeEvent({
      id: uuid(),
      name,
      subject,
      ...(opts.projectId ? { scope: scopeFor(opts.projectId) } : {}),
      at: new Date().toISOString(),
      ...(opts.props ? { props: opts.props } : {}),
    });
    if (!event) return; // a bug, not a user problem: never surface it

    const queue = read<AnalyticsEvent[]>(QUEUE_KEY, []);
    queue.push(event);
    write(QUEUE_KEY, queue.slice(-MAX_QUEUE));
    void flush();
  } catch {
    /* analytics must never break the workbook */
  }
}

let flushing = false;

/** Sends queued events. Failed sends stay queued and go with the next event. */
export async function flush() {
  if (flushing || getConsent() !== "granted") return;
  const queue = read<AnalyticsEvent[]>(QUEUE_KEY, []);
  if (!queue.length) return;
  flushing = true;
  try {
    const res = await fetch(ENDPOINT, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ events: queue }),
      keepalive: true,
    });
    if (res.ok) {
      const sent = new Set(queue.map((e) => e.id));
      // Keep anything queued while the request was in flight.
      write(
        QUEUE_KEY,
        read<AnalyticsEvent[]>(QUEUE_KEY, []).filter((e) => !sent.has(e.id))
      );
    }
  } catch {
    /* offline: try again with the next event */
  } finally {
    flushing = false;
  }
}
