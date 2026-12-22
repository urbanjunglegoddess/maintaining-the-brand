/**
 * Prints the funnel report from stored events.
 *
 *   npm run analytics:report                 # last 30 days of first opens
 *   npm run analytics:report -- 2026-11-01 2026-12-01
 *   npm run analytics:report -- --json
 *
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY (read-only use).
 * Definitions: docs/ANALYTICS.md.
 */
import { createClient } from "@supabase/supabase-js";
import { buildReport, formatReport, WINDOW_DAYS } from "@design/lib/analytics/report";

async function main() {
  const args = process.argv.slice(2);
  const json = args.includes("--json");
  const dates = args.filter((a) => /^\d{4}-\d{2}-\d{2}$/.test(a));
  const to = dates[1] ? new Date(dates[1]) : new Date();
  const from = dates[0] ? new Date(dates[0]) : new Date(to.getTime() - 30 * 86400_000);

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!url || !key) throw new Error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.");
  const db = createClient(url, key, { auth: { persistSession: false } });

  // Later steps may land up to WINDOW_DAYS after the last cohort day.
  const until = new Date(to.getTime() + WINDOW_DAYS * 86400_000).toISOString();
  const rows: Record<string, unknown>[] = [];
  for (let page = 0; ; page++) {
    const { data, error } = await db
      .from("analytics_events")
      .select("id,name,subject,scope,occurred_at,props")
      .lt("occurred_at", until)
      .order("occurred_at")
      .range(page * 1000, page * 1000 + 999);
    if (error) throw error;
    rows.push(...(data ?? []));
    if (!data || data.length < 1000) break;
  }

  const events = rows.map(({ occurred_at, scope, props, ...e }) => ({
    ...e,
    at: occurred_at,
    ...(scope ? { scope } : {}),
    ...(props && Object.keys(props as object).length ? { props } : {}),
  }));
  const report = buildReport(events, from, to);
  console.log(json ? JSON.stringify(report, null, 2) : formatReport(report));
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
