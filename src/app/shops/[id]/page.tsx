import { cache } from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { createPublicServerClient } from '@/lib/supabase/server';
import { getRegionConfigByRegionId } from '@/lib/regions';
import { hasInquired } from '@/lib/inquiries';
import ShopDetailContent from '@/components/ShopDetail/ShopDetailContent';
import type { Shop, ShopRow, ShopInventory, Review, GoogleReview, OpenHours } from '@/types';

export const revalidate = 1800;

interface PageProps {
  params: Promise<{ id: string }>;
}

const getShop = cache(async (id: string) => {
  const supabase = createPublicServerClient();
  const { data, error } = await supabase
    .from('shops_with_coords')
    .select('*')
    .eq('id', id)
    .single();
  if (error || !data) return null;
  return data as ShopRow;
});

export async function generateStaticParams() {
  const supabase = createPublicServerClient();
  const { data } = await supabase
    .from('shops_with_coords')
    .select('id')
    .eq('is_active', true);
  return (data ?? []).map((row) => ({ id: row.id }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const row = await getShop(id);
  if (!row) return { title: 'Shop Not Found' };

  const title = `${row.name_en} | Pokemon Cards | CardMapJP`;
  const descParts: string[] = [];
  if (row.open_hours) {
    const mon = (row.open_hours as OpenHours)['monday'];
    if (mon) descParts.push(`Open ${mon.open}-${mon.close}`);
  }
  if (row.english_staff) descParts.push('English staff available');
  if (row.google_rating) descParts.push(`Rating ${row.google_rating}`);
  const descSuffix = descParts.length > 0 ? ` ${descParts.join('. ')}.` : '';
  const description = row.ai_summary
    ? row.ai_summary.slice(0, 140) + descSuffix
    : `Find Pokemon cards at ${row.name_en} (${row.name_jp}).${descSuffix} Directions, hours, inventory & reviews.`;

  return {
    title,
    description,
    alternates: { canonical: `/shops/${id}` },
    openGraph: { title, description, type: 'website', url: `https://cardmapjp.vercel.app/shops/${id}` },
  };
}

const DAY_MAP: Record<string, string> = {
  monday: 'Mo', tuesday: 'Tu', wednesday: 'We', thursday: 'Th',
  friday: 'Fr', saturday: 'Sa', sunday: 'Su',
};

function formatOpeningHours(hours: OpenHours): string[] {
  return Object.entries(hours)
    .filter(([, slot]) => slot !== null)
    .map(([day, slot]) => {
      const abbr = DAY_MAP[day];
      return abbr && slot ? `${abbr} ${slot.open}-${slot.close}` : null;
    })
    .filter((v): v is string => v !== null);
}

const PAYMENT_MAP: Record<string, string> = {
  cash: 'Cash', visa: 'Visa', mastercard: 'MasterCard', ic: 'IC Card',
};

const DAY_OF_WEEK: Record<string, string> = {
  monday: 'Monday', tuesday: 'Tuesday', wednesday: 'Wednesday', thursday: 'Thursday',
  friday: 'Friday', saturday: 'Saturday', sunday: 'Sunday',
};

function buildJsonLd(shop: Shop) {
  const region = getRegionConfigByRegionId(shop.region_id);
  const address: Record<string, unknown> = {
    '@type': 'PostalAddress',
    streetAddress: shop.address_en,
    addressCountry: 'JP',
  };
  // addressRegion is the prefecture; addressLocality the area/city name.
  // (Previously locality was hardcoded to Tokyo, which was wrong for the
  // ~40% of shops outside Tokyo.)
  if (region) {
    address.addressRegion = region.prefecture;
    address.addressLocality = region.city;
  }
  const ld: Record<string, unknown> = {
    '@context': 'https://schema.org',
    '@type': 'Store',
    '@id': `https://cardmapjp.vercel.app/shops/${shop.id}`,
    name: shop.name_en,
    alternateName: shop.name_jp,
    url: `https://cardmapjp.vercel.app/shops/${shop.id}`,
    geo: { '@type': 'GeoCoordinates', latitude: shop.location.lat, longitude: shop.location.lng },
    address,
  };
  if (shop.ai_summary) ld.description = shop.ai_summary;
  if (shop.google_place_id) {
    ld.image = `https://cardmapjp.vercel.app/api/shop-photo/${shop.id}`;
  }
  if (shop.phone) ld.telephone = shop.phone;
  if (shop.website_url) ld.sameAs = [shop.website_url];
  if (shop.open_hours) {
    ld.openingHours = formatOpeningHours(shop.open_hours);
    ld.openingHoursSpecification = Object.entries(shop.open_hours)
      .filter(([, slot]) => slot !== null)
      .map(([day, slot]) => ({
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: DAY_OF_WEEK[day],
        opens: slot!.open,
        closes: slot!.close,
      }));
  }
  if (shop.payment_methods?.length) {
    ld.paymentAccepted = shop.payment_methods.map((m) => PAYMENT_MAP[m] || m).join(', ');
  }
  if (shop.google_rating) {
    ld.aggregateRating = { '@type': 'AggregateRating', ratingValue: shop.google_rating, reviewCount: shop.google_review_count ?? 0, bestRating: 5 };
  }
  return ld;
}

export default async function ShopDetailPage({ params }: PageProps) {
  const { id } = await params;
  const supabase = createPublicServerClient();

  const [row, inventoryResult, reviewsResult, googleReviewsResult] = await Promise.all([
    getShop(id),
    supabase.from('shop_inventory').select('*').eq('shop_id', id).order('category'),
    supabase.from('reviews').select('*').eq('shop_id', id).order('created_at', { ascending: false }),
    supabase.from('google_reviews_cache').select('reviews').eq('shop_id', id).order('fetched_at', { ascending: false }).limit(1).maybeSingle(),
  ]);

  if (!row) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="mx-4 rounded-[24px] border border-[#EEEEE8] bg-white px-8 py-10 text-center shadow-[0_4px_16px_rgba(16,16,20,0.05)]">
          <p className="text-[20px] font-extrabold text-[#101014]">Shop not found</p>
          <Link href="/" className="mt-4 inline-flex min-h-12 items-center rounded-full bg-[#101014] px-6 text-sm font-bold text-white transition-colors hover:bg-[#2A2A32]">Back to shops</Link>
        </div>
      </div>
    );
  }

  const shop: Shop = {
    ...row,
    location: { lat: row.lat, lng: row.lng },
    has_inquired: hasInquired(row.id),
  };
  const inventory = (inventoryResult.data as ShopInventory[]) || [];
  const reviews = (reviewsResult.data as Review[]) || [];
  const googleReviews = (googleReviewsResult.data?.reviews as GoogleReview[]) || [];
  const jsonLd = buildJsonLd(shop);

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ShopDetailContent shop={shop} inventory={inventory} reviews={reviews} googleReviews={googleReviews} />
    </>
  );
}
