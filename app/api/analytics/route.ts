import { NextResponse } from "next/server";
import { recordEvents, SERVER_ONLY_EVENTS } from "@/lib/analytics-server";

/**
 * Anonymous event intake for the workbook funnel (docs/ANALYTICS.md).
 *
 * The browser only calls this after the person opts in. Each event is
 * re-validated against the allowlist; anything carrying content is dropped.
 * Upgrade events are refused here — only the Stripe webhook records those.
 */

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

const MAX_BYTES = 32_000;
const MAX_EVENTS = 50;

export async function POST(req: Request) {
  const raw = await req.text();
  if (raw.length > MAX_BYTES) return NextResponse.json({ error: "too_large" }, { status: 413 });

  let body: unknown;
  try {
    body = JSON.parse(raw);
  } catch {
    return NextResponse.json({ error: "bad_json" }, { status: 400 });
  }
  const events = (body as { events?: unknown })?.events;
  if (!Array.isArray(events) || events.length > MAX_EVENTS) {
    return NextResponse.json({ error: "bad_batch" }, { status: 400 });
  }

  const allowed = events.filter(
    (e) => !(e && typeof e === "object" && (SERVER_ONLY_EVENTS as Set<unknown>).has((e as { name?: unknown }).name))
  );

  try {
    const accepted = await recordEvents(allowed);
    // 200 even when some were invalid: the client must clear its queue either
    // way, or a malformed event would be resent forever.
    return NextResponse.json({ accepted });
  } catch (err) {
    console.error("[analytics] insert failed", err);
    return NextResponse.json({ error: "unavailable" }, { status: 503 });
  }
}
