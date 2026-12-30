-- 007: Lock down the SNS tables (posts / likes / profiles)
--
-- These tables exist only in production (created by the SNS migration that is
-- not in this repository). The browser writes to them with the anon key, so
-- while RLS is off anyone can delete or impersonate other users' rows.
--
-- Policies, grants, RLS and the posts_with_details view change are applied in
-- ONE transaction: enabling only part of it either leaves the view as a bypass
-- or breaks the feed with permission errors.
--
-- Run supabase/checks/rls_inventory.sql first and compare with production.
-- Every block is guarded so the file is a no-op where a table is missing.

begin;

-- posts: anyone reads. The app only inserts and deletes, so no UPDATE is
-- granted. Insert is own-row only and blocked for banned users (same rule as
-- reviews in 003_banned_users.sql).
do $$
begin
  if to_regclass('public.posts') is null then
    raise notice 'public.posts not found, skipping';
    return;
  end if;

  execute 'revoke all on public.posts from anon, authenticated';
  execute 'grant select on public.posts to anon, authenticated';
  execute 'grant insert, delete on public.posts to authenticated';

  execute 'drop policy if exists "posts_public_read" on public.posts';
  execute $p$create policy "posts_public_read" on public.posts
    for select to anon, authenticated using (true)$p$;

  execute 'drop policy if exists "posts_insert_own" on public.posts';
  execute $p$create policy "posts_insert_own" on public.posts
    for insert to authenticated
    with check (
      (select auth.uid()) = user_id
      and not exists (
        select 1 from public.banned_users b where b.user_id = (select auth.uid())
      )
    )$p$;

  execute 'drop policy if exists "posts_delete_own" on public.posts';
  execute $p$create policy "posts_delete_own" on public.posts
    for delete to authenticated
    using ((select auth.uid()) = user_id)$p$;

  execute 'alter table public.posts enable row level security';
end;
$$;

-- likes: anyone reads, because posts_with_details computes like_count and runs
-- as the caller once security_invoker is on. Hiding who liked what would need
-- a view/RPC redesign (product decision, out of scope here).
-- Own-row insert/delete only, no UPDATE.
do $$
begin
  if to_regclass('public.likes') is null then
    raise notice 'public.likes not found, skipping';
    return;
  end if;

  execute 'revoke all on public.likes from anon, authenticated';
  execute 'grant select on public.likes to anon, authenticated';
  execute 'grant insert, delete on public.likes to authenticated';

  execute 'drop policy if exists "likes_public_read" on public.likes';
  execute $p$create policy "likes_public_read" on public.likes
    for select to anon, authenticated using (true)$p$;

  execute 'drop policy if exists "likes_insert_own" on public.likes';
  execute $p$create policy "likes_insert_own" on public.likes
    for insert to authenticated
    with check ((select auth.uid()) = user_id)$p$;

  execute 'drop policy if exists "likes_delete_own" on public.likes';
  execute $p$create policy "likes_delete_own" on public.likes
    for delete to authenticated
    using ((select auth.uid()) = user_id)$p$;

  execute 'alter table public.likes enable row level security';
end;
$$;

-- profiles: anyone reads. Rows are created by the handle_new_user() auth
-- trigger, so no client INSERT/DELETE. UPDATE is own-row only and limited to
-- the columns the app edits (updateProfile), so username/id/avatar_url cannot
-- be changed from the browser.
do $$
begin
  if to_regclass('public.profiles') is null then
    raise notice 'public.profiles not found, skipping';
    return;
  end if;

  execute 'revoke all on public.profiles from anon, authenticated';
  execute 'grant select on public.profiles to anon, authenticated';
  execute 'grant update (display_name, bio, country_code, updated_at) on public.profiles to authenticated';

  execute 'drop policy if exists "profiles_public_read" on public.profiles';
  execute $p$create policy "profiles_public_read" on public.profiles
    for select to anon, authenticated using (true)$p$;

  execute 'drop policy if exists "profiles_update_own" on public.profiles';
  execute $p$create policy "profiles_update_own" on public.profiles
    for update to authenticated
    using ((select auth.uid()) = id)
    with check ((select auth.uid()) = id)$p$;

  execute 'alter table public.profiles enable row level security';
end;
$$;

-- Same as in 005: make the feed view run with the caller's rights so it
-- cannot be used to read around RLS.
alter view if exists public.posts_with_details set (security_invoker = true);

commit;
