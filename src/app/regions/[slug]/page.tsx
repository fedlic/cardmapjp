import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import { createPublicServerClient } from '@/lib/supabase/server';
import { ALL_REGION_SLUGS, getRegionConfig, getRegionIds } from '@/lib/regions';
import { sortByRecommended, sortByWeightedRating } from '@/lib/rating';
import { hasInquired } from '@/lib/inquiries';
import AdBanner from '@/components/AdBanner';
import ShopPhotoCard, { type PhotoCardShop } from '@/components/ShopPhotoCard';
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
  'id', 'name_en', 'name_jp',
  'google_place_id', 'google_rating', 'google_review_count',
  'english_staff', 'beginner_friendly',
  'sells_booster_box', 'sells_psa_graded', 'sells_vintage',
  'ai_summary', 'is_closed',
].join(',');

const CARD_CLASS =
  'rounded-[24px] border border-[#E3E9F2] bg-white shadow-[0_4px_16px_rgba(13,33,56,0.05)]';

function Heading({ title, label }: { title: string; label: string }) {
  return (
    <div className="mb-3 flex items-baseline justify-between gap-3">
      <h2 className="text-[20px] font-black tracking-tight text-[#0D2138]">{title}</h2>
      <span className="shrink-0 text-[9px] font-extrabold tracking-[0.2em] text-[#9AA7B8]">{label}</span>
    </div>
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

  const shops = sortByWeightedRating(
    ((data ?? []) as unknown as ShopRow[]).map((s) => ({ ...s, has_inquired: hasInquired(s.id) })),
  );
  // Full listing below uses the default recommended order (GOLD first);
  // the Top Rated row above keeps the pure weighted-rating order.
  const recommendedShops = sortByRecommended(shops);
  const englishShops = shops.filter((s) => s.english_staff);
  const topRated = shops.filter((s) => s.google_rating && s.google_rating >= 4.5);
  const ratedShops = shops.filter((s) => s.google_rating != null);
  const avgRating =
    ratedShops.length > 0
      ? Math.round((ratedShops.reduce((sum, s) => sum + (s.google_rating as number), 0) / ratedShops.length) * 10) / 10
      : null;
  const topShops = ratedShops.slice(0, 6);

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
    { label: 'PSA Graded', count: shops.filter((s) => s.sells_psa_graded).length },
    { label: 'EN Staff', count: englishShops.length },
    { label: 'Beginner Friendly', count: shops.filter((s) => s.beginner_friendly).length },
  ];

  const stats = [
    { value: String(shops.length), label: 'Shops' },
    { value: avgRating != null ? `★ ${avgRating.toFixed(1)}` : '—', label: 'Avg Rating' },
    { value: String(englishShops.length), label: 'EN Staff' },
    { value: String(topRated.length), label: 'Top Rated (★4.5+)' },
  ];

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />

      <div className="min-h-[calc(100vh-48px)] bg-[#F4F6FA]">
        <div className="max-w-3xl mx-auto px-4 pt-4 pb-10">
          {/* Hero — HappyCow city page: place name first, then the numbers
              that prove the listing is worth browsing. */}
          <div className="overflow-hidden rounded-[24px] bg-[#0D2138] shadow-[0_12px_32px_rgba(13,33,56,0.25)]">
            <div className="p-5 sm:p-6">
              <Link href="/regions" className="text-[12px] font-bold text-white/60 hover:text-white">
                &larr; All regions
              </Link>
              <p className="mt-3 text-[11px] font-extrabold tracking-[0.18em] text-[#FF6B57]">
                {config.name_jp} ・ {config.prefecture.toUpperCase()}
              </p>
              <h1 className="mt-1.5 text-[30px] font-black leading-tight tracking-tight text-white">
                {config.name_en}
              </h1>
              <p className="mt-1 text-[13.5px] font-semibold leading-relaxed text-white/75">
                Best Pokemon card shops in {config.name_en} — {config.hero_subtitle}
              </p>

              {/* Stats strip (real data only) */}
              <div className="mt-5 grid grid-cols-4 gap-2">
                {stats.map((s) => (
                  <div key={s.label} className="rounded-2xl bg-white/10 px-2 py-3 text-center">
                    <p className="text-[19px] font-black leading-none text-white">{s.value}</p>
                    <p className="mt-1.5 text-[9.5px] font-bold leading-tight text-white/65">{s.label}</p>
                  </div>
                ))}
              </div>

              <Link
                href={`/?region=${slug}`}
                className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#FF5A47] px-5 py-2.5 text-[13px] font-extrabold text-white transition hover:bg-[#FF6B57]"
              >
                <MapPin className="size-4" aria-hidden="true" />
                Open Interactive Map
              </Link>
            </div>
          </div>

          {/* Top Rated in this area — photo cards */}
          {topShops.length > 0 && (
            <section className="mt-8">
              <Heading title={`Top Rated in ${config.name_en}`} label="TOP RATED" />
              <div className="flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-hide sm:grid sm:grid-cols-3 sm:overflow-visible">
                {topShops.map((shop, i) => (
                  <div key={shop.id} className="w-[228px] shrink-0 snap-start sm:w-auto">
                    <ShopPhotoCard shop={shop as unknown as PhotoCardShop} eager={i < 2} />
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Article */}
          <article className="mt-8 space-y-8">
            <section>
              <Heading title={`Why ${config.name_en} for Pokemon Cards?`} label="WHY HERE" />
              <div className={`${CARD_CLASS} space-y-3 p-5`}>
                {config.why_paragraphs.map((p, i) => (
                  <p key={i} className="text-[14px] leading-relaxed text-[#3D4F63]">{p}</p>
                ))}
              </div>
            </section>

            <section>
              <Heading title="What You Can Find" label="CATEGORIES" />
              <div className={`${CARD_CLASS} grid grid-cols-2 gap-px overflow-hidden bg-[#E3E9F2] sm:grid-cols-4`}>
                {categories.map((cat) => (
                  <div key={cat.label} className="bg-white px-3 py-4 text-center">
                    <p className="text-[26px] font-black leading-none text-[#0D2138]">{cat.count}</p>
                    <p className="mt-1.5 text-[11px] font-bold text-[#7A8798]">{cat.label}</p>
                  </div>
                ))}
              </div>
            </section>

            <section>
              <Heading title={`Getting to ${config.name_en}`} label="ACCESS" />
              <ul className={`${CARD_CLASS} divide-y divide-[#E3E9F2] px-5`}>
                {config.getting_there.map((t, i) => (
                  <li key={i} className="py-3.5 text-[14px] leading-relaxed text-[#3D4F63]">
                    <span className="font-bold text-[#0D2138]">{t.line}</span>
                    {t.station ? ` - ${t.station}. ` : ' - '}
                    {t.detail}
                  </li>
                ))}
              </ul>
            </section>

            <section>
              <Heading title="Tips for Foreign Visitors" label="TIPS" />
              <ul className={`${CARD_CLASS} divide-y divide-[#E3E9F2] px-5`}>
                {config.tips.map((tip, i) => (
                  <li key={i} className="py-3.5 text-[14px] leading-relaxed text-[#3D4F63]">
                    <span className="font-bold text-[#0D2138]">{tip.title}</span> - {tip.body}
                  </li>
                ))}
              </ul>
            </section>
          </article>

          {/* Ad */}
          <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_SIDEBAR || "3579353861"} format="auto" className="my-8" />

          {/* Shop listing — photo cards */}
          <section>
            <Heading title={`All ${shops.length} Shops in ${config.name_en}`} label="SHOPS" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {recommendedShops.map((shop) => (
                <ShopPhotoCard key={shop.id} shop={shop as unknown as PhotoCardShop} />
              ))}
            </div>
          </section>

          {/* Bottom CTA */}
          <div className="mt-8 mb-4 text-center">
            <a
              href={`/?region=${slug}`}
              className="inline-block rounded-full bg-[#0D2138] px-6 py-3 text-[14px] font-extrabold text-white transition hover:bg-[#16324F]"
            >
              Explore All Shops on the Map
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
