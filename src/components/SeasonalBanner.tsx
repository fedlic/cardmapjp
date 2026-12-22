import Image from 'next/image';
import Link from 'next/link';
import { TreePine } from 'lucide-react';
import { getActiveSeasonalBanner } from '@/lib/seasonal';

/**
 * Seasonal banner slot: renders the banner defined in src/lib/seasonal.ts
 * while its JST display window is active, and nothing at all outside it.
 * Server component — the window check happens at render time (the top page
 * revalidates every 300s, so the banner appears/disappears on schedule).
 */
export default function SeasonalBanner() {
  const banner = getActiveSeasonalBanner();
  if (!banner) return null;

  const body = (
    <>
      <TreePine
        className={`size-6 shrink-0 sm:size-7 ${banner.image ? 'hidden min-[420px]:block' : ''}`}
        style={{ color: banner.theme.accent }}
        strokeWidth={2.2}
        aria-hidden="true"
      />
      <span className="min-w-0 flex-1">
        <span className="block text-[13.5px] font-extrabold leading-snug text-white sm:text-[15px]">
          {banner.title}
        </span>
        <span className="mt-0.5 block text-[11.5px] font-bold leading-snug text-white/75">
          {banner.subtitle}
        </span>
      </span>
      {banner.image && (
        <Image
          src={banner.image}
          alt={banner.imageAlt ?? ''}
          width={254}
          height={320}
          className="h-14 w-auto shrink-0 -rotate-2 rounded-[10px] shadow-[0_4px_12px_rgba(0,0,0,0.35)] ring-1 ring-white/50 sm:h-[72px]"
        />
      )}
      {banner.cta && banner.href && (
        <span
          className="shrink-0 rounded-full px-3 py-1.5 text-[11.5px] font-extrabold text-[#0D2138]"
          style={{ backgroundColor: banner.theme.accent }}
        >
          {banner.cta}
        </span>
      )}
    </>
  );

  const className =
    'mt-3 flex items-center gap-3 rounded-[18px] border px-4 py-3 shadow-[0_8px_20px_rgba(13,33,56,0.18)]';
  const style = {
    background: banner.theme.background,
    borderColor: banner.theme.border,
  };

  return banner.href ? (
    <Link href={banner.href} className={className} style={style}>
      {body}
    </Link>
  ) : (
    <div className={className} style={style}>
      {body}
    </div>
  );
}
