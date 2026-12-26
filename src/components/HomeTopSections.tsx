import { ArrowUpRight, MessagesSquare, Wifi } from 'lucide-react';
import { getUpcomingReleases } from '@/lib/releases';
import {
  ESIM_PROVIDERS,
  esimProviderUrl,
  isEsimSectionEnabled,
} from '@/lib/esim';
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

// Travel Essentials — A8.net eSIM affiliate slot (frame only, 2026-12-26).
// CardMapJP's A8 sub-site registration is under review and A8's terms
// prohibit publishing affiliate links during review, so: the section is
// hidden unless NEXT_PUBLIC_ESIM_ENABLED=true, and a provider card only
// becomes a link once its affiliate URL env var is set (see src/lib/esim.ts
// for the go-live procedure). Until then the button is a disabled
// "Coming soon" placeholder and NO href is rendered. The "PR / Affiliate"
// label is part of the frame so disclosure (ステマ規制) ships with the slot,
// not as an afterthought.
export function TravelEssentialsSection() {
  if (!isEsimSectionEnabled(process.env)) return null;

  return (
    <section aria-label="Travel Essentials for Collectors" className="px-4 pt-8">
      <div className="mx-auto max-w-6xl">
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[19px] font-black tracking-tight text-[#0D2138]">
            Coming to Japan? Travel Essentials for Collectors
          </h2>
          <span className="rounded-full border border-[#E3E9F2] bg-white px-2.5 py-0.5 text-[10px] font-extrabold tracking-wider text-[#7A8798]">
            PR / Affiliate
          </span>
        </div>
        <p className="mb-3 text-[12.5px] font-semibold leading-relaxed text-[#7A8798]">
          Stay connected while you hunt for cards — an eSIM gets you mobile data from the moment you land.
          <span className="mt-0.5 block text-[11.5px]">
            日本に着いたらすぐ使えるeSIMで、カード探しの地図も価格チェックもそのまま手元に。
          </span>
        </p>
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {ESIM_PROVIDERS.map((provider) => {
            const url = esimProviderUrl(provider, process.env);
            return (
              <div
                key={provider.id}
                className="rounded-3xl border border-[#E3E9F2] bg-white p-4 shadow-[0_4px_16px_rgba(13,33,56,0.05)]"
              >
                <span className="flex size-10 items-center justify-center rounded-[12px] bg-[#FFF1EF] text-[#FF5A47]">
                  <Wifi className="size-5" aria-hidden="true" />
                </span>
                <h3 className="mt-2.5 text-[15px] font-extrabold leading-snug text-[#0D2138]">
                  {provider.name}
                </h3>
                <p className="mt-1 text-[12.5px] font-semibold leading-relaxed text-[#7A8798]">
                  {provider.blurb}
                </p>
                <p className="mt-1 text-[11.5px] font-semibold leading-relaxed text-[#9AA7B8]">
                  {provider.blurbJa}
                </p>
                {url ? (
                  <TrackedLink
                    href={url}
                    event="esim_click"
                    params={{ esim_provider: provider.id }}
                    target="_blank"
                    rel="sponsored nofollow noopener"
                    className="mt-3 inline-flex items-center gap-1 text-[12.5px] font-extrabold text-[#FF5A47] hover:text-[#FF6B57]"
                  >
                    Get this eSIM
                    <ArrowUpRight className="size-3.5" aria-hidden="true" />
                  </TrackedLink>
                ) : (
                  <span
                    aria-disabled="true"
                    className="mt-3 inline-flex cursor-not-allowed items-center gap-1 rounded-full bg-[#F1F4F8] px-3 py-1 text-[12px] font-extrabold text-[#9AA7B8]"
                  >
                    Coming soon
                  </span>
                )}
              </div>
            );
          })}
        </div>
        <p className="mt-2.5 text-[11px] font-semibold text-[#9AA7B8]">
          PR: this section contains affiliate links. / 広告: このセクションにはアフィリエイトリンクを含みます。
        </p>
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
