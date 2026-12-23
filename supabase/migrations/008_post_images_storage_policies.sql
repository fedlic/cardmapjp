-- 008: post-images bucket — only the owner can upload/replace/delete
--
-- uploadPostImage() writes to `<user_id>/<file>`, but the path alone does not
-- protect anything. Enforce "first folder = caller's uid" in storage policies.
-- Public read is left to the bucket's own `public` flag (getPublicUrl).
-- Kept separate from 007 so the table fix can be applied on its own.
--
-- Production may already have broader upload policies on post-images under
-- other names (e.g. "bucket_id = 'post-images'" only). Permissive policies are
-- OR-ed, so adding ours alone would not close that. The three RESTRICTIVE
-- policies below are AND-ed with every permissive one: in post-images, writes
-- must target the caller's own folder whatever else allows them. Other buckets
-- are untouched (bucket_id <> 'post-images' passes). service_role bypasses RLS.
--
-- Before applying, check in production: bucket exists, is public, and its
-- file_size_limit / allowed_mime_types (Muse/Codex review point).

begin;

do $$
begin
  if to_regclass('storage.objects') is null then
    raise notice 'storage.objects not found, skipping';
    return;
  end if;

  execute 'drop policy if exists "post_images_insert_own" on storage.objects';
  execute $p$create policy "post_images_insert_own" on storage.objects
    for insert to authenticated
    with check (
      bucket_id = 'post-images'
      and (storage.foldername(name))[1] = (select auth.uid())::text
    )$p$;

  execute 'drop policy if exists "post_images_update_own" on storage.objects';
  execute $p$create policy "post_images_update_own" on storage.objects
    for update to authenticated
    using (
      bucket_id = 'post-images'
      and (storage.foldername(name))[1] = (select auth.uid())::text
    )
    with check (
      bucket_id = 'post-images'
      and (storage.foldername(name))[1] = (select auth.uid())::text
    )$p$;

  execute 'drop policy if exists "post_images_delete_own" on storage.objects';
  execute $p$create policy "post_images_delete_own" on storage.objects
    for delete to authenticated
    using (
      bucket_id = 'post-images'
      and (storage.foldername(name))[1] = (select auth.uid())::text
    )$p$;

  -- Restrictive guards (AND-ed with any existing permissive policy)
  execute 'drop policy if exists "post_images_guard_insert" on storage.objects';
  execute $p$create policy "post_images_guard_insert" on storage.objects
    as restrictive for insert to anon, authenticated
    with check (
      bucket_id <> 'post-images'
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )$p$;

  execute 'drop policy if exists "post_images_guard_update" on storage.objects';
  execute $p$create policy "post_images_guard_update" on storage.objects
    as restrictive for update to anon, authenticated
    using (
      bucket_id <> 'post-images'
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )
    with check (
      bucket_id <> 'post-images'
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )$p$;

  execute 'drop policy if exists "post_images_guard_delete" on storage.objects';
  execute $p$create policy "post_images_guard_delete" on storage.objects
    as restrictive for delete to anon, authenticated
    using (
      bucket_id <> 'post-images'
      or (storage.foldername(name))[1] = (select auth.uid())::text
    )$p$;
end;
$$;

commit;
