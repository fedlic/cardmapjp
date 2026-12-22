import Link from 'next/link';
import { createPublicServerClient } from '@/lib/supabase/server';
import { REGION_CONFIGS, getRegionIds } from '@/lib/regions';
import { CARD_CLASS } from '@/components/ShopDetail/SectionHeading';

export const revalidate = 300;

interface RegionShopRow {
  region_id: string | null;
  name_en: string;
  google_rating: number | null;
  google_review_count: number | null;
}

interface RegionStats {
  count: number;
  top: { name_en: string; rating: number; reviews: number } | null;
  avgRating: number | null;
}

/** Active shops (aggregation columns only). Returns null on any failure. */
async function getActiveShopRows(): Promise<RegionShopRow[] | null> {
  try {
    const supabase = createPublicServerClient();
    const { data, error } = await supabase
      .from('shops_with_coords')
      .select('region_id, name_en, google_rating, google_review_count')
      .eq('is_active', true);
    if (error || !data) return null;
    return data as RegionShopRow[];
  } catch {
    return null;
  }
}

function computeStats(rows: RegionShopRow[], ids: Set<string>): RegionStats {
  let count = 0;
  let top: RegionStats['top'] = null;
  let ratingSum = 0;
  let ratedCount = 0;
  for (const row of rows) {
    if (!row.region_id || !ids.has(row.region_id)) continue;
    count += 1;
    if (row.google_rating != null) {
      ratingSum += row.google_rating;
      ratedCount += 1;
      const reviews = row.google_review_count ?? 0;
      if (
        !top ||
        reviews > top.reviews ||
        (reviews === top.reviews && row.google_rating > top.rating)
      ) {
        top = { name_en: row.name_en, rating: row.google_rating, reviews };
      }
    }
  }
  return {
    count,
    top,
    avgRating: ratedCount > 0 ? Math.round((ratingSum / ratedCount) * 10) / 10 : null,
  };
}

export default async function RegionsPage() {
  const rows = await getActiveShopRows();

  // Header totals: unchanged calculation (active shops with a region_id, and
  // the number of distinct region_ids that have shops).
  let totalShops = 0;
  let areaCount = 0;
  if (rows) {
    const counts = new Map<string, number>();
    for (const row of rows) {
      if (!row.region_id) continue;
      counts.set(row.region_id, (counts.get(row.region_id) ?? 0) + 1);
    }
    for (const n of counts.values()) {
      totalShops += n;
      if (n > 0) areaCount += 1;
    }
  }

  const regions = Object.values(REGION_CONFIGS)
    .map((config) => ({
      config,
      stats: rows ? computeStats(rows, new Set(getRegionIds(config))) : null,
    }))
    .sort((a, b) => (b.stats?.count ?? 0) - (a.stats?.count ?? 0));

  return (
    <div className="min-h-[calc(100vh-48px)] bg-[#FAFAF7]">
      <div className="max-w-3xl mx-auto px-4 pt-6 pb-10">
        <div className="mb-1 flex items-baseline justify-between gap-3">
          <h1 className="text-[20px] font-extrabold tracking-tight text-[#101014]">Regions</h1>
          <span className="shrink-0 text-[9px] font-extrabold tracking-[0.2em] text-[#B5B5BC]">AREAS</span>
        </div>
        <p className="mb-5 text-[13px] font-semibold text-[#8B8B93]">
          {rows
            ? `Explore Pokemon card shopping districts across Japan — ${totalShops} shops in ${areaCount} areas.`
            : 'Explore Pokemon card shopping districts across Japan.'}
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {regions.map(({ config, stats }) => (
            <div key={config.slug} className={`${CARD_CLASS} relative flex flex-col p-4`}>
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <h2 className="text-[17px] font-extrabold leading-snug text-[#101014] truncate">
                    {config.name_en}
                  </h2>
                  <p className="text-[12px] font-semibold text-[#8B8B93] truncate">
                    {config.name_jp} ・ {config.city}
                  </p>
                </div>
                {stats && stats.count > 0 && (
                  <span className="shrink-0 rounded-full bg-[#E3350D] px-2.5 py-0.5 text-[11.5px] font-extrabold text-white">
                    {stats.count}
                  </span>
                )}
              </div>

              {stats?.top && (
                <div className="mt-3 min-w-0">
                  <p className="text-[9px] font-extrabold tracking-[0.2em] text-[#B5B5BC]">
                    TOP RATED
                    {stats.avgRating != null && (
                      <span className="ml-2 tracking-normal text-[11px] font-semibold text-[#8B8B93]">
                        Avg ★ {stats.avgRating.toFixed(1)}
                      </span>
                    )}
                  </p>
                  <div className="mt-1 flex items-center gap-2 min-w-0">
                    <span className="min-w-0 truncate text-[12.5px] font-bold text-[#101014]">
                      {stats.top.name_en}
                    </span>
                    <span className="shrink-0 rounded-full bg-[#FFF3D1] px-2 py-0.5 text-[11.5px] font-extrabold text-[#8A6100]">
                      ★ {stats.top.rating}
                      {stats.top.reviews ? ` (${stats.top.reviews})` : ''}
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-auto flex items-center gap-4 pt-3">
                {/* The card itself leads to the area page (stretched link
                    below); "View on Map" is the secondary, map-scoped route
                    and must stay clickable above the overlay. */}
                <a
                  href={`/?region=${config.slug}`}
                  className="relative z-10 text-[13px] font-bold text-[#E3350D] hover:underline"
                >
                  View on Map
                </a>
                <span className="text-[13px] font-bold text-[#8B8B93]">Guide →</span>
              </div>
              <Link
                href={`/regions/${config.slug}`}
                aria-label={`${config.name_en} area page`}
                className="absolute inset-0 rounded-[inherit]"
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
