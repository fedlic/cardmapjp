import { createPublicServerClient } from '@/lib/supabase/server';
import { REGION_CONFIGS } from '@/lib/regions';

export const revalidate = 300;

interface RegionItem {
  name: string;
  slug: string;
  city: string;
  status: 'live' | 'coming';
  hasLandingPage?: boolean;
}

// Editorial info only. Shop counts come from the DB (see getShopCountsByRegion).
const REGIONS: RegionItem[] = [
  { name: 'Akihabara', slug: 'akihabara', city: 'Tokyo', status: 'live', hasLandingPage: true },
  { name: 'Ikebukuro', slug: 'ikebukuro', city: 'Tokyo', status: 'live' },
  { name: 'Shibuya', slug: 'shibuya', city: 'Tokyo', status: 'live' },
  { name: 'Shinjuku', slug: 'shinjuku', city: 'Tokyo', status: 'live' },
  { name: 'Nakano', slug: 'nakano', city: 'Tokyo', status: 'live' },
  { name: 'Tachikawa', slug: 'tachikawa', city: 'Tokyo', status: 'live' },
  { name: 'Machida', slug: 'machida', city: 'Tokyo', status: 'live' },
  { name: 'Yokohama', slug: 'yokohama', city: 'Kanagawa', status: 'live' },
  { name: 'Omiya', slug: 'omiya', city: 'Saitama', status: 'live' },
  { name: 'Chiba', slug: 'chiba', city: 'Chiba', status: 'live' },
  { name: 'Nipponbashi', slug: 'nipponbashi', city: 'Osaka', status: 'live', hasLandingPage: true },
  { name: 'Teramachi / Kawaramachi', slug: 'kyoto', city: 'Kyoto', status: 'live' },
  { name: 'Sannomiya', slug: 'kobe', city: 'Kobe', status: 'live' },
  { name: 'Osu', slug: 'osu', city: 'Nagoya', status: 'live', hasLandingPage: true },
  { name: 'Niigata', slug: 'niigata', city: 'Niigata', status: 'live' },
  { name: 'Kanazawa', slug: 'kanazawa', city: 'Kanazawa', status: 'live' },
  { name: 'Tenjin / Hakata', slug: 'tenjin-hakata', city: 'Fukuoka', status: 'live', hasLandingPage: true },
  { name: 'Kumamoto', slug: 'kumamoto', city: 'Kumamoto', status: 'live' },
  { name: 'Naha', slug: 'naha', city: 'Okinawa', status: 'live' },
  { name: 'Hiroshima', slug: 'hiroshima', city: 'Hiroshima', status: 'live' },
  { name: 'Okayama', slug: 'okayama', city: 'Okayama', status: 'live' },
  { name: 'Sapporo', slug: 'sapporo', city: 'Hokkaido', status: 'live' },
  { name: 'Sendai', slug: 'sendai', city: 'Miyagi', status: 'live' },
];

/** Active shop count per region_id. Returns null on any failure. */
async function getShopCountsByRegion(): Promise<Map<string, number> | null> {
  try {
    const supabase = createPublicServerClient();
    const { data, error } = await supabase
      .from('shops_with_coords')
      .select('region_id')
      .eq('is_active', true);
    if (error || !data) return null;
    const counts = new Map<string, number>();
    for (const row of data as { region_id: string | null }[]) {
      if (!row.region_id) continue;
      counts.set(row.region_id, (counts.get(row.region_id) ?? 0) + 1);
    }
    return counts;
  } catch {
    return null;
  }
}

export default async function RegionsPage() {
  const counts = await getShopCountsByRegion();
  const countFor = (slug: string): number | undefined => {
    if (!counts) return undefined;
    const regionId = REGION_CONFIGS[slug]?.region_id;
    return regionId ? counts.get(regionId) ?? 0 : undefined;
  };

  let totalShops = 0;
  let areaCount = 0;
  if (counts) {
    for (const n of counts.values()) {
      totalShops += n;
      if (n > 0) areaCount += 1;
    }
  }

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Regions</h1>
      <p className="text-gray-500 mb-6">
        {counts
          ? `Explore Pokemon card shopping districts across Japan — ${totalShops} shops in ${areaCount} areas.`
          : 'Explore Pokemon card shopping districts across Japan.'}
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {REGIONS.map((r) => ({ ...r, shops: countFor(r.slug) })).map((region) => (
          <div
            key={region.slug}
            className={`bg-white rounded-lg border p-4 shadow-sm ${
              region.status === 'live' ? 'border-gray-200' : 'border-gray-100 opacity-60'
            }`}
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="font-semibold text-gray-900">{region.name}</h2>
                <p className="text-sm text-gray-400">{region.city}</p>
              </div>
              {region.status === 'live' && region.shops != null && region.shops > 0 && (
                <span className="text-xs font-medium bg-[#E3350D] text-white rounded-full px-2.5 py-0.5">
                  {region.shops}
                </span>
              )}
            </div>
            {region.status === 'live' && (
              <div className="flex items-center gap-3 mt-3">
                <a href={`/?region=${region.slug}`} className="text-sm text-[#E3350D] hover:underline font-medium">
                  View on Map
                </a>
                {region.hasLandingPage && (
                  <a href={`/regions/${region.slug}`} className="text-sm text-gray-400 hover:text-gray-600">
                    Guide
                  </a>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
