import { Suspense } from 'react';
import type { Metadata } from 'next';
import { createPublicServerClient } from '@/lib/supabase/server';
import AppStoreCta from '@/components/AppStoreCta';
import {
  DiscordBanner,
  PartnersSection,
  ReleaseScheduleSection,
} from '@/components/HomeTopSections';
import ShopListClient from '@/components/ShopListClient';
import { sortByWeightedRating } from '@/lib/rating';
import type { Shop, ShopRow } from '@/types';

export const revalidate = 300;

const HOME_TITLE = 'Pokemon Card Shops in Japan | CardMapJP';

/** Active shop count and number of distinct areas. Returns null on any failure. */
async function getShopAndAreaCounts(): Promise<{ shops: number; areas: number } | null> {
  try {
    const supabase = createPublicServerClient();
    const { data, error } = await supabase
      .from('shops_with_coords')
      .select('region_id')
      .eq('is_active', true);
    if (error || !data) return null;
    const rows = data as { region_id: string | null }[];
    const areas = new Set(rows.map((r) => r.region_id).filter((id): id is string => !!id));
    return { shops: rows.length, areas: areas.size };
  } catch {
    return null;
  }
}

export async function generateMetadata(): Promise<Metadata> {
  const counts = await getShopAndAreaCounts();
  const description = counts
    ? `Find the best Pokemon card shops across Japan. Interactive map with ${counts.shops} shops in ${counts.areas} areas, English support info, directions, and visitor tips for foreign collectors.`
    : 'Find the best Pokemon card shops across Japan. Interactive map, English support info, directions, and visitor tips for foreign collectors.';

  return {
    title: HOME_TITLE,
    description,
    alternates: {
      canonical: '/',
    },
    openGraph: {
      title: HOME_TITLE,
      description,
      type: 'website',
      url: 'https://cardmapjp.vercel.app',
      images: [
        {
          url: '/og-image.png',
          width: 1200,
          height: 630,
          alt: 'CardMapJP — Pokemon Card Shop Finder in Japan',
        },
      ],
    },
  };
}

const SHOP_LIST_COLUMNS = [
  'id', 'name_jp', 'name_en', 'region_id',
  'address_en', 'lat', 'lng',
  'english_staff', 'beginner_friendly',
  'sells_singles', 'sells_booster_box', 'sells_psa_graded',
  'sells_oripa', 'sells_english_cards', 'sells_vintage',
  'google_rating', 'google_review_count',
  'open_hours',
  'is_active',
].join(',');

function rowToShop(row: ShopRow): Shop {
  return {
    ...row,
    location: { lat: row.lat, lng: row.lng },
  };
}

export default async function HomePage() {
  const supabase = createPublicServerClient();

  const { data, error } = await supabase
    .from('shops_with_coords')
    .select(SHOP_LIST_COLUMNS)
    .eq('is_active', true)
    .order('name_en');

  if (error || !data) {
    // Do NOT return an error UI here: with ISR (revalidate=300) a returned
    // page is cached as a successful render, so a transient Supabase failure
    // would replace the good homepage with a cached "Failed to load shops"
    // page until the next revalidation (observed 2026-12-22). Throwing
    // instead makes Next/Vercel keep serving the last good cached page
    // (stale-while-revalidate) and retry regeneration later.
    console.error('Failed to load shops:', error);
    throw error ?? new Error('Failed to load shops');
  }

  // Order by Bayesian-weighted rating so a 5.0 with 2 reviews doesn't outrank a 4.6 with 300.
  const shops = sortByWeightedRating((data as unknown as ShopRow[]).map(rowToShop));

  return (
    <>
      {/* Layout (2026-12-23): the top page starts WITHOUT the map — search,
          filters, areas, then the shop list (HappyCow's homepage has no map
          either; nationwide pins were too dense to read). The map opens
          on-demand via 「地図で見る」 in ShopListClient. Promotional sections
          (Discord, partners, releases, app) live below the shop list. */}
      <Suspense fallback={
        <div className="px-4 py-6 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-[10px] h-24 animate-pulse" />
          ))}
        </div>
      }>
        <ShopListClient shops={shops} />
      </Suspense>
      <DiscordBanner />
      <PartnersSection />
      <ReleaseScheduleSection />
      <AppStoreCta />
    </>
  );
}
