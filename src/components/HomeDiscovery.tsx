import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import ShopPhotoCard, { type PhotoCardShop } from '@/components/ShopPhotoCard';
import ShopPhoto from '@/components/ShopPhoto';
import { REGION_NAME_BY_ID, thumbGradient } from '@/components/ShopCard';
import { REGION_CONFIGS } from '@/lib/regions';

const TOTAL_AREAS = Object.keys(REGION_CONFIGS).length;

// Discovery sections for the home page, modelled on HappyCow's homepage:
// a Top Rated photo carousel, area cards with a representative shop photo,
// and an editorial (guides + blog columns) row. All data is real — top
// shops come from the weighted-rating order, area photos are the area's
// top shop photo, and the editorial cards link to existing content only.

export interface TopRatedShop extends PhotoCardShop {
  region_id: string;
}

export function TopRatedCarousel({ shops }: { shops: TopRatedShop[] }) {
  if (shops.length === 0) return null;
  return (
    <section aria-label="Top Rated Shops" className="mt-6">
      <div className="mb-3 flex items-baseline justify-between px-4 lg:px-0">
        <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">Top Rated Shops</h2>
      </div>
      <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide lg:px-0">
        {shops.map((shop, i) => (
          <div key={shop.id} className="w-[228px] shrink-0 snap-start sm:w-[248px]">
            <ShopPhotoCard shop={shop} areaName={REGION_NAME_BY_ID[shop.region_id]} eager={i < 2} />
          </div>
        ))}
      </div>
    </section>
  );
}

export interface AreaSummary {
  slug: string;
  name_en: string;
  name_jp: string;
  count: number;
  /** The area's top shop (weighted order) — its photo represents the area. */
  repShop: { id: string; google_place_id: string | null } | null;
}

export function AreaPhotoCards({ areas }: { areas: AreaSummary[] }) {
  if (areas.length === 0) return null;
  return (
    <section aria-label="Explore by Area" className="mt-6">
      <div className="mb-3 flex items-baseline justify-between px-4 lg:px-0">
        <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">Explore by Area</h2>
        <Link href="/regions" className="flex items-center gap-1 text-xs font-extrabold text-[#FF5A47] hover:text-[#FF6B57]">
          View all areas
          <ArrowRight className="size-3.5" aria-hidden="true" />
        </Link>
      </div>
      <div className="flex snap-x gap-3 overflow-x-auto px-4 pb-2 scrollbar-hide lg:grid lg:grid-cols-4 lg:overflow-visible lg:px-0">
        {areas.map((area) => (
          <Link
            key={area.slug}
            href={`/regions/${area.slug}`}
            className="group relative block h-[128px] w-[216px] shrink-0 snap-start overflow-hidden rounded-3xl shadow-[0_4px_16px_rgba(13,33,56,0.10)] lg:w-auto"
          >
            <div className={`absolute inset-0 bg-gradient-to-br ${thumbGradient(area.slug)}`} aria-hidden="true" />
            {area.repShop && (
              <ShopPhoto
                shopId={area.repShop.id}
                hasPlace={!!area.repShop.google_place_id}
                alt={`${area.name_en} card shops`}
              />
            )}
            {/* Legibility scrim + labels */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#0D2138]/85 via-[#0D2138]/25 to-transparent" aria-hidden="true" />
            <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-3.5">
              <div className="min-w-0">
                <p className="truncate text-[19px] font-black leading-tight text-white">{area.name_en}</p>
                <p className="truncate text-[11.5px] font-bold text-white/75">{area.name_jp}</p>
              </div>
              <span className="shrink-0 rounded-full bg-[#FF5A47] px-2.5 py-1 text-[11px] font-extrabold leading-none text-white">
                {area.count} shops
              </span>
            </div>
          </Link>
        ))}
        <Link
          href="/regions"
          className="flex h-[128px] w-[216px] shrink-0 snap-start flex-col items-start justify-end rounded-3xl bg-[#0D2138] p-3.5 transition-colors hover:bg-[#16324F] lg:w-auto"
        >
          <p className="text-[19px] font-black leading-tight text-white">All Areas</p>
          <p className="mt-0.5 flex items-center gap-1 text-[11.5px] font-bold text-white/75">
            Browse all {TOTAL_AREAS} areas
            <ArrowRight className="size-3.5 text-[#FF6B57]" aria-hidden="true" />
          </p>
        </Link>
      </div>
    </section>
  );
}

export interface EnglishTopShop extends PhotoCardShop {
  region_id: string;
}

/**
 * English-friendly feature band: the TOP 5 shops with English-speaking
 * staff, by the site's weighted rating. The claim is kept honest in the
 * copy — the ranking rests on the english_staff flag plus Google visitor
 * ratings, not on first-hand verification of each shop's English.
 */
export function EnglishFriendlySection({
  shops,
  totalCount,
}: {
  shops: EnglishTopShop[];
  totalCount: number;
}) {
  if (shops.length === 0) return null;
  return (
    <section aria-label="English-friendly shops" className="px-4 pt-8">
      {/* Light treatment (2026-12-23): no navy panel — the white photo
          cards carry the section, same as the Vintage section. Navy is ink only. */}
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div className="min-w-0">
            <h2 className="text-[21px] font-black leading-tight tracking-tight text-[#0D2138]">
              English-friendly shops
              <span className="ml-2 align-middle text-[13px] font-extrabold text-[#FF5A47]">
                英語が通じるお店 TOP5
              </span>
            </h2>
            <p className="mt-1.5 max-w-xl text-[12.5px] font-semibold leading-relaxed text-[#7A8798]">
              Shops with English-speaking staff, ranked by visitor ratings — {totalCount} shops
              across Japan report English-speaking staff.
            </p>
          </div>
          <Link
            href="/en/english-friendly"
            className="flex shrink-0 items-center gap-1 rounded-full bg-[#FF5A47] px-4 py-2 text-[12.5px] font-extrabold text-white transition-colors hover:bg-[#FF6B57]"
          >
            View all {totalCount}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="mt-4 flex snap-x gap-3 overflow-x-auto pb-1 scrollbar-hide">
          {shops.map((shop, i) => (
            <div key={shop.id} className="relative w-[228px] shrink-0 snap-start sm:w-[248px]">
              <ShopPhotoCard shop={shop} areaName={REGION_NAME_BY_ID[shop.region_id]} eager={i < 2} />
              <span
                aria-label={`Rank ${i + 1}`}
                className="absolute -right-1.5 -top-1.5 z-10 flex size-8 items-center justify-center rounded-full bg-[#0D2138] text-[15px] font-black text-[#FF6B57] ring-2 ring-white"
              >
                {i + 1}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export interface VintageShop extends PhotoCardShop {
  region_id: string;
}

/**
 * Vintage & Promo feature: shops flagged for vintage stock, in weighted
 * rating order. There is no promo-specific flag in the data, so the copy
 * claims only what the sells_vintage flag supports — these are the shops
 * where vintage (and, when it surfaces, promo) hunting starts, not a
 * promise of promo stock.
 */
export function VintageSection({
  shops,
  totalCount,
}: {
  shops: VintageShop[];
  totalCount: number;
}) {
  if (shops.length === 0) return null;
  return (
    <section aria-label="Vintage and promo shops" className="px-4 pt-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex flex-wrap items-end justify-between gap-2">
          <div className="min-w-0">
            <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">
              Vintage &amp; Promo Shops
              <span className="ml-2 align-middle text-[12px] font-extrabold text-[#FF5A47]">
                ビンテージ狙いの店
              </span>
            </h2>
            <p className="mt-1 max-w-xl text-[12.5px] font-semibold leading-relaxed text-[#7A8798]">
              Shops flagged for vintage stock, ranked by visitor ratings — the hunting ground for
              old-back promos and XY-era cards. Stock turns over fast, so finds vary by visit.
            </p>
          </div>
          <Link
            href="/?vintage=1"
            className="flex shrink-0 items-center gap-1 text-xs font-extrabold text-[#FF5A47] hover:text-[#FF6B57]"
          >
            View all {totalCount} shops
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="flex snap-x snap-mandatory gap-3 overflow-x-auto pb-2 scrollbar-hide">
          {shops.map((shop, i) => (
            <div key={shop.id} className="w-[228px] shrink-0 snap-start sm:w-[248px]">
              <ShopPhotoCard shop={shop} areaName={REGION_NAME_BY_ID[shop.region_id]} eager={i < 2} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export interface BlogCardPost {
  slug: string;
  title: string;
  description: string | null;
  tags: string[] | null;
  published_at: string | null;
}

// Existing English guides (src/app/en/guides) — titles/descriptions are the
// pages' own metadata, copied verbatim so the cards never promise more
// than the articles deliver.
const GUIDE_CARDS = [
  {
    href: '/en/guides/akihabara',
    chip: 'GUIDE',
    title: 'Akihabara Pokemon Card Shops: The Complete Guide for Visiting Collectors',
    description:
      'Akihabara packs 88 card shops into a few walkable blocks. Where to find Pokemon singles, vintage cards, PSA slabs and booster boxes — and how to shop like a local.',
  },
  {
    href: '/en/guides/tokyo',
    chip: 'GUIDE',
    title: "Tokyo Pokemon Card Shops: A Collector's Guide to Ikebukuro, Nakano, Shinjuku and Shibuya",
    description:
      "Beyond Akihabara, Tokyo's card scene spreads across Ikebukuro, Nakano, Shinjuku and Shibuya — 141 shops on CardMapJP. Which neighborhood fits what you collect, and how to combine them in one trip.",
  },
] as const;

function formatDate(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

export function GuidesSection({ posts }: { posts: BlogCardPost[] }) {
  if (posts.length === 0) return null;
  const shownPosts = posts.slice(0, 4);
  return (
    <section aria-label="Columns & Guides" className="px-4 pt-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">Columns &amp; Guides</h2>
          <Link href="/blog" className="flex items-center gap-1 text-xs font-extrabold text-[#FF5A47] hover:text-[#FF6B57]">
            All Columns
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </Link>
        </div>
        <div className="flex snap-x gap-3 overflow-x-auto pb-2 scrollbar-hide lg:grid lg:grid-cols-3 lg:overflow-visible">
          {GUIDE_CARDS.map((g) => (
            <Link
              key={g.href}
              href={g.href}
              className="flex w-[272px] shrink-0 snap-start flex-col rounded-3xl border border-[#E3E9F2] bg-white p-4 shadow-[0_4px_16px_rgba(13,33,56,0.05)] transition-shadow hover:shadow-[0_10px_28px_rgba(13,33,56,0.12)] lg:w-auto"
            >
              <span className="inline-block self-start rounded-full bg-[#FF5A47] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                {g.chip}
              </span>
              <h3 className="mt-2.5 line-clamp-2 text-[15px] font-extrabold leading-snug text-[#0D2138]">
                {g.title}
              </h3>
              <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-[#7A8798]">
                {g.description}
              </p>
            </Link>
          ))}
          {shownPosts.map((post) => (
            <Link
              key={post.slug}
              href={`/blog/${post.slug}`}
              className="flex w-[272px] shrink-0 snap-start flex-col rounded-3xl border border-[#E3E9F2] bg-white p-4 shadow-[0_4px_16px_rgba(13,33,56,0.05)] transition-shadow hover:shadow-[0_10px_28px_rgba(13,33,56,0.12)] lg:w-auto"
            >
              <span className="inline-block self-start rounded-full bg-[#0D2138] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                COLUMN
              </span>
              <h3 className="mt-2.5 line-clamp-2 text-[15px] font-extrabold leading-snug text-[#0D2138]">
                {post.title}
              </h3>
              {post.description && (
                <p className="mt-1.5 line-clamp-3 text-[12.5px] leading-relaxed text-[#7A8798]">
                  {post.description}
                </p>
              )}
              <p className="mt-auto pt-2.5 text-[11px] font-bold text-[#9AA7B8]">
                {formatDate(post.published_at)}
                {post.tags && post.tags.length > 0 ? ` ・ ${post.tags.slice(0, 2).map((t) => `#${t}`).join(' ')}` : ''}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
