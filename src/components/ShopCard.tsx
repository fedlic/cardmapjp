import Link from 'next/link';
import { REGION_CONFIGS, getRegionIds } from '@/lib/regions';
import type { Shop } from '@/types';

interface ShopCardProps {
  shop: Shop;
  isOpen?: boolean;
  distance?: number | null;
}

function formatDist(km: number): string {
  if (km < 1) return `${Math.round(km * 1000)}m`;
  return km < 10 ? `${km.toFixed(1)}km` : `${Math.round(km)}km`;
}

function formatWalkTime(km: number): string {
  const minutes = Math.round(km / 0.08); // ~80m/min walking
  return `${minutes} min walk`;
}

// Region name lookup (static config) for the meta line.
const REGION_NAME_BY_ID: Record<string, string> = Object.fromEntries(
  Object.values(REGION_CONFIGS).flatMap((r) => getRegionIds(r).map((id) => [id, r.name_jp] as const)),
);

// Decorative thumbnail gradients, picked deterministically from the shop id.
const THUMB_GRADIENTS = [
  'from-[#FF6B57] to-[#FF8A5C]',
  'from-[#0D2138] to-[#2C4A73]',
  'from-[#123A5F] to-[#FF6B57]',
];

function thumbGradient(id: string): string {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = (h * 31 + id.charCodeAt(i)) >>> 0;
  return THUMB_GRADIENTS[h % THUMB_GRADIENTS.length];
}

function Tag({ children, className = 'bg-[#EAF0F7] text-[#5A6B80]' }: { children: React.ReactNode; className?: string }) {
  return (
    <span className={`inline-block text-[10.5px] font-bold rounded-[7px] px-2 py-1 ${className}`}>
      {children}
    </span>
  );
}

export default function ShopCard({ shop, isOpen, distance }: ShopCardProps) {
  const closed = shop.is_closed;
  const regionName = REGION_NAME_BY_ID[shop.region_id];
  const initial = (shop.name_jp || shop.name_en || '?').trim().charAt(0);

  return (
    <Link href={`/shops/${shop.id}`} className="block">
      <div
        className={`flex gap-3.5 rounded-3xl border border-[#E3E9F2] p-3.5 transition-shadow ${
          closed
            ? 'bg-gray-50 opacity-60'
            : 'bg-white shadow-[0_4px_16px_rgba(13,33,56,0.05)] hover:shadow-[0_8px_24px_rgba(13,33,56,0.10)]'
        }`}
      >
        {/* Thumbnail (initial of the shop name) */}
        <div
          aria-hidden="true"
          className={`flex size-[74px] shrink-0 items-center justify-center rounded-[17px] bg-gradient-to-br text-[27px] font-black text-white ${
            closed ? 'from-gray-300 to-gray-400' : thumbGradient(shop.id)
          }`}
        >
          {initial}
        </div>

        <div className="min-w-0 flex-1">
          {/* Name */}
          <h3
            className={`text-[16px] font-extrabold leading-snug truncate ${
              closed ? 'text-gray-400 line-through' : 'text-[#0D2138]'
            }`}
          >
            {shop.name_en}
          </h3>
          {shop.name_jp && (
            <p className="text-[12px] font-semibold text-[#8B8B93] truncate">{shop.name_jp}</p>
          )}

          {/* Meta: rating pill + area / distance */}
          <div className="mt-1.5 flex flex-wrap items-center gap-x-2 gap-y-1">
            {shop.google_rating && (
              <span className="rounded-full bg-[#FFF3D1] px-2 py-0.5 text-[11.5px] font-extrabold text-[#8A6100]">
                ★ {shop.google_rating}
                {shop.google_review_count ? ` (${shop.google_review_count})` : ''}
              </span>
            )}
            {(regionName || distance != null) && (
              <span className="text-[12px] font-semibold text-[#8B8B93]">
                {[regionName, distance != null ? `${formatWalkTime(distance)} (${formatDist(distance)})` : null]
                  .filter(Boolean)
                  .join(' ・ ')}
              </span>
            )}
          </div>

          {/* Tags (only from existing shop fields) */}
          <div className="mt-2 flex flex-wrap gap-1.5">
            {closed && <Tag className="bg-red-100 text-red-700">Permanently Closed</Tag>}
            {!closed && isOpen && <Tag className="bg-[#DCFCE7] text-[#15803D]">Open</Tag>}
            {shop.english_staff && <Tag>EN Staff</Tag>}
            {shop.sells_psa_graded && <Tag>PSA</Tag>}
            {shop.sells_booster_box && <Tag>BOX</Tag>}
            {shop.beginner_friendly && <Tag>Beginner</Tag>}
          </div>
        </div>
      </div>
    </Link>
  );
}
