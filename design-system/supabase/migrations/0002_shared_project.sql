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
