import { Suspense } from 'react';
import type { Metadata } from 'next';
import { createPublicServerClient } from '@/lib/supabase/server';
import { getBlogPosts } from '@/lib/blog';
import AppStoreCta from '@/components/AppStoreCta';
import {
  DiscordBanner,
  PartnersSection,
  ReleaseScheduleSection,
  TravelEssentialsSection,
} from '@/components/HomeTopSections';
import {
  AreaPhotoCards,
  EnglishFriendlySection,
  GuidesSection,
  TopRatedCarousel,
  VintageSection,
  type AreaSummary,
  type BlogCardPost,
} from '@/components/HomeDiscovery';
import ShopListClient from '@/components/ShopListClient';
import AdBanner from '@/components/AdBanner';
import SeasonalBanner from '@/components/SeasonalBanner';
import { sortByRecommended, sortByWeightedRating } from '@/lib/rating';
import { hasInquired } from '@/lib/inquiries';
import { REGION_CONFIGS, getRegionIds } from '@/lib/regions';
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
  // address_jp feeds Japanese address search (shopMatchesSearch) and
  // is_closed drives the closed-shop styling / closed-last sort in the
  // list — both were missing, so address search silently matched
  // nothing and closed shops rendered as normal (found 2026-12-23).
  // is_closed is exposed by the view since migration 009 (applied
  // 2026-12-23); before that, selecting it failed with 42703.
  'address_jp', 'address_en', 'lat', 'lng', 'is_closed',
  'google_place_id',
  'english_staff', 'beginner_friendly',
  'sells_singles', 'sells_booster_box', 'sells_psa_graded',
  'sells_oripa', 'sells_english_cards', 'sells_vintage',
  'google_rating', 'google_review_count',
  'open_hours', 'ai_summary',
  'is_active',
].join(',');

function rowToShop(row: ShopRow): Shop {
  return {
    ...row,
    location: { lat: row.lat, lng: row.lng },
    has_inquired: hasInquired(row.id),
  };
}

/**
 * Latest blog columns for the guides section, in English where a
 * translation exists (the top page is the English default surface).
 * Returns [] on any failure.
 */
async function getBlogCardPosts(): Promise<BlogCardPost[]> {
  const posts = await getBlogPosts({ limit: 6 });
  return posts.map((post) => ({
    slug: post.slug,
    title: post.title_en ?? post.title,
    description: post.description_en ?? post.description,
    tags: post.tags,
    published_at: post.published_at,
  }));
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

  // Default list order is "recommended" (おすすめ順): shops that contacted
  // CardMapJP themselves (GOLD) first, then Bayesian-weighted rating so a
  // 5.0 with 2 reviews doesn't outrank a 4.6 with 300.
  const shops = sortByRecommended((data as unknown as ShopRow[]).map(rowToShop));

  // HappyCow-style discovery sections (v4). Top Rated = the head of the
  // weighted-rating order (NOT the recommended order — the carousel is
  // labelled Top Rated); area cards use each area's top shop photo as
  // the representative image. Both derive from the rows already fetched.
  const byRating = sortByWeightedRating(shops);
  const topRated = byRating.filter((s) => s.google_rating != null).slice(0, 12);
  const areaSummaries: AreaSummary[] = Object.values(REGION_CONFIGS)
    .map((cfg) => {
      const ids = new Set(getRegionIds(cfg));
      const inArea = byRating.filter((s) => ids.has(s.region_id));
      const rep = inArea.find((s) => s.google_place_id) ?? inArea[0] ?? null;
      return {
        slug: cfg.slug,
        name_en: cfg.name_en,
        name_jp: cfg.name_jp,
        count: inArea.length,
        repShop: rep ? { id: rep.id, google_place_id: rep.google_place_id } : null,
      };
    })
    .filter((a) => a.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 8);

  // English-friendly feature: shops that report English-speaking staff,
  // TOP 5 by the same weighted-rating order. The flag + Google ratings are
  // the basis — the section copy says exactly that.
  const englishShops = byRating.filter((s) => s.english_staff);
  const englishTop5 = englishShops.filter((s) => s.google_rating != null).slice(0, 5);

  // Vintage & Promo feature: shops flagged sells_vintage, weighted order.
  const vintageShops = byRating.filter((s) => s.sells_vintage);
  const vintageTop = vintageShops.filter((s) => s.google_rating != null).slice(0, 8);

  // Blog columns for the guides section. Non-critical: any failure just
  // hides the section (unlike the shop query above, which must throw so a
  // transient outage never gets cached as the homepage).
  const blogPosts = await getBlogCardPosts();

  return (
    <>
      {/* Layout (2026-12-23): the top page starts WITHOUT the map — search,
          filters, areas, then the shop list (HappyCow's homepage has no map
          either; nationwide pins were too dense to read). The map opens
          on-demand via "View Map" in ShopListClient. v4 adds HappyCow-style
          discovery sections (Top Rated photo carousel, area photo cards)
          inside the list column, and a guides/columns section below the
          list. Promotional sections (Discord, partners, releases, app)
          stay below everything. */}
      <Suspense fallback={
        <div className="px-4 py-6 space-y-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="bg-gray-100 rounded-[10px] h-24 animate-pulse" />
          ))}
        </div>
      }>
        <ShopListClient
          shops={shops}
          seasonalSlot={<SeasonalBanner />}
          topRatedSlot={<TopRatedCarousel shops={topRated} />}
          areaSlot={<AreaPhotoCards areas={areaSummaries} />}
        />
      </Suspense>
      {/* Single AdSense slot below the shop list (2026-12-26, PON test).
          Never inside the list: unfilled in-feed units left ~400px blanks
          (removed 2026-12-23, PR #38). The global unfilled-collapse CSS in
          globals.css applies here too. Reuses the region-page unit until a
          dedicated home unit is created; NEXT_PUBLIC_ADSENSE_SLOT_HOME
          overrides it. */}
      <div className="px-4">
        <div className="mx-auto max-w-6xl">
          <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_HOME || "3579353861"} format="auto" className="my-8" />
        </div>
      </div>
      <VintageSection shops={vintageTop} totalCount={vintageShops.length} />
      <EnglishFriendlySection shops={englishTop5} totalCount={englishShops.length} />
      <GuidesSection posts={blogPosts} />
      {/* Travel Essentials (eSIM affiliate slot): renders nothing unless
          NEXT_PUBLIC_ESIM_ENABLED=true — production stays hidden while the
          A8.net sub-site review is pending. See src/lib/esim.ts. */}
      <TravelEssentialsSection />
      <DiscordBanner />
      <PartnersSection />
      <ReleaseScheduleSection />
      <AppStoreCta />
    </>
  );
}
