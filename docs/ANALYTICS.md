# Funnel analytics

A sale on its own can't show where buyers get stuck. This page defines the small set of events the Design System workbook records, how the report turns them into a funnel, and what is never collected.

Code: [`events.ts`](../design-system/src/lib/analytics/events.ts) (vocabulary and validator), [`report.ts`](../design-system/src/lib/analytics/report.ts) (every rule below), [`client.ts`](../design-system/src/lib/analytics/client.ts) (consent and delivery). Tests: [`scripts/test-analytics.ts`](../scripts/test-analytics.ts). Change the code and this page together.

## Privacy

- **Opt-in only.** Nothing is recorded until the person chooses **Opt in** on the projects page or the export page. If they haven't answered, or have declined, tracking is off.
- **Off means off, and nothing breaks.** With tracking off, every analytics call returns without doing anything: no ids, no storage, no network. The workbook behaves the same.
- **Declining deletes.** Turning it off removes the random id, the project tokens and any events not yet sent.
- **No content and no identity.** An event has a name from a fixed list, a random browser id (`subject`), sometimes a random per-project token (`scope`), a timestamp, and at most one value from a fixed list (export format, a 1–3 rating, or `stripe`). There is no field that could hold worksheet text, a name, an email, an account or project id, or a URL. The validator rejects an event outright if it has any other key or value, both in the browser and on the server. The database enforces the same rule with a check constraint.
- **Project ids stay in the browser.** Each project gets a random token in `localStorage`, and only that token is sent.
- **Upgrades are linked only if the buyer opted in.** At checkout the random `subject` (and nothing else) goes into Stripe metadata, so the webhook can count the upgrade against the funnel. The analytics table never stores the account. Stripe itself does hold the subject next to the customer, so anyone with Stripe access could link the two. That is the trade-off for measuring upgrades per activated person.
- **Server access only.** `analytics_events` has row-level security and no policies, so only the service role (the ingest route, the Stripe webhook and the report script) can read or write it.

## Events

| Event | When | Recorded by |
|---|---|---|
| `workbook_opened` | An editable project is opened (each page load) | Browser |
| `activated` | The first worksheet answer the person typed is saved successfully | Browser |
| `completed` | A save leaves every required field and checklist item complete | Browser |
| `export_succeeded` / `export_failed` | A code export is downloaded or copied, or that throws | Browser |
| `feedback_given` | Optional 1–3 rating, offered after a successful export to people who opted in | Browser |
| `upgrade_paid` | A paid Stripe checkout | Stripe webhook |
| `upgrade_refunded` | A refund or dispute on that payment | Stripe webhook |

The public `/api/analytics` endpoint refuses `upgrade_*` events, so they can't be forged from a browser.

**Activation** is the first saved worksheet answer. It is triggered by the edit itself, not by scanning the project. New projects are seeded with the system name, which the person didn't type. Ticking a checklist item doesn't count. If the save fails, activation waits for the next successful save.

## Report definitions

The report covers a **cohort**: the people (`subject`s) whose *first* `workbook_opened` falls in `[from, to)`. Later steps count if they happen within **30 days of activation**.

| Step | Counts | Denominator |
|---|---|---|
| Bought on Etsy or Wix | **unknown**: not observable from the workbook | — |
| Received the download | **unknown**: not observable from the workbook | — |
| Opened a project | cohort size | itself |
| Saved a first answer | `activated` within 30 days of first open | opened |
| Exported successfully | at least one `export_succeeded` by activation + 30 days | activated |
| Completed the workbook | `completed` within activation + 30 days | activated |
| Upgraded (net of refunds) | more `upgrade_paid` than `upgrade_refunded` by activation + 30 days | activated |
| Left optional feedback | at least one `feedback_given` | exported |

Rules that follow from this:

- **Retries:** an export that fails and then succeeds counts once as a success. People whose only attempts failed are reported on their own line, not folded into the funnel.
- **Refunds:** a refund cancels one purchase. Buy, refund, buy again counts as upgraded; buy then refund counts in "refunded upgrades" instead.
- **Upgrade before activation** (buying first, starting later) still counts, as long as it is before activation + 30 days.
- **Declined consent:** those people never produce events, so they are in no numerator and no denominator. Rates describe the people who opted in, not all buyers.
- **Marketplace steps:** Etsy and Wix purchases and deliveries are always shown as *unknown*, never as zero. Order events from the storefront work (#22, #23) can replace them later.
- **Largest drop-off:** the measured step after "opened" that loses the most people (denominator minus count). Ties go to the lower conversion rate. Optional feedback is never chosen.

### Deduplication

1. **By event id.** Browser retries resend the same id. Stripe events use an id derived from the session or charge, so a replayed webhook is a duplicate.
2. **Once per person:** `activated`.
3. **Once per person per project:** `completed`, `feedback_given`. When someone rated more than once, their first rating is used.
4. Opens and exports are not deduplicated beyond the id: the report only asks whether at least one happened.

Rows that fail validation in storage are counted as "rejected" and ignored. That number should always be 0.

## Running the report

```powershell
npm run analytics:report
npm run analytics:report -- 2026-11-01 2026-12-01
npm run analytics:report -- --json
```

It needs `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`, and only reads. Example output, from the synthetic journeys in the tests:

```
  Bought on Etsy or Wix        unknown (not observable from the workbook)
  Received the download        unknown (not observable from the workbook)
  Opened a project                  7 / 7       100%  of subjects who opened a project in the period
  Saved a first answer              5 / 7        71%  of opened
  Exported successfully             1 / 5        20%  of activated
  Completed the workbook            2 / 5        40%  of activated
  Upgraded (net of refunds)         2 / 5        40%  of activated
  Left optional feedback            1 / 1       100%  of exported

Largest drop-off: Exported successfully — 4 people lost (20% convert)
```
