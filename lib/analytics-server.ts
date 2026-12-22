import "server-only";
import { stableEventId } from "@/lib/analytics-ids";
import { supabaseAdmin } from "@/lib/supabase/server";
import { isUuid, sanitizeEvent, type AnalyticsEvent } from "@design/lib/analytics/events";

/**
 * Server half of analytics: the only writer of public.analytics_events.
 * Every row goes through sanitizeEvent first, the same check the browser runs.
 */

/** Events only the Stripe webhook may record. The public endpoint refuses them. */
export const SERVER_ONLY_EVENTS = new Set<AnalyticsEvent["name"]>(["upgrade_paid", "upgrade_refunded"]);

/** Inserts events, ignoring ids already stored. Returns how many were valid. */
export async function recordEvents(input: unknown[]): Promise<number> {
  const rows = input.map((e) => sanitizeEvent(e)).filter((e): e is AnalyticsEvent => e !== null);
  if (!rows.length) return 0;
  const db = supabaseAdmin();
  if (!db) return rows.length; // analytics storage not configured: accept and drop
  const { error } = await db.from("analytics_events").upsert(
    rows.map((e) => ({
      id: e.id,
      name: e.name,
      subject: e.subject,
      scope: e.scope ?? null,
      occurred_at: e.at,
      props: e.props ?? {},
    })),
    { onConflict: "id", ignoreDuplicates: true }
  );
  if (error) throw error;
  return rows.length;
}

/**
 * Records a Stripe upgrade event for a consenting buyer. Never throws: a
 * failed analytics write must not fail the webhook that grants access.
 */
export async function recordUpgrade(
  name: "upgrade_paid" | "upgrade_refunded",
  subject: unknown,
  providerId: string,
  at: number
) {
  if (!isUuid(subject)) return; // no consent at checkout, nothing to record
  try {
    await recordEvents([
      {
        id: stableEventId(`${name}:${providerId}`),
        name,
        subject,
        at: new Date(at * 1000).toISOString(),
        props: { channel: "stripe" },
      },
    ]);
  } catch (err) {
    console.error("[analytics] upgrade event not recorded", name, err);
  }
}
