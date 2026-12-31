import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin, Star } from 'lucide-react';
import AppStoreBanner from '@/components/AppStoreBanner';
import AdBanner from '@/components/AdBanner';
import { createServerClient } from '@/lib/supabase/server';
import { ALL_CITY_SEO_SLUGS, getCityRegions, getCitySeoConfig } from '@/lib/city-seo';
import type { ShopRow } from '@/types';

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ city: string }>;
}

const SHOP_COLUMNS = [
  'id', 'name_en', 'name_jp', 'region_id', 'address_en',
  'google_rating', 'google_review_count',
  'english_staff', 'beginner_friendly',
  'sells_singles', 'sells_booster_box', 'sells_psa_graded',
  'sells_oripa', 'sells_english_cards', 'sells_vintage',
  'ai_summary',
].join(',');

export function generateStaticParams() {
  return ALL_CITY_SEO_SLUGS.map((city) => ({ city }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { city } = await params;
  const config = getCitySeoConfig(city);
  if (!config) return { title: 'City Not Found' };

  return {
    title: config.title,
    description: config.description,
    alternates: { canonical: `/pokemon-card-shops/${city}` },
    openGraph: {
      title: config.title.replace(' | CardMapJP', ''),
      description: config.description,
      type: 'website',
      url: `https://cardmapjp.vercel.app/pokemon-card-shops/${city}`,
    },
  };
}

export default async function CitySeoPage({ params }: PageProps) {
  const { city } = await params;
  const config = getCitySeoConfig(city);
  if (!config) notFound();

  const regions = getCityRegions(config);
  const regionIds = regions.map((region) => region.region_id);

  const supabase = createServerClient();
  const { data } = await supabase
    .from('shops_with_coords')
    .select(SHOP_COLUMNS)
    .in('region_id', regionIds)
    .eq('is_active', true)
    .order('google_rating', { ascending: false, nullsFirst: false });

  const shops = (data ?? []) as unknown as ShopRow[];
  const englishShops = shops.filter((shop) => shop.english_staff);
  const boosterBoxShops = shops.filter((shop) => shop.sells_booster_box);
  const gradedShops = shops.filter((shop) => shop.sells_psa_graded);
  const topShops = shops.filter((shop) => shop.google_rating).slice(0, 8);

  const regionStats = regions.map((region) => {
    const regionShops = shops.filter((shop) => shop.region_id === region.region_id);
    return {
      region,
      shops: regionShops,
      englishCount: regionShops.filter((shop) => shop.english_staff).length,
      topRatedCount: regionShops.filter((shop) => shop.google_rating && shop.google_rating >= 4.5).length,
    };
  });

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: config.h1,
    numberOfItems: shops.length,
    itemListElement: topShops.map((shop, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      item: {
        '@type': 'Store',
        name: shop.name_en,
        url: `https://cardmapjp.vercel.app/shops/${shop.id}`,
      },
    })),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <AppStoreBanner />
      <div className="bg-white">
        <section className="border-b border-gray-200 bg-[#E3350D] text-white">
          <div className="mx-auto max-w-6xl px-4 py-9">
            <Link href="/regions" className="text-sm font-medium text-white/75 hover:text-white">
              All regions
            </Link>
            <div className="mt-4 max-w-3xl">
              <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">{config.h1}</h1>
              <p className="mt-3 text-lg text-white/85">{config.subtitle}</p>
            </div>
            <div className="mt-5 flex flex-wrap gap-2 text-sm">
              <span className="rounded-md bg-white/15 px-3 py-1.5">{shops.length} shops</span>
              <span className="rounded-md bg-white/15 px-3 py-1.5">{regions.length} areas</span>
              <span className="rounded-md bg-white/15 px-3 py-1.5">{englishShops.length} English staff</span>
            </div>
            <Link
              href={city === 'japan' ? '/' : `/?region=${regions[0]?.slug ?? ''}`}
              className="mt-5 inline-flex items-center gap-2 rounded-md bg-white px-5 py-2.5 text-sm font-semibold text-[#E3350D] transition hover:bg-white/90"
            >
              <MapPin className="size-4" aria-hidden="true" />
              Open Interactive Map
            </Link>
          </div>
        </section>

        <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 lg:grid-cols-[1fr_320px]">
          <main>
            <article className="prose prose-sm max-w-none">
              {config.intro.map((paragraph) => (
                <p key={paragraph} className="text-gray-600">{paragraph}</p>
              ))}

              <h2 className="text-xl font-bold text-gray-900">Best Areas for Pokemon Cards in {config.name}</h2>
            </article>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              {regionStats.map(({ region, shops: regionShops, englishCount, topRatedCount }) => (
                <Link
                  key={region.slug}
                  href={`/regions/${region.slug}`}
                  className="rounded-lg border border-gray-200 bg-white p-4 shadow-sm transition hover:border-[#E3350D] hover:shadow-md"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-semibold text-gray-900">{region.name_en}</h3>
                      <p className="text-sm text-gray-500">{region.city}, {region.prefecture}</p>
                    </div>
                    <span className="rounded-md bg-[#E3350D] px-2.5 py-1 text-xs font-semibold text-white">
                      {regionShops.length}
                    </span>
                  </div>
                  <p className="mt-3 line-clamp-2 text-sm text-gray-600">{region.hero_subtitle}</p>
                  <div className="mt-3 flex flex-wrap gap-1.5 text-[11px] font-medium">
                    <span className="rounded bg-[#DBEAFE] px-2 py-0.5 text-[#1D4ED8]">{englishCount} EN Staff</span>
                    <span className="rounded bg-[#FEF3C7] px-2 py-0.5 text-[#92400E]">{topRatedCount} Top Rated</span>
                  </div>
                </Link>
              ))}
            </div>

            <section className="mt-8">
              <h2 className="text-xl font-bold text-gray-900">What You Can Find</h2>
              <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
                {[
                  { label: 'Booster Boxes', count: boosterBoxShops.length },
                  { label: 'Singles', count: shops.filter((shop) => shop.sells_singles).length },
                  { label: 'PSA Graded', count: gradedShops.length },
                  { label: 'English Cards', count: shops.filter((shop) => shop.sells_english_cards).length },
                ].map((item) => (
                  <div key={item.label} className="rounded-lg bg-gray-50 p-4 text-center">
                    <p className="text-2xl font-bold text-[#E3350D]">{item.count}</p>
                    <p className="text-xs text-gray-500">{item.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || '3579353861'} format="auto" className="my-8" />

            <section>
              <h2 className="text-xl font-bold text-gray-900">Top Rated Shops</h2>
              <div className="mt-4 space-y-3">
                {topShops.map((shop, index) => (
                  <Link
                    key={shop.id}
                    href={`/shops/${shop.id}`}
                    className="block rounded-lg border border-gray-100 bg-white p-4 shadow-sm transition hover:shadow-md"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-gray-300">#{index + 1}</span>
                          <h3 className="truncate text-sm font-semibold text-gray-900">{shop.name_en}</h3>
                        </div>
                        <p className="ml-6 truncate text-xs text-gray-400">{shop.name_jp} · {shop.address_en}</p>
                      </div>
                      {shop.google_rating && (
                        <div className="flex shrink-0 items-center gap-1 text-sm">
                          <Star className="size-4 fill-[#FFCB05] text-[#FFCB05]" aria-hidden="true" />
                          <span className="font-semibold text-gray-900">{shop.google_rating}</span>
                        </div>
                      )}
                    </div>
                    {shop.ai_summary && (
                      <p className="ml-6 mt-2 line-clamp-2 text-xs text-gray-500">{shop.ai_summary}</p>
                    )}
                  </Link>
                ))}
              </div>
            </section>
          </main>

          <aside className="space-y-5">
            <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
              <h2 className="font-semibold text-gray-900">Visitor Tips</h2>
              <ul className="mt-3 space-y-2 text-sm text-gray-600">
                {config.tips.map((tip) => (
                  <li key={tip} className="border-l-2 border-[#E3350D] pl-3">{tip}</li>
                ))}
              </ul>
            </div>
            <div className="rounded-lg border border-gray-200 bg-white p-4">
              <h2 className="font-semibold text-gray-900">Related City Guides</h2>
              <div className="mt-3 flex flex-col gap-2 text-sm">
                {ALL_CITY_SEO_SLUGS
                  .filter((slug) => slug !== city)
                  .slice(0, 7)
                  .map((slug) => {
                    const related = getCitySeoConfig(slug);
                    if (!related) return null;
                    return (
                      <Link key={slug} href={`/pokemon-card-shops/${slug}`} className="text-[#E3350D] hover:underline">
                        {related.name}
                      </Link>
                    );
                  })}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  );
}
