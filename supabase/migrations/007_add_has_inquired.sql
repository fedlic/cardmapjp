-- 007_add_has_inquired.sql
--
-- Adds shops.has_inquired: shops that contacted CardMapJP themselves
-- (listing / correction requests). Inquired shops get the GOLD ribbon and
-- lead the default "recommended" sort order.
--
-- NOTE (2026-12-23): as of the v5 launch the flag's source of truth is the
-- code-side list in src/lib/inquiries.ts, because production DB writes are
-- applied through a human-operated Supabase session. Apply this migration
-- in that session to move the flag into the DB; afterwards the
-- shops_with_coords view must expose the column (recreate the view if it
-- lists columns explicitly) before the code can read it and the code-side
-- list can be retired.

alter table public.shops
  add column if not exists has_inquired boolean not null default false;

comment on column public.shops.has_inquired is
  'Shop contacted CardMapJP itself (listing/correction request). GOLD ribbon + recommended-sort boost.';

-- Shops with a recorded inquiry as of 2026-12-23 (see src/lib/inquiries.ts
-- for the per-shop evidence notes).
update public.shops set has_inquired = true
where id in (
  '10000000-0000-0000-0000-000000000061', -- Cardon Akihabara Main Store (2026-11-16)
  'e5000000-0000-0000-0000-000000000288', -- T.C.G LOVE&Figure / TSUMIKI (2026-12-10)
  'e5000000-0000-0000-0000-000000000289', -- TCG LOUNGE / Multiple Co. (2026-12-11)
  'e5000000-0000-0000-0000-000000000290', -- TCG LOUNGE Annex Buyback Center / Multiple Co.
  'e5000000-0000-0000-0000-000000000291', -- Poketown / Multiple Co.
  'e5000000-0000-0000-0000-000000000292', -- Hobby Lounge / Multiple Co.
  'e5000000-0000-0000-0000-000000000293', -- TORECA OCTOPUS / Yamashiro Shoten (2026-12-19)
  'd1000000-0000-0000-0000-000000000103', -- Trading Card Shop LAMB Ikebukuro / Moinpros (2026-12-22)
  'e5000000-0000-0000-0000-000000000294', -- OneTies Akihabara / OneTies JAPAN (2026-12-22)
  'e5000000-0000-0000-0000-000000000165'  -- OneTies Kanazawa / OneTies JAPAN (2026-12-22)
);
