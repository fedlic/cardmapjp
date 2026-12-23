-- 009_view_include_is_closed.sql
--
-- Shops.is_closed exists on the table (migration 003) but the
-- shops_with_coords view was created in migration 002 with `select s.*`,
-- which Postgres expanded at creation time — so the view does NOT expose
-- is_closed (or any column added to shops after 002). Selecting it from
-- the app fails with 42703 "column shops_with_coords.is_closed does not
-- exist" and breaks the production build (observed 2026-12-23, PR #40).
--
-- This migration recreates the view with the original column list kept
-- in the original order (CREATE OR REPLACE VIEW may only APPEND new
-- columns), with is_closed appended at the end.
--
-- Applied 2026-12-23 (14:48-14:50 JST) in the production Supabase SQL
-- Editor; verified: the view returns is_closed (528 rows, 0 closed).
-- The app added 'is_closed' back to the column lists in
-- src/app/page.tsx, src/app/regions/[slug]/page.tsx and
-- src/app/en/english-friendly/page.tsx (plus src/app/api/shops/route.ts)
-- to restore closed-shop styling and the closed-last sort on those
-- pages (detail pages already read is_closed via select('*') on
-- shops_with_coords, so they receive the real value from this view).

create or replace view public.shops_with_coords as
select
  s.id, s.name_jp, s.name_en, s.region_id, s.building_id,
  s.floor, s.floor_label, s.address_jp, s.address_en, s.location,
  s.google_place_id, s.phone, s.website_url, s.twitter_handle,
  s.instagram_handle, s.open_hours, s.english_staff, s.english_staff_days,
  s.payment_methods, s.atm_nearby, s.atm_note, s.beginner_friendly,
  s.sells_singles, s.sells_booster_box, s.sells_sealed_pack,
  s.sells_psa_graded, s.sells_raw_rare, s.sells_oripa,
  s.sells_english_cards, s.sells_vintage, s.ai_summary,
  s.ai_summary_updated_at, s.visitor_tips, s.rating_avg, s.review_count,
  s.google_rating, s.google_review_count, s.is_active, s.created_at,
  s.updated_at,
  ST_Y(s.location::geometry) as lat,
  ST_X(s.location::geometry) as lng,
  s.is_closed
from public.shops s;

-- Recreate resets view options; restore the migration-005 hardening.
alter view public.shops_with_coords set (security_invoker = true);
