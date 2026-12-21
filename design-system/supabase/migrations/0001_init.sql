-- Design System Workbook — initial schema
--
-- Data model note: a project's answers live in one JSONB `data` column rather
-- than a table per worksheet. The workbook's shape is content-defined and will
-- keep changing; normalizing it would mean a migration every time a field is
-- added. Integrity that matters (ownership, sharing) is enforced relationally.

create extension if not exists "pgcrypto";

/* ------------------------------------------------------------------ */
/* profiles                                                            */
/* ------------------------------------------------------------------ */

create table if not exists public.profiles (
  id          uuid primary key references auth.users (id) on delete cascade,
  email       text,
  display_name text,
  created_at  timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own"
  on public.profiles for select
  using (auth.uid() = id);

create policy "profiles: update own"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

create policy "profiles: insert own"
  on public.profiles for insert
  with check (auth.uid() = id);

-- Mirror new auth users into profiles.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, display_name)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1))
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

/* ------------------------------------------------------------------ */
/* projects                                                            */
/* ------------------------------------------------------------------ */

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

-- Anyone, signed in or not, may read a project that has been shared.
create policy "projects: read shared"
  on public.projects for select
  using (share_slug is not null);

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

create policy "releases: read shared"
  on public.releases for select
  using (
    exists (
      select 1 from public.projects p
      where p.id = releases.project_id and p.share_slug is not null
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
