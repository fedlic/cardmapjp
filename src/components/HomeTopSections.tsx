import { ArrowUpRight, MessagesSquare } from 'lucide-react';
import { getUpcomingReleases } from '@/lib/releases';
import TrackedLink from '@/components/TrackedLink';

// Below-the-list home sections (v2, map-first): JTI Discord banner, partners,
// release schedule. Design A palette: navy #0D2138 + coral #FF6B57/#FF5A47.
// These render BELOW the shop list so promotion never pushes the map down.

export function DiscordBanner() {
  return (
    <section aria-label="Japan TCG Intelligence on Discord" className="px-4 pt-4">
      <TrackedLink
        href="https://discord.gg/NGGVF4nq"
        event="discord_click"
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
      </TrackedLink>
    </section>
  );
}

// Release schedule data lives in src/lib/releases.ts (shared with the
// public API and MCP server).
export function ReleaseScheduleSection() {
  // v2: upcoming releases only — past releases (e.g. the Nov 2026 sets after
  // their release dates) must not linger in a "new releases" section.
  const upcoming = getUpcomingReleases();
  if (upcoming.length === 0) return null;

  return (
    <section aria-label="New Releases" className="px-4 pt-6">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">New Releases</h2>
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
              <TrackedLink
                href={r.amazon}
                event="amazon_click"
                params={{ release_name: r.name }}
                target="_blank"
                rel="sponsored nofollow noopener"
                className="mt-2.5 inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#FF5A47] hover:text-[#FF6B57]"
              >
                View on Amazon
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </TrackedLink>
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
          <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">Partners</h2>
        </div>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {PARTNERS.map((p) => (
            <TrackedLink
              key={p.name}
              href={p.href}
              event="partner_click"
              params={{ partner_name: p.name }}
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
            </TrackedLink>
          ))}
        </div>
      </div>
    </section>
  );
}
