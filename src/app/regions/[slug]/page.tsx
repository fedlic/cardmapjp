import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { createPublicServerClient } from '@/lib/supabase/server';
import { ALL_REGION_SLUGS, getRegionConfig, getRegionIds } from '@/lib/regions';
import { sortByWeightedRating } from '@/lib/rating';
import AdBanner from '@/components/AdBanner';
import SectionHeading, { CARD_CLASS } from '@/components/ShopDetail/SectionHeading';
import type { ShopRow } from '@/types';

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export function generateStaticParams() {
  return ALL_REGION_SLUGS.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const config = getRegionConfig(slug);
  if (!config) return { title: 'Region Not Found' };
  return {
    title: config.meta_title,
    description: config.meta_description,
    alternates: { canonical: `/regions/${slug}` },
    openGraph: {
      title: config.meta_title.replace(' | CardMapJP', ''),
      description: config.og_description,
      type: 'website',
      url: `https://cardmapjp.vercel.app/regions/${slug}`,
    },
  };
}

const SHOP_COLUMNS = [
  'id', 'name_en', 'name_jp', 'address_en',
  'google_rating', 'google_review_count',
  'english_staff', 'beginner_friendly',
  'sells_singles', 'sells_booster_box', 'sells_psa_graded',
  'sells_oripa', 'sells_english_cards', 'sells_vintage',
  'open_hours', 'ai_summary',
].join(',');

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block text-[10.5px] font-bold rounded-[7px] px-2 py-1 bg-[#F4F4F0] text-[#55555E]">
      {children}
    </span>
  );
}

export default async function RegionPage({ params }: PageProps) {
  const { slug } = await params;
  const config = getRegionConfig(slug);
  if (!config) notFound();

  const supabase = createPublicServerClient();
  const { data } = await supabase
    .from('shops_with_coords')
    .select(SHOP_COLUMNS)
    .in('region_id', getRegionIds(config))
    .eq('is_active', true);

  const shops = sortByWeightedRating((data ?? []) as unknown as ShopRow[]);
  const englishShops = shops.filter((s) => s.english_staff);
  const topRated = shops.filter((s) => s.google_rating && s.google_rating >= 4.5);

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `Best Pokemon Card Shops in ${config.name_en}`,
    numberOfItems: shops.length,
    itemListElement: shops.slice(0, 10).map((shop, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'Store', name: shop.name_en, url: `https://cardmapjp.vercel.app/shops/${shop.id}` },
    })),
  };

  const categories = [
    { label: 'Booster Boxes', count: shops.filter((s) => s.sells_booster_box).length },
    { label: 'Singles', count: shops.filter((s) => s.sells_singles).length },
    { label: 'PSA Graded', count: shops.filter((s) => s.sells_psa_graded).length },
    { label: 'Vintage', count: shops.filter((s) => s.sells_vintage).length },
    { label: 'English Cards', count: shops.filter((s) => s.sells_english_cards).length },
    { label: 'Oripa', count: shops.filter((s) => s.sells_oripa).length },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-[calc(100vh-48px)] bg-[#FAFAF7]">
        <div className="max-w-3xl mx-auto px-4 pt-4 pb-10">
          {/* Hero */}
          <div className={`${CARD_CLASS} overflow-hidden`}>
            <div className="h-1.5 bg-[#E3350D]" />
            <div className="p-5">
              <Link href="/regions" className="text-[12px] font-bold text-[#8B8B93] hover:text-[#101014]">
                &larr; All regions
              </Link>
              <h1 className="mt-2 text-[26px] font-black leading-tight tracking-tight text-[#101014]">
                Best Pokemon Card Shops in {config.name_en}
              </h1>
              <p className="mt-2 text-[14px] font-semibold text-[#8B8B93]">{config.hero_subtitle}</p>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full bg-[#FFF3D1] px-3 py-1 text-[12px] font-extrabold text-[#8A6100]">
                  {shops.length} Shops
                </span>
                <span className="rounded-full bg-[#F4F4F0] px-3 py-1 text-[12px] font-extrabold text-[#55555E]">
                  {englishShops.length} EN Staff
                </span>
                <span className="rounded-full bg-[#F4F4F0] px-3 py-1 text-[12px] font-extrabold text-[#55555E]">
                  {topRated.length} Top Rated
                </span>
              </div>
              <Link
                href={`/?region=${slug}`}
                className="mt-5 inline-block rounded-full bg-[#101014] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#2A2A33]"
              >
                Open Interactive Map
              </Link>
            </div>
          </div>

          {/* Article */}
          <article className="mt-8 space-y-8">
            <section>
              <SectionHeading title={`Why ${config.name_en} for Pokemon Cards?`} label="WHY HERE" />
              <div className={`${CARD_CLASS} space-y-3 p-5`}>
                {config.why_paragraphs.map((p, i) => (
                  <p key={i} className="text-[14px] leading-relaxed text-[#55555E]">{p}</p>
                ))}
              </div>
            </section>

            <section>
              <SectionHeading title={`Getting to ${config.name_en}`} label="ACCESS" />
              <ul className={`${CARD_CLASS} divide-y divide-[#EEEEE8] px-5`}>
                {config.getting_there.map((t, i) => (
                  <li key={i} className="py-3.5 text-[14px] leading-relaxed text-[#55555E]">
                    <span className="font-bold text-[#101014]">{t.line}</span>
                    {t.station ? ` - ${t.station}. ` : ' - '}
                    {t.detail}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading title="Tips for Foreign Visitors" label="TIPS" />
              <ul className={`${CARD_CLASS} divide-y divide-[#EEEEE8] px-5`}>
                {config.tips.map((tip, i) => (
                  <li key={i} className="py-3.5 text-[14px] leading-relaxed text-[#55555E]">
                    <span className="font-bold text-[#101014]">{tip.title}</span> - {tip.body}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <SectionHeading title="What You Can Find" label="CATEGORIES" />
              <div className={`${CARD_CLASS} grid grid-cols-2 sm:grid-cols-3 gap-px overflow-hidden bg-[#EEEEE8]`}>
                {categories.map((cat) => (
                  <div key={cat.label} className="bg-white px-3 py-4 text-center">
                    <p className="text-[26px] font-black leading-none text-[#E3350D]">{cat.count}</p>
                    <p className="mt-1.5 text-[11px] font-bold text-[#8B8B93]">{cat.label}</p>
                  </div>
                ))}
              </div>
            </section>
          </article>

          {/* Ad */}
          <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "3579353861"} format="auto" className="my-8" />

          {/* Shop listing */}
          <section>
            <SectionHeading title={`All ${shops.length} Shops in ${config.name_en}`} label="SHOPS" />
            <div className="space-y-3">
              {shops.map((shop, idx) => (
                <a key={shop.id} href={`/shops/${shop.id}`} className="block">
                  <div className={`${CARD_CLASS} p-4 transition-shadow hover:shadow-[0_8px_24px_rgba(16,16,20,0.09)]`}>
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-[11px] font-extrabold text-[#B5B5BC]">#{idx + 1}</span>
                          <h3 className="truncate text-[16px] font-extrabold leading-snug text-[#101014]">{shop.name_en}</h3>
                        </div>
                        <p className="truncate text-[12px] font-semibold text-[#8B8B93]">
                          {shop.name_jp} &middot; {shop.address_en}
                        </p>
                      </div>
                      {shop.google_rating && (
                        <span className="shrink-0 rounded-full bg-[#FFF3D1] px-2 py-0.5 text-[11.5px] font-extrabold text-[#8A6100]">
                          ★ {shop.google_rating}
                          {shop.google_review_count ? ` (${shop.google_review_count})` : ''}
                        </span>
                      )}
                    </div>
                    {shop.ai_summary && (
                      <p className="mt-2 line-clamp-2 text-[12.5px] leading-relaxed text-[#8B8B93]">{shop.ai_summary}</p>
                    )}
                    {(shop.english_staff || shop.beginner_friendly || shop.sells_psa_graded || shop.sells_vintage || shop.sells_english_cards) && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {shop.english_staff && <Tag>EN Staff</Tag>}
                        {shop.beginner_friendly && <Tag>Beginner</Tag>}
                        {shop.sells_psa_graded && <Tag>PSA</Tag>}
                        {shop.sells_vintage && <Tag>Vintage</Tag>}
                        {shop.sells_english_cards && <Tag>EN Cards</Tag>}
                      </div>
                    )}
                  </div>
                </a>
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <div className="mt-8 mb-4 text-center">
            <a
              href={`/?region=${slug}`}
              className="inline-block rounded-full bg-[#101014] px-6 py-3 text-[14px] font-bold text-white transition hover:bg-[#2A2A33]"
            >
              Explore All Shops on the Map
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
