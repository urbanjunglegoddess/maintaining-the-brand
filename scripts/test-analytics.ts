import test from "node:test";
import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { sanitizeEvent, FORMAT_IDS, isAnswer } from "@design/lib/analytics/events";
import { buildReport, formatReport } from "@design/lib/analytics/report";
import { EXPORT_FORMATS } from "@design/lib/export/formats";
import { stableEventId } from "../lib/analytics-ids";

/* ------------------------------------------------------------------ */
/* Synthetic journeys                                                  */
/* ------------------------------------------------------------------ */

const T0 = Date.parse("2026-11-02T09:00:00Z");
const day = (n: number) => new Date(T0 + n * 24 * 3600_000).toISOString();
const NOW = T0 + 90 * 24 * 3600_000;

function person() {
  const subject = randomUUID();
  const scope = randomUUID();
  const events: Record<string, unknown>[] = [];
  const add = (name: string, at: string, extra: Record<string, unknown> = {}) => {
    const e = { id: randomUUID(), name, subject, at, ...extra };
    events.push(e);
    return e;
  };
  const scoped = (name: string, at: string, props?: object) => add(name, at, { scope, ...(props ? { props } : {}) });
  return {
    events,
    open: (d: number) => scoped("workbook_opened", day(d)),
    activate: (d: number) => add("activated", day(d)),
    complete: (d: number) => scoped("completed", day(d)),
    exportOk: (d: number, format = "css") => scoped("export_succeeded", day(d), { format }),
    exportFail: (d: number, format = "css") => scoped("export_failed", day(d), { format }),
    feedback: (d: number, rating: number) => scoped("feedback_given", day(d), { rating }),
    // Webhook events: ids derived from the Stripe object, as in production.
    paid: (d: number, session: string) =>
      add("upgrade_paid", day(d), { id: stableEventId(`upgrade_paid:${session}`), props: { channel: "stripe" } }),
    refunded: (d: number, charge: string) =>
      add("upgrade_refunded", day(d), { id: stableEventId(`upgrade_refunded:${charge}`), props: { channel: "stripe" } }),
  };
}

function journeys() {
  // A: the happy path, with an export retry, a replayed webhook and a
  //    double-fired activation (two tabs).
  const a = person();
  a.open(0);
  a.activate(0);
  a.activate(0.1);
  a.exportFail(2);
  a.exportOk(2.01);
  a.exportOk(3, "dtcg");
  a.complete(9);
  a.paid(10, "cs_A");
  a.paid(10, "cs_A"); // Stripe retried the webhook
  a.feedback(10, 3);

  // B: upgraded, then refunded.
  const b = person();
  b.open(1);
  b.activate(1);
  b.paid(2, "cs_B");
  b.refunded(5, "ch_B");

  // C: activated and stopped.
  const c = person();
  c.open(1);
  c.activate(1.5);

  // D: opened twice, never typed.
  const d = person();
  d.open(2);
  d.open(4);

  // F: every export attempt failed.
  const f = person();
  f.open(3);
  f.activate(3);
  f.exportFail(4);
  f.exportFail(4.01);

  // G: bought, refunded, bought again — and completed without exporting.
  const g = person();
  g.open(3);
  g.activate(3);
  g.paid(4, "cs_G1");
  g.refunded(4.5, "ch_G1");
  g.paid(6, "cs_G2");
  g.complete(20);

  // H: activated outside the 30-day window.
  const h = person();
  h.open(5);
  h.activate(45);

  // E: declined consent. The browser never creates ids or events for them,
  //    so they contribute nothing — modelled by sending no events at all.

  return [a, b, c, d, f, g, h].flatMap((p) => p.events);
}

/* ------------------------------------------------------------------ */
/* Tests                                                               */
/* ------------------------------------------------------------------ */

test("synthetic journeys produce the expected aggregate counts", () => {
  const r = buildReport(journeys(), new Date(day(0)), new Date(day(7)), NOW);
  const step = (k: string) => r.steps.find((s) => s.key === k)!;

  assert.deepEqual([step("opened").count, step("activated").count], [7, 5]);
  assert.equal(step("activated").denominator, 7);
  assert.equal(step("exported").count, 1, "retry counted once, failures excluded");
  assert.equal(step("completed").count, 2);
  assert.equal(step("upgraded").count, 2, "A once despite replay; G nets to one purchase");
  assert.equal(step("upgraded").denominator, 5);
  assert.equal(step("feedback").count, 1);
  assert.equal(step("feedback").denominator, 1);

  assert.equal(r.extra.exportFailedOnly, 1);
  assert.equal(r.extra.upgradesRefunded, 1);
  assert.equal(r.extra.averageRating, 3);
  assert.equal(r.extra.duplicatesIgnored, 2, "replayed webhook + second activation");
  assert.equal(r.extra.rejected, 0);

  assert.deepEqual(r.largestDropOff, { key: "exported", label: "Exported successfully", lost: 4, rate: 0.2 });
  assert.match(formatReport(r), /Largest drop-off: Exported successfully — 4 people lost/);
});

test("marketplace steps are reported as unknown, never as zero", () => {
  const r = buildReport(journeys(), new Date(day(0)), new Date(day(7)), NOW);
  for (const key of ["storefront_purchase", "storefront_delivery"]) {
    const s = r.steps.find((x) => x.key === key)!;
    assert.equal(s.status, "unknown");
    assert.equal(s.count, null);
    assert.equal(s.rate, null);
  }
  assert.match(formatReport(r), /Bought on Etsy or Wix\s+unknown/);
});

test("the cohort window only admits people who first opened inside it", () => {
  const r = buildReport(journeys(), new Date(day(2)), new Date(day(4)), NOW);
  // D (day 2), F and G (day 3). B and C opened on day 1, H on day 5.
  assert.equal(r.steps.find((s) => s.key === "opened")!.count, 3);
});

test("events carrying content, identifiers or URLs are rejected outright", () => {
  const base = { id: randomUUID(), name: "workbook_opened", subject: randomUUID(), scope: randomUUID(), at: day(0) };
  const now = NOW;
  assert.ok(sanitizeEvent(base, now));
  const bad: unknown[] = [
    { ...base, text: "Our brand promise is…" },
    { ...base, email: "buyer@example.com" },
    { ...base, subject: "buyer@example.com" },
    { ...base, scope: "https://example.com/s/private-share" },
    { ...base, props: { answer: "Forest green" } },
    { ...base, name: "export_succeeded", props: { format: "https://example.com/x.css" } },
    { ...base, name: "export_succeeded" }, // format required
    { ...base, name: "feedback_given", props: { rating: "Loved it, call me on 555-0100" } },
    { ...base, name: "feedback_given", props: { rating: 5 } },
    { ...base, name: "page_viewed" },
    { ...base, at: new Date(now + 3 * 24 * 3600_000).toISOString() },
  ];
  for (const e of bad) assert.equal(sanitizeEvent(e, now), null, JSON.stringify(e));

  // And the report counts, rather than trusts, anything that slipped into storage.
  const r = buildReport([...journeys(), ...bad], new Date(day(0)), new Date(day(7)), NOW);
  assert.equal(r.extra.rejected, bad.length);
  assert.equal(r.steps.find((s) => s.key === "opened")!.count, 7);
});

test("format allowlist matches the export formats offered", () => {
  assert.deepEqual([...FORMAT_IDS].sort(), EXPORT_FORMATS.map((f) => f.id).sort());
});

test("webhook event ids are stable per Stripe object", () => {
  assert.equal(stableEventId("upgrade_paid:cs_1"), stableEventId("upgrade_paid:cs_1"));
  assert.notEqual(stableEventId("upgrade_paid:cs_1"), stableEventId("upgrade_paid:cs_2"));
  assert.ok(sanitizeEvent({ id: stableEventId("x"), name: "activated", subject: randomUUID(), at: day(0) }, NOW));
});

test("activation needs a typed answer, not a blank or cleared field", () => {
  assert.equal(isAnswer("  "), false);
  assert.equal(isAnswer(""), false);
  assert.equal(isAnswer([]), false);
  assert.equal(isAnswer(null), false);
  assert.equal(isAnswer("Forest"), true);
  assert.equal(isAnswer(["a"]), true);
});

/* ------------------------------------------------------------------ */
/* Browser client: consent                                             */
/* ------------------------------------------------------------------ */

function fakeBrowser() {
  const data = new Map<string, string>();
  const sent: string[] = [];
  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (k: string) => data.get(k) ?? null,
      setItem: (k: string, v: string) => void data.set(k, v),
      removeItem: (k: string) => void data.delete(k),
    },
  };
  (globalThis as Record<string, unknown>).fetch = async (_url: string, init: { body: string }) => {
    sent.push(init.body);
    return { ok: true } as Response;
  };
  return { data, sent };
}

const tick = () => new Promise((r) => setTimeout(r, 0));

test("nothing is sent or stored until consent, and declining wipes it", async () => {
  const { data, sent } = fakeBrowser();
  const client = await import("@design/lib/analytics/client");

  client.track("workbook_opened", { projectId: "local-project-1" });
  client.track("activated", { onceKey: "activated" });
  await tick();
  assert.equal(client.getConsent(), "unset");
  assert.equal(sent.length, 0);
  assert.equal(client.analyticsSubject(), null);
  assert.deepEqual([...data.keys()], [], "no ids created before consent");

  client.setConsent("granted");
  client.track("workbook_opened", { projectId: "local-project-1" });
  await tick();
  assert.equal(sent.length, 1);
  const body = sent[0];
  assert.doesNotMatch(body, /local-project-1/, "project id never leaves the browser");
  const [event] = JSON.parse(body).events;
  assert.equal(event.subject, client.analyticsSubject());

  client.setConsent("declined");
  assert.equal(client.analyticsSubject(), null);
  assert.deepEqual([...data.keys()], ["dsw:analytics:consent"], "ids, scopes and queue deleted");
  client.track("export_succeeded", { projectId: "local-project-1", props: { format: "css" } });
  await tick();
  assert.equal(sent.length, 1, "declined: no further sends");
});

test("a failed send stays queued and the workbook never sees an error", async () => {
  const { sent } = fakeBrowser();
  const client = await import("@design/lib/analytics/client");
  client.setConsent("granted");
  (globalThis as Record<string, unknown>).fetch = async () => {
    throw new Error("offline");
  };
  assert.doesNotThrow(() => client.track("activated"));
  await tick();
  (globalThis as Record<string, unknown>).fetch = async (_u: string, init: { body: string }) => {
    sent.push(init.body);
    return { ok: true } as Response;
  };
  client.track("workbook_opened", { projectId: "p" });
  await tick();
  assert.equal(JSON.parse(sent[0]).events.length, 2, "queued event delivered with the next one");
});
