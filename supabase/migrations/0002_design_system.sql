-- Use the existing brand profiles and sign-up trigger.
create table if not exists public.projects (
  id          uuid primary key default gen_random_uuid(),
  owner_id    uuid not null references auth.users (id) on delete cascade,
  name        text not null,
  client      text,
  description text,
  -- Accent used for the project card and the exported workbook cover.
  accent      text default '#2f6f4e',
  status      text not null default 'draft'
                check (status in ('draft', 'active', 'published', 'archived')),
  -- All section answers: { [sectionId]: SectionEntry }
  data        jsonb not null default '{}'::jsonb,
  -- Public share slug. Null means not shared.
  share_slug  text unique,
  shared_at   timestamptz,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists projects_owner_idx on public.projects (owner_id, updated_at desc);
create index if not exists projects_share_idx on public.projects (share_slug) where share_slug is not null;

alter table public.projects enable row level security;

create policy "projects: owner full access"
  on public.projects for all
  using (auth.uid() = owner_id)
  with check (auth.uid() = owner_id);

/* ------------------------------------------------------------------ */
/* audit_log — the maintenance log from section 17                     */
/* ------------------------------------------------------------------ */

create table if not exists public.audit_log (
  id         uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects (id) on delete cascade,
  actor_id   uuid references auth.users (id) on delete set null,
  section_id text,
  action     text not null,
  detail     text,
  created_at timestamptz not null default now()
);

create index if not exists audit_log_project_idx on public.audit_log (project_id, created_at desc);

alter table public.audit_log enable row level security;

create policy "audit_log: owner access"
  on public.audit_log for all
  using (
    exists (
      select 1 from public.projects p
      where p.id = audit_log.project_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = audit_log.project_id and p.owner_id = auth.uid()
    )
  );

/* ------------------------------------------------------------------ */
/* releases — the changelog from section 15                            */
/* ------------------------------------------------------------------ */

create table if not exists public.releases (
  id           uuid primary key default gen_random_uuid(),
  project_id   uuid not null references public.projects (id) on delete cascade,
  version      text not null,
  release_type text check (release_type in ('major', 'minor', 'patch')),
  notes        jsonb not null default '{}'::jsonb,
  released_at  timestamptz not null default now(),
  unique (project_id, version)
);

alter table public.releases enable row level security;

create policy "releases: owner access"
  on public.releases for all
  using (
    exists (
      select 1 from public.projects p
      where p.id = releases.project_id and p.owner_id = auth.uid()
    )
  )
  with check (
    exists (
      select 1 from public.projects p
      where p.id = releases.project_id and p.owner_id = auth.uid()
    )
  );

/* ------------------------------------------------------------------ */
/* updated_at                                                          */
/* ------------------------------------------------------------------ */

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists projects_touch_updated_at on public.projects;
create trigger projects_touch_updated_at
  before update on public.projects
  for each row execute function public.touch_updated_at();
-- Only the project owner can list projects. A reader must present the exact link.
drop policy if exists "projects: read shared" on public.projects;
drop policy if exists "releases: read shared" on public.releases;
create or replace function public.shared_design_project(requested_slug text)
returns setof public.projects
language sql stable security definer set search_path = ''
as $$
  select * from public.projects
  where share_slug = requested_slug and requested_slug <> ''
$$;
revoke all on function public.shared_design_project(text) from public;
grant execute on function public.shared_design_project(text) to anon, authenticated;
