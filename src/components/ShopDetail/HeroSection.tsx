import Link from 'next/link';
import { ArrowLeft, Navigation } from 'lucide-react';
import type { Shop } from '@/types';
import { CARD_CLASS } from './SectionHeading';

interface HeroSectionProps {
  shop: Shop;
}

function Tag({ children }: { children: React.ReactNode }) {
  return (
    <span className="inline-block rounded-[8px] bg-[#F4F4F0] px-2.5 py-1 text-[11.5px] font-bold text-[#55555E]">
      {children}
    </span>
  );
}

export default function HeroSection({ shop }: HeroSectionProps) {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${shop.location.lat},${shop.location.lng}&travelmode=walking`;

  return (
    <div className="px-4 pt-1">
      {/* Header: back to list */}
      <Link
        href="/"
        className="inline-flex min-h-12 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-[#101014] shadow-[0_4px_16px_rgba(16,16,20,0.06)] border border-[#EEEEE8] transition-colors hover:bg-[#F4F4F0]"
      >
        <ArrowLeft className="size-4" aria-hidden="true" />
        All shops
      </Link>

      {/* Shop hero + rating */}
      <div className={`${CARD_CLASS} mt-3 overflow-hidden`}>
        <div className="h-1.5 bg-gradient-to-r from-[#E3350D] to-[#FF7A3D]" aria-hidden="true" />
        <div className="p-5">
          <h1 className="text-[26px] font-black leading-tight tracking-[-0.02em] text-[#101014]">{shop.name_en}</h1>
          <p className="mt-1 text-[13px] font-semibold text-[#8B8B93]">{shop.name_jp}</p>

          {shop.has_inquired && (
            <span className="mt-2.5 inline-block rounded-full bg-gradient-to-r from-[#A87F14] via-[#E9C767] to-[#C39A2B] px-3 py-1 text-[11px] font-black tracking-[0.08em] text-[#33270A]">
              GOLD
            </span>
          )}

          {shop.google_rating && (
            <div className="mt-3 flex items-center gap-2">
              <span className="rounded-full bg-[#FFF3D1] px-3 py-1 text-[14px] font-extrabold text-[#8A6100]">
                ★ {shop.google_rating}
                {shop.google_review_count != null && (
                  <span className="ml-1 font-bold text-[#8A6100]/70">({shop.google_review_count})</span>
                )}
              </span>
            </div>
          )}

          <div className="mt-3 flex flex-wrap gap-1.5">
            {shop.english_staff && (
              <Tag>EN Staff {shop.english_staff_days ? `(${shop.english_staff_days})` : ''}</Tag>
            )}
            {shop.beginner_friendly && <Tag>Beginner Friendly</Tag>}
            {shop.sells_english_cards && <Tag>English Cards</Tag>}
            {shop.sells_vintage && <Tag>Vintage</Tag>}
            {shop.sells_psa_graded && <Tag>PSA Graded</Tag>}
          </div>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-5 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#101014] px-5 text-[15px] font-extrabold text-white shadow-[0_8px_20px_rgba(16,16,20,0.25)] transition-colors hover:bg-[#2A2A32]"
          >
            <Navigation className="size-4" aria-hidden="true" />
            Get Directions
          </a>
        </div>
      </div>
    </div>
  );
}
