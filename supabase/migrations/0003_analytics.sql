-- Anonymous funnel events. See docs/ANALYTICS.md for definitions.
--
-- Deliberately no foreign keys and no user, project, email or URL columns:
-- subject and scope are random ids created in the browser after consent, and
-- props holds only enumerated values (export format, 1–3 rating, channel).

create table if not exists public.analytics_events (
  id          uuid primary key,
  name        text not null check (name in (
                'workbook_opened', 'activated', 'completed',
                'export_succeeded', 'export_failed',
                'upgrade_paid', 'upgrade_refunded', 'feedback_given')),
  subject     uuid not null,
  scope       uuid,
  occurred_at timestamptz not null,
  props       jsonb not null default '{}'::jsonb
                check (props - 'format' - 'rating' - 'channel' = '{}'::jsonb),
  received_at timestamptz not null default now()
);

create index if not exists analytics_events_subject_idx on public.analytics_events (subject, occurred_at);
create index if not exists analytics_events_time_idx on public.analytics_events (occurred_at);

-- Row-level security with no policies: only the service role (the ingest
-- route and the Stripe webhook) can read or write. Clients cannot.
alter table public.analytics_events enable row level security;
