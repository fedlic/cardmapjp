begin;

-- Every table exposed through the Data API must have RLS enabled. Keep the
-- existing public read behavior, but prevent browser clients from mutating
-- server-managed reference and cache data.
alter table public.regions enable row level security;
alter table public.buildings enable row level security;
alter table public.google_reviews_cache enable row level security;

drop policy if exists "public_read_regions" on public.regions;
create policy "public_read_regions"
  on public.regions for select
  to anon, authenticated
  using (true);

drop policy if exists "public_read_buildings" on public.buildings;
create policy "public_read_buildings"
  on public.buildings for select
  to anon, authenticated
  using (true);

drop policy if exists "public_read_google_reviews_cache" on public.google_reviews_cache;
create policy "public_read_google_reviews_cache"
  on public.google_reviews_cache for select
  to anon, authenticated
  using (true);

revoke insert, update, delete, truncate, references, trigger
  on public.regions, public.buildings, public.google_reviews_cache
  from anon, authenticated;

grant select
  on public.regions, public.buildings, public.google_reviews_cache
  to anon, authenticated;

-- Views created by a privileged owner bypass underlying RLS unless they run
-- as the caller. Both views are part of the browser/server read path.
alter view if exists public.shops_with_coords
  set (security_invoker = true);

alter view if exists public.posts_with_details
  set (security_invoker = true);

-- The auth trigger is invoked by PostgreSQL, not by the Data API. Lock its
-- name resolution and remove direct RPC access without changing trigger
-- behavior. This function exists only in production's SNS migration.
do $$
begin
  if to_regprocedure('public.handle_new_user()') is not null then
    execute 'alter function public.handle_new_user() set search_path = pg_catalog';
    execute 'revoke all on function public.handle_new_user() from public, anon, authenticated';
  end if;
end;
$$;

-- This public read RPC uses PostGIS objects installed in public. Pinning the
-- path removes caller-controlled name resolution while preserving behavior.
alter function public.shops_within_radius(
  double precision,
  double precision,
  double precision
) set search_path = public;

commit;
