import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, MapPin } from 'lucide-react';
import { createPublicServerClient } from '@/lib/supabase/server';
import { REGION_CONFIGS, getRegionIds } from '@/lib/regions';
import { sortByWeightedRating } from '@/lib/rating';
import { hasInquired } from '@/lib/inquiries';
import ShopPhotoCard, { type PhotoCardShop } from '@/components/ShopPhotoCard';

export const revalidate = 3600;

const PAGE_URL = 'https://cardmapjp.vercel.app/en/english-friendly';
const DESCRIPTION =
  'Card shops in Japan with English-speaking staff, ranked by Google visitor ratings. Browse the top 5 and every English-friendly shop by area.';

export const metadata: Metadata = {
  title: 'English-Friendly Card Shops in Japan | CardMapJP',
  description: DESCRIPTION,
  alternates: { canonical: '/en/english-friendly' },
  openGraph: {
    title: 'English-Friendly Card Shops in Japan',
    description: DESCRIPTION,
    type: 'website',
    url: PAGE_URL,
  },
};

const SHOP_COLUMNS = [
  'id', 'name_en', 'name_jp', 'region_id',
  'google_place_id', 'google_rating', 'google_review_count',
  'english_staff', 'beginner_friendly',
  'sells_booster_box', 'sells_psa_graded', 'sells_vintage',
  'ai_summary', 'is_closed',
].join(',');

interface EnglishShopRow extends PhotoCardShop {
  region_id: string;
}

const CARD_CLASS =
  'rounded-[24px] border border-[#E3E9F2] bg-white shadow-[0_4px_16px_rgba(13,33,56,0.05)]';

export default async function EnglishFriendlyPage() {
  const supabase = createPublicServerClient();
  const { data } = await supabase
    .from('shops_with_coords')
    .select(SHOP_COLUMNS)
    .eq('is_active', true)
    .eq('english_staff', true);

  // Ranking stays pure weighted rating (that is this page's stated basis);
  // has_inquired is attached only so GOLD shops show their ribbon.
  const shops = sortByWeightedRating(
    ((data ?? []) as unknown as EnglishShopRow[]).map((s) => ({
      ...s,
      has_inquired: hasInquired(s.id),
    })),
  );
  const top5 = shops.filter((s) => s.google_rating != null).slice(0, 5);

  // Group by area config, biggest groups first. Shops whose region_id does
  // not belong to a known area config land in "Other areas".
  const configByRegionId = new Map<string, (typeof REGION_CONFIGS)[string]>();
  for (const cfg of Object.values(REGION_CONFIGS)) {
    for (const id of getRegionIds(cfg)) configByRegionId.set(id, cfg);
  }
  const groups = new Map<string, { name_en: string; name_jp: string; slug: string | null; shops: EnglishShopRow[] }>();
  for (const shop of shops) {
    const cfg = configByRegionId.get(shop.region_id);
    const key = cfg?.slug ?? 'other';
    if (!groups.has(key)) {
      groups.set(key, {
        name_en: cfg?.name_en ?? 'Other Areas',
        name_jp: cfg?.name_jp ?? 'その他',
        slug: cfg?.slug ?? null,
        shops: [],
      });
    }
    groups.get(key)!.shops.push(shop);
  }
  const areaGroups = [...groups.values()].sort((a, b) => b.shops.length - a.shops.length);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'English-Friendly Card Shops in Japan',
    numberOfItems: shops.length,
    itemListElement: shops.slice(0, 10).map((shop, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'Store', name: shop.name_en, url: `https://cardmapjp.vercel.app/shops/${shop.id}` },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-[calc(100vh-48px)] bg-[#F4F6FA]">
        <div className="mx-auto max-w-3xl px-4 pb-10 pt-4">
          {/* Hero */}
          <div className="overflow-hidden rounded-[24px] bg-[#0D2138] shadow-[0_12px_32px_rgba(13,33,56,0.25)]">
            <div className="p-5 sm:p-6">
              <Link href="/en" className="text-[12px] font-bold text-white/60 hover:text-white">
                &larr; English home
              </Link>
              <h1 className="mt-3 text-[28px] font-black leading-tight tracking-tight text-white">
                English-Friendly Card Shops in Japan
              </h1>
              <p className="mt-2 max-w-xl text-[13.5px] font-semibold leading-relaxed text-white/75">
                Shops with English-speaking staff, ranked by visitor ratings.{' '}
                {shops.length} shops across {areaGroups.length} areas report English-speaking staff.
              </p>
              <p className="mt-3 max-w-xl rounded-2xl bg-white/10 p-3.5 text-[12px] font-semibold leading-relaxed text-white/80">
                How this list works: a shop appears here because it reports having English-speaking
                staff, and the ranking uses its Google rating and review count. We have not
                independently tested each shop&apos;s English — service can vary by day and by
                who is on shift, so check the shop&apos;s own page before you go.
              </p>
              <Link
                href="/?en=1"
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#FF5A47] px-5 py-2.5 text-[13px] font-extrabold text-white transition hover:bg-[#FF6B57]"
              >
                <MapPin className="size-4" aria-hidden="true" />
                See them with the EN Staff filter
              </Link>
            </div>
          </div>

          {/* TOP 5 */}
          {top5.length > 0 && (
            <section className="mt-8">
              <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 className="text-[20px] font-black tracking-tight text-[#0D2138]">
                  Top 5 English-Friendly Shops
                </h2>
                <span className="shrink-0 text-[9px] font-extrabold tracking-[0.2em] text-[#9AA7B8]">TOP 5</span>
              </div>
              <div className="flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-hide sm:grid sm:grid-cols-3 sm:overflow-visible">
                {top5.map((shop, i) => (
                  <div key={shop.id} className="relative w-[228px] shrink-0 snap-start sm:w-auto">
                    <ShopPhotoCard shop={shop} eager={i < 2} />
                    <span
                      aria-label={`Rank ${i + 1}`}
                      className="absolute -right-1.5 -top-1.5 z-10 flex size-8 items-center justify-center rounded-full bg-[#0D2138] text-[15px] font-black text-[#FF6B57] ring-2 ring-white"
                    >
                      {i + 1}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* All shops by area */}
          <section className="mt-10">
            <div className="mb-3 flex items-baseline justify-between gap-3">
              <h2 className="text-[20px] font-black tracking-tight text-[#0D2138]">
                All {shops.length} Shops by Area
              </h2>
              <span className="shrink-0 text-[9px] font-extrabold tracking-[0.2em] text-[#9AA7B8]">BY AREA</span>
            </div>
            <div className="space-y-8">
              {areaGroups.map((group) => (
                <div key={group.name_en}>
                  <div className="mb-2.5 flex items-baseline gap-2">
                    <h3 className="text-[16px] font-extrabold text-[#0D2138]">
                      {group.name_en}
                      <span className="ml-1.5 text-[13px] font-bold text-[#7A8798]">{group.name_jp}</span>
                    </h3>
                    <span className="rounded-full bg-[#EAF0F7] px-2 py-0.5 text-[11px] font-extrabold text-[#5A6B80]">
                      {group.shops.length} shops
                    </span>
                    {group.slug && (
                      <Link
                        href={`/regions/${group.slug}`}
                        className="ml-auto flex items-center gap-1 text-xs font-extrabold text-[#FF5A47] hover:text-[#FF6B57]"
                      >
                        Area guide
                        <ArrowRight className="size-3.5" aria-hidden="true" />
                      </Link>
                    )}
                  </div>
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                    {group.shops.map((shop) => (
                      <ShopPhotoCard key={shop.id} shop={shop} />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </section>

          {/* Basis note */}
          <div className={`${CARD_CLASS} mt-10 p-5`}>
            <h2 className="text-[15px] font-extrabold text-[#0D2138]">About this ranking</h2>
            <p className="mt-2 text-[13px] leading-relaxed text-[#3D4F63]">
              Shops are included when their listing reports English-speaking staff, and ordered by a
              weighted rating that balances each shop&apos;s Google rating against its review count,
              so a 5.0 from a handful of reviews does not outrank a 4.6 from hundreds. Ratings are
              visitor impressions of the shop overall — not a measure of English ability.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
