import { ArrowUpRight, MessagesSquare } from 'lucide-react';

// Below-the-list home sections (v2, map-first): JTI Discord banner, partners,
// release schedule. Design A palette: navy #0D2138 + coral #FF6B57/#FF5A47.
// These render BELOW the shop list so promotion never pushes the map down.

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
    releaseDate: '2027-01-30',
    price: '¥240 (tax incl.)',
    amazon:
      'https://www.amazon.co.jp/s?k=%E3%83%AF%E3%83%B3%E3%83%94%E3%83%BC%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%89%20EB-06&tag=fedlic-22',
  },
  {
    brand: 'Pokémon',
    name: 'Expansion Pack “Hadou Seeker”',
    release: 'Fri, Nov 27, 2026',
    releaseDate: '2026-11-27',
    price: '¥200 (tax incl.)',
    amazon:
      'https://www.amazon.co.jp/s?k=%E3%83%9D%E3%82%B1%E3%83%A2%E3%83%B3%E3%82%AB%E3%83%BC%E3%83%89%20%E6%B3%A2%E5%8B%95%E3%81%AE%E6%8E%A2%E6%B1%82%E8%80%85&tag=fedlic-22',
  },
  {
    brand: 'ONE PIECE',
    name: 'Divine Domination [OP-18]',
    release: 'Sat, Nov 21, 2026',
    releaseDate: '2026-11-21',
    price: '¥240 (tax incl.)',
    amazon:
      'https://www.amazon.co.jp/s?k=%E3%83%AF%E3%83%B3%E3%83%94%E3%83%BC%E3%82%B9%E3%82%AB%E3%83%BC%E3%83%89%20OP-18&tag=fedlic-22',
  },
] as const;

/** Today's date (YYYY-MM-DD) in Asia/Tokyo, for future-only release filtering. */
function todayInTokyo(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function ReleaseScheduleSection() {
  // v2: upcoming releases only — past releases (e.g. the Nov 2026 sets after
  // their release dates) must not linger in a "new releases" section.
  const today = todayInTokyo();
  const upcoming = RELEASES.filter((r) => r.releaseDate >= today);
  if (upcoming.length === 0) return null;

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
          {upcoming.map((r) => (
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
