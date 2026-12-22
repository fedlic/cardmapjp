import Link from 'next/link';
import { ArrowUpRight, MapPin, MessagesSquare } from 'lucide-react';

// Design A (TCGMAP-unified): navy #0D2138 base + coral #FF6B57/#FF5A47 accent.
// Server-rendered top-of-home sections: hero, JTI Discord banner, partners.

const HERO_AREAS = [
  { slug: 'akihabara', label: '秋葉原' },
  { slug: 'ikebukuro', label: '池袋' },
  { slug: 'nipponbashi', label: '大阪・日本橋' },
  { slug: 'osu', label: '名古屋・大須' },
  { slug: 'tenjin-hakata', label: '福岡・天神' },
] as const;

export function HomeHero({ counts }: { counts: { shops: number; areas: number } | null }) {
  return (
    <section className="bg-[#0D2138] text-white">
      <div className="mx-auto max-w-6xl px-4 pt-8 pb-7">
        <p className="text-[10px] font-extrabold tracking-[0.28em] text-[#FF6B57]">
          JAPAN TCG SHOP MAP
        </p>
        <h1 className="mt-2 text-[28px] font-black leading-tight tracking-tight sm:text-4xl">
          日本全国のカードショップを、
          <br className="sm:hidden" />
          地図で探そう。
        </h1>
        <p className="mt-2.5 max-w-xl text-[13.5px] font-medium leading-relaxed text-white/70">
          Pokemon &amp; TCG shops across Japan — with English support info, directions,
          and visitor tips.
        </p>
        {counts && (
          <p className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm font-bold">
            <MapPin className="size-4 text-[#FF6B57]" aria-hidden="true" />
            <span>
              全国 <span className="text-[#FF6B57]">{counts.shops}</span> 店舗
              <span className="mx-1.5 text-white/40">/</span>
              <span className="text-[#FF6B57]">{counts.areas}</span> エリア掲載中
            </span>
          </p>
        )}
        <div className="mt-4 flex gap-2 overflow-x-auto scrollbar-hide">
          {HERO_AREAS.map((a) => (
            <Link
              key={a.slug}
              href={`/regions/${a.slug}`}
              className="shrink-0 rounded-full border border-white/25 px-3.5 py-1.5 text-[12.5px] font-bold text-white/90 transition-colors hover:border-[#FF6B57] hover:text-white"
            >
              {a.label}
            </Link>
          ))}
          <Link
            href="/regions"
            className="shrink-0 rounded-full bg-[#FF6B57] px-3.5 py-1.5 text-[12.5px] font-extrabold text-white transition-colors hover:bg-[#FF5A47]"
          >
            全エリアを見る
          </Link>
        </div>
      </div>
    </section>
  );
}

export function DiscordBanner() {
  return (
    <section aria-label="Japan TCG Intelligence on Discord" className="px-4 pt-4">
      <a
        href="https://discord.gg/NGGVF4nq"
        target="_blank"
        rel="noopener noreferrer"
        className="group mx-auto flex max-w-6xl items-center gap-3.5 rounded-[22px] bg-[#5865F2] p-4 text-white shadow-[0_10px_28px_rgba(88,101,242,0.35)] transition-shadow hover:shadow-[0_14px_34px_rgba(88,101,242,0.45)] sm:p-5"
      >
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/15">
          <MessagesSquare className="size-5.5" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-black leading-snug sm:text-base">
            Join Japan TCG Intelligence on Discord
          </span>
          <span className="mt-0.5 block text-[12px] font-semibold leading-relaxed text-white/85">
            Daily Japanese TCG shop prices / 日本のTCG価格を毎日配信
          </span>
        </span>
        <ArrowUpRight
          className="size-5 shrink-0 text-white/80 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
          aria-hidden="true"
        />
      </a>
    </section>
  );
}

// Release schedule data mirrored from TCGMAP (tcgmap.fedlic.tokyo), which
// publishes the same products with the same Amazon search links. Product
// names, dates and prices are TCGMAP's published data — do not invent dp
// URLs; unreleased products link to an Amazon search with the affiliate tag.
const RELEASES = [
  {
    brand: 'ONE PIECE',
    name: 'EAST BLUE [EB-06]',
    release: 'Sat, Jan 30, 2027',
    price: '¥240 (tax incl.)',
    amazon:
      'https://www.amazon.co.jp/s?k=%E3%83%AF%E3%83%B3%E3%83%94%E3%83%BC%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%89%20EB-06&tag=fedlic-22',
  },
  {
    brand: 'Pokémon',
    name: 'Expansion Pack “Hadou Seeker”',
    release: 'Fri, Nov 27, 2026',
    price: '¥200 (tax incl.)',
    amazon:
      'https://www.amazon.co.jp/s?k=%E3%83%9D%E3%82%B1%E3%83%A2%E3%83%B3%E3%82%AB%E3%83%BC%E3%83%89%20%E6%B3%A2%E5%8B%95%E3%81%AE%E6%8E%A2%E6%B1%82%E8%80%85&tag=fedlic-22',
  },
  {
    brand: 'ONE PIECE',
    name: 'Divine Domination [OP-18]',
    release: 'Sat, Nov 21, 2026',
    price: '¥240 (tax incl.)',
    amazon:
      'https://www.amazon.co.jp/s?k=%E3%83%AF%E3%83%B3%E3%83%94%E3%83%BC%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%89%20OP-18&tag=fedlic-22',
  },
] as const;

export function ReleaseScheduleSection() {
  return (
    <section aria-label="発売スケジュール" className="px-4 pt-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">発売スケジュール</h2>
          <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#9AA7B8]">
            NEW RELEASES
          </span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {RELEASES.map((r) => (
            <div
              key={r.name}
              className="rounded-3xl border border-[#E3E9F2] bg-white p-4 shadow-[0_4px_16px_rgba(13,33,56,0.05)]"
            >
              <span className="inline-block rounded-full bg-[#0D2138] px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-white">
                {r.brand}
              </span>
              <h3 className="mt-2 text-[15px] font-extrabold leading-snug text-[#0D2138]">
                {r.name}
              </h3>
              <p className="mt-1 text-[12px] font-semibold text-[#7A8798]">
                Release: {r.release} ・ {r.price}
              </p>
              <a
                href={r.amazon}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#FF5A47] hover:text-[#FF6B57]"
              >
                Amazonで見る
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

const PARTNERS = [
  {
    name: 'GenieTCG',
    href: 'https://www.instagram.com/genietcg',
    meta: 'Singapore Partner',
    detail: 'Instagram: @genietcg',
  },
  {
    name: 'Card Galaxy',
    href: 'https://cardgalaxy.co.uk/',
    meta: 'UK Partner',
    detail: 'cardgalaxy.co.uk',
  },
] as const;

export function PartnersSection() {
  return (
    <section aria-label="Partners" className="px-4 pt-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">海外パートナー</h2>
          <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#9AA7B8]">PARTNERS</span>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PARTNERS.map((p) => (
            <a
              key={p.name}
              href={p.href}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 rounded-3xl border border-[#E3E9F2] bg-white p-4 shadow-[0_4px_16px_rgba(13,33,56,0.05)] transition-shadow hover:shadow-[0_8px_24px_rgba(13,33,56,0.10)]"
            >
              <span className="min-w-0">
                <span className="block text-[16px] font-extrabold text-[#0D2138]">{p.name}</span>
                <span className="mt-0.5 block text-[12px] font-semibold text-[#7A8798]">
                  {p.meta} ・ {p.detail}
                </span>
              </span>
              <ArrowUpRight
                className="size-5 shrink-0 text-[#FF5A47] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
                aria-hidden="true"
              />
            </a>
          ))}
        </div>
      </div>
    </section>
  );
}
