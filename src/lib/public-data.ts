import { unstable_cache } from 'next/cache';
import { createPublicServerClient } from '@/lib/supabase/server';
import {
  ALL_REGION_SLUGS,
  REGION_CONFIGS,
  getRegionConfig,
  getRegionIds,
  type RegionConfig,
} from '@/lib/regions';
import type { OpenHours, ShopRow } from '@/types';

/**
 * Public data layer for AI agents and third-party readers.
 *
 * Everything in this module is built only from fields that are already
 * shown on the public shop pages — no internal columns, no credentials,
 * no user data. It backs the public JSON API (/api/public/*), the MCP
 * server (/api/mcp) and the agent-readable text files (/llms.txt,
 * /llms-full.txt, /md/*) so all of them serve the same numbers.
 */

export const BASE_URL = 'https://cardmapjp.vercel.app';

/** DB region_id -> area slug (primary ids and merged alias ids). */
const REGION_ID_TO_SLUG: Record<string, string> = (() => {
  const map: Record<string, string> = {};
  for (const config of Object.values(REGION_CONFIGS)) {
    for (const id of getRegionIds(config)) map[id] = config.slug;
  }
  return map;
})();

export function regionSlugForId(regionId: string): string | null {
  return REGION_ID_TO_SLUG[regionId] ?? null;
}

export interface PublicShop {
  id: string;
  name_en: string;
  name_jp: string;
  region: string | null;
  region_name: string | null;
  prefecture: string | null;
  address_en: string;
  address_jp: string | null;
  floor_label: string | null;
  lat: number;
  lng: number;
  google_rating: number | null;
  google_review_count: number | null;
  english_staff: boolean;
  beginner_friendly: boolean;
  sells: {
    singles: boolean;
    booster_box: boolean;
    sealed_pack: boolean;
    psa_graded: boolean;
    raw_rare: boolean;
    oripa: boolean;
    english_cards: boolean;
    vintage: boolean;
  };
  open_hours: OpenHours | null;
  phone: string | null;
  website_url: string | null;
  twitter_url: string | null;
  instagram_url: string | null;
  photo_url: string | null;
  url: string;
}

export interface PublicShopDetail extends PublicShop {
  summary: string | null;
  visitor_tips: string | null;
  payment_methods: string[];
  english_staff_days: string | null;
  atm_nearby: boolean;
}

export interface PublicRegion {
  slug: string;
  name_en: string;
  name_jp: string;
  city: string;
  prefecture: string;
  shop_count: number;
  english_staff_count: number;
  center: { lat: number; lng: number };
  url: string;
}

const LIST_COLUMNS = [
  'id', 'name_jp', 'name_en', 'region_id', 'floor_label',
  'address_jp', 'address_en', 'lat', 'lng',
  'google_place_id', 'google_rating', 'google_review_count',
  'phone', 'website_url', 'twitter_handle', 'instagram_handle',
  'open_hours', 'english_staff', 'beginner_friendly',
  'sells_singles', 'sells_booster_box', 'sells_sealed_pack',
  'sells_psa_graded', 'sells_raw_rare', 'sells_oripa',
  'sells_english_cards', 'sells_vintage',
].join(',');

type ListRow = Pick<
  ShopRow,
  | 'id' | 'name_jp' | 'name_en' | 'region_id' | 'floor_label'
  | 'address_jp' | 'address_en' | 'lat' | 'lng'
  | 'google_place_id' | 'google_rating' | 'google_review_count'
  | 'phone' | 'website_url' | 'twitter_handle' | 'instagram_handle'
  | 'open_hours' | 'english_staff' | 'beginner_friendly'
  | 'sells_singles' | 'sells_booster_box' | 'sells_sealed_pack'
  | 'sells_psa_graded' | 'sells_raw_rare' | 'sells_oripa'
  | 'sells_english_cards' | 'sells_vintage'
>;

function toPublicShop(row: ListRow): PublicShop {
  const slug = regionSlugForId(row.region_id);
  const config = slug ? getRegionConfig(slug) : undefined;
  return {
    id: row.id,
    name_en: row.name_en,
    name_jp: row.name_jp,
    region: slug,
    region_name: config?.name_en ?? null,
    prefecture: config?.prefecture ?? null,
    address_en: row.address_en,
    address_jp: row.address_jp,
    floor_label: row.floor_label,
    lat: row.lat,
    lng: row.lng,
    google_rating: row.google_rating,
    google_review_count: row.google_review_count,
    english_staff: row.english_staff,
    beginner_friendly: row.beginner_friendly,
    sells: {
      singles: row.sells_singles,
      booster_box: row.sells_booster_box,
      sealed_pack: row.sells_sealed_pack,
      psa_graded: row.sells_psa_graded,
      raw_rare: row.sells_raw_rare,
      oripa: row.sells_oripa,
      english_cards: row.sells_english_cards,
      vintage: row.sells_vintage,
    },
    open_hours: row.open_hours,
    phone: row.phone,
    website_url: row.website_url,
    twitter_url: row.twitter_handle
      ? `https://x.com/${row.twitter_handle.replace(/^@/, '')}`
      : null,
    instagram_url: row.instagram_handle
      ? `https://www.instagram.com/${row.instagram_handle.replace(/^@/, '')}`
      : null,
    photo_url: row.google_place_id ? `${BASE_URL}/api/shop-photo/${row.id}` : null,
    url: `${BASE_URL}/shops/${row.id}`,
  };
}

async function fetchAllShopRows(): Promise<ListRow[]> {
  const supabase = createPublicServerClient();
  const { data, error } = await supabase
    .from('shops_with_coords')
    .select(LIST_COLUMNS)
    .eq('is_active', true)
    .order('name_en');
  if (error) throw error;
  return (data ?? []) as unknown as ListRow[];
}

/** All active shops as public objects, cached server-side for 1 hour. */
export const getAllPublicShops = unstable_cache(
  async (): Promise<PublicShop[]> => {
    const rows = await fetchAllShopRows();
    return rows.map(toPublicShop);
  },
  ['public-data:all-shops'],
  { revalidate: 3600 },
);

export interface ShopSearchFilters {
  query?: string;
  region?: string;
  english_staff?: boolean;
  beginner_friendly?: boolean;
  sells_vintage?: boolean;
  sells_psa_graded?: boolean;
  sells_booster_box?: boolean;
  sells_singles?: boolean;
  sells_english_cards?: boolean;
  min_rating?: number;
  limit?: number;
  offset?: number;
}

export async function searchPublicShops(
  filters: ShopSearchFilters,
): Promise<{ total: number; shops: PublicShop[] }> {
  const all = await getAllPublicShops();
  let list = all;

  if (filters.region) {
    list = list.filter((s) => s.region === filters.region);
  }
  if (filters.english_staff) list = list.filter((s) => s.english_staff);
  if (filters.beginner_friendly) list = list.filter((s) => s.beginner_friendly);
  if (filters.sells_vintage) list = list.filter((s) => s.sells.vintage);
  if (filters.sells_psa_graded) list = list.filter((s) => s.sells.psa_graded);
  if (filters.sells_booster_box) list = list.filter((s) => s.sells.booster_box);
  if (filters.sells_singles) list = list.filter((s) => s.sells.singles);
  if (filters.sells_english_cards) list = list.filter((s) => s.sells.english_cards);
  if (filters.min_rating != null) {
    list = list.filter((s) => (s.google_rating ?? 0) >= filters.min_rating!);
  }
  if (filters.query) {
    const q = filters.query.toLowerCase();
    list = list.filter(
      (s) =>
        s.name_en.toLowerCase().includes(q) ||
        s.name_jp.toLowerCase().includes(q) ||
        s.address_en.toLowerCase().includes(q) ||
        (s.address_jp ?? '').toLowerCase().includes(q),
    );
  }

  const total = list.length;
  const offset = Math.max(0, filters.offset ?? 0);
  const limit = Math.min(200, Math.max(1, filters.limit ?? 50));
  return { total, shops: list.slice(offset, offset + limit) };
}

export async function getPublicShopDetail(
  id: string,
): Promise<PublicShopDetail | null> {
  const supabase = createPublicServerClient();
  const { data, error } = await supabase
    .from('shops_with_coords')
    .select('*')
    .eq('id', id)
    .eq('is_active', true)
    .single();
  if (error || !data) return null;
  const row = data as ShopRow;
  const base = toPublicShop(row);
  return {
    ...base,
    summary: row.ai_summary,
    visitor_tips: row.visitor_tips,
    payment_methods: row.payment_methods ?? [],
    english_staff_days: row.english_staff_days,
    atm_nearby: row.atm_nearby,
  };
}

export async function getPublicRegions(): Promise<PublicRegion[]> {
  const shops = await getAllPublicShops();
  return ALL_REGION_SLUGS.map((slug) => {
    const config = getRegionConfig(slug) as RegionConfig;
    const inRegion = shops.filter((s) => s.region === slug);
    return {
      slug,
      name_en: config.name_en,
      name_jp: config.name_jp,
      city: config.city,
      prefecture: config.prefecture,
      shop_count: inRegion.length,
      english_staff_count: inRegion.filter((s) => s.english_staff).length,
      center: config.center,
      url: `${BASE_URL}/regions/${slug}`,
    };
  }).sort((a, b) => b.shop_count - a.shop_count);
}

export interface SiteStats {
  totalShops: number;
  totalRegions: number;
  englishStaffShops: number;
  vintageShops: number;
  regionCounts: Record<string, number>;
}

export async function getSiteStats(): Promise<SiteStats> {
  const shops = await getAllPublicShops();
  const regionCounts: Record<string, number> = {};
  for (const shop of shops) {
    if (shop.region) regionCounts[shop.region] = (regionCounts[shop.region] ?? 0) + 1;
  }
  return {
    totalShops: shops.length,
    totalRegions: ALL_REGION_SLUGS.length,
    englishStaffShops: shops.filter((s) => s.english_staff).length,
    vintageShops: shops.filter((s) => s.sells.vintage).length,
    regionCounts,
  };
}
