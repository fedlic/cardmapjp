import Link from 'next/link';
import { isTopRatedShop } from '@/lib/rating';
import ShopPhoto from '@/components/ShopPhoto';
import { GoldRibbon, TopRatedRibbon, thumbGradient } from '@/components/ShopCard';

/**
 * Vertical photo-first shop card (HappyCow grid/carousel card): photo on
 * top, then name, rating, area and a short summary. Used by the home
 * Top Rated carousel and the region pages.
 *
 * The data shape is the subset of shop fields the card renders, so both the
 * home query rows and the region query rows can feed it.
 */
export interface PhotoCardShop {
  id: string;
  name_en: string;
  name_jp: string;
  google_rating: number | null;
  google_review_count: number | null;
  google_place_id: string | null;
  ai_summary: string | null;
  english_staff: boolean;
  beginner_friendly: boolean;
  sells_psa_graded: boolean;
  sells_booster_box: boolean;
  sells_vintage?: boolean;
  is_closed?: boolean | null;
  /** Shop contacted CardMapJP itself — GOLD ribbon (see lib/inquiries.ts). */
  has_inquired?: boolean;
}

interface ShopPhotoCardProps {
  shop: PhotoCardShop;
  /** Area label for the meta line (home carousel). Region pages omit it. */
  areaName?: string;
  eager?: boolean;
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-[7px] bg-[#EAF0F7] px-2 py-1 text-[10.5px] font-bold text-[#5A6B80]">
      {children}
    </span>
  );
}

export default function ShopPhotoCard({ shop, areaName, eager = false }: ShopPhotoCardProps) {
  const closed = !!shop.is_closed;
  const initial = (shop.name_jp || shop.name_en || '?').trim().charAt(0);
  const topRated = !closed && isTopRatedShop(shop);

  return (
    <Link href={`/shops/${shop.id}`} className="block h-full">
      <article
        className={`flex h-full flex-col overflow-hidden rounded-3xl border transition-shadow ${
          closed
            ? 'border-[#E3E9F2] bg-gray-50 opacity-60'
            : shop.has_inquired
              ? 'border-[#E3C565] bg-white shadow-[0_4px_16px_rgba(168,127,20,0.10)] hover:shadow-[0_10px_28px_rgba(168,127,20,0.18)]'
              : 'border-[#E3E9F2] bg-white shadow-[0_4px_16px_rgba(13,33,56,0.05)] hover:shadow-[0_10px_28px_rgba(13,33,56,0.12)]'
        }`}
      >
        {/* Photo (Places) over a gradient placeholder */}
        <div
          className={`relative aspect-[4/3] w-full shrink-0 bg-gradient-to-br ${
            closed ? 'from-gray-300 to-gray-400' : thumbGradient(shop.id)
          }`}
        >
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-[44px] font-black text-white"
          >
            {initial}
          </span>
          {!closed && (
            <ShopPhoto shopId={shop.id} hasPlace={!!shop.google_place_id} alt={shop.name_en} eager={eager} />
          )}
          {!closed && shop.has_inquired && <GoldRibbon />}
          {topRated && <TopRatedRibbon lower={!closed && !!shop.has_inquired} />}
          {closed && (
            <span className="absolute right-2 top-2 rounded-full bg-red-600/90 px-2 py-0.5 text-[10px] font-extrabold text-white">
              CLOSED
            </span>
          )}
        </div>

        <div className="flex min-w-0 flex-1 flex-col p-3.5">
          <h3
            className={`truncate text-[15.5px] font-extrabold leading-snug ${
              closed ? 'text-gray-400 line-through' : 'text-[#0D2138]'
            }`}
          >
            {shop.name_en}
          </h3>
          {shop.name_jp && (
            <p className="truncate text-[12px] font-semibold text-[#8B8B93]">{shop.name_jp}</p>
          )}

          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            {shop.google_rating && (
              <span className="rounded-full bg-[#FFF3D1] px-2 py-0.5 text-[11.5px] font-extrabold text-[#8A6100]">
                ★ {shop.google_rating}
                {shop.google_review_count ? ` (${shop.google_review_count})` : ''}
              </span>
            )}
            {areaName && (
              <span className="text-[12px] font-semibold text-[#8B8B93]">{areaName}</span>
            )}
          </div>

          {shop.ai_summary && (
            <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-[#7A8798]">
              {shop.ai_summary}
            </p>
          )}

          {(shop.english_staff || shop.sells_psa_graded || shop.sells_booster_box || shop.sells_vintage || shop.beginner_friendly) && (
            <div className="mt-auto flex flex-wrap gap-1.5 pt-2.5">
              {shop.english_staff && <Tag>EN Staff</Tag>}
              {shop.sells_psa_graded && <Tag>PSA</Tag>}
              {shop.sells_booster_box && <Tag>BOX</Tag>}
              {shop.sells_vintage && <Tag>Vintage</Tag>}
              {shop.beginner_friendly && <Tag>Beginner</Tag>}
            </div>
          )}
        </div>
      </article>
    </Link>
  );
}
