-- Read-only production inventory. Run in the Supabase SQL Editor BEFORE
-- applying 005-008. Changes nothing. Treat the live database, not the
-- migration history, as the source of truth (tables may have been made by hand).

-- 1. RLS per table in public
select c.relname as table_name, c.relrowsecurity as rls_enabled, c.relforcerowsecurity as rls_forced
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind in ('r', 'p')
order by c.relrowsecurity, c.relname;

-- 2. Existing policies (public + storage)
select schemaname, tablename, policyname, cmd, roles, qual, with_check
from pg_policies where schemaname in ('public', 'storage')
order by schemaname, tablename, policyname;

-- 3. Table grants to API roles
select table_name, grantee, string_agg(privilege_type, ', ' order by privilege_type) as privileges
from information_schema.role_table_grants
where table_schema = 'public' and grantee in ('anon', 'authenticated')
group by table_name, grantee order by table_name, grantee;

-- 4. Column grants (profiles UPDATE restriction etc.)
select table_name, column_name, grantee, privilege_type
from information_schema.column_privileges
where table_schema = 'public' and grantee in ('anon', 'authenticated')
order by table_name, column_name;

-- 5. Views and security_invoker
select c.relname as view_name, c.reloptions
from pg_class c join pg_namespace n on n.oid = c.relnamespace
where n.nspname = 'public' and c.relkind = 'v';

-- 6. Functions: security definer and search_path (check handle_new_user body
--    before applying 005's search_path = pg_catalog to it).
--    Only plain functions and procedures: pg_get_functiondef() errors on
--    aggregates such as PostGIS st_extent when PostGIS lives in public.
select p.proname, p.prosecdef as security_definer, p.proconfig, pg_get_functiondef(p.oid) as definition
from pg_proc p join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public' and p.prokind in ('f', 'p') order by p.proname;

-- 7. Where PostGIS lives (005 pins shops_within_radius to search_path = public)
select extname, extnamespace::regnamespace as schema from pg_extension where extname = 'postgis';

-- 8. Indexes and constraints on google_reviews_cache, and duplicate shop_id rows
select indexname, indexdef from pg_indexes where tablename = 'google_reviews_cache';
select shop_id, count(*) from public.google_reviews_cache group by shop_id having count(*) > 1;

-- 9. Storage bucket settings
select id, public, file_size_limit, allowed_mime_types from storage.buckets;

-- 10. Migration history (may be empty if SQL was run by hand)
select version, name from supabase_migrations.schema_migrations order by version;
