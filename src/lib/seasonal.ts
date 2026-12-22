/**
 * Seasonal banner slot (2026-12-23): one banner frame sits directly under
 * the search block on the top page, HappyCow-style. Banners are defined here
 * as data — id, JST display window (inclusive both ends), copy, link and
 * theme — and the slot renders NOTHING outside the window, so a banner
 * disappears on its own when the season ends.
 *
 * To swap the banner: edit SEASONAL_BANNERS below (dates + copy + theme)
 * and deploy. No component changes needed.
 */

export interface SeasonalBannerDef {
  id: string;
  /** First day shown, JST, 'YYYY-MM-DD' (inclusive). */
  start: string;
  /** Last day shown, JST, 'YYYY-MM-DD' (inclusive). */
  end: string;
  /** Main line (English-first audience). */
  title: string;
  /** Small Japanese sub-line. */
  subtitle: string;
  /** Optional link target — must be a route/filter that actually exists. */
  href?: string;
  /** Optional call-to-action label rendered at the right edge. */
  cta?: string;
  /** Optional mascot image (public/ path), shown small at the right edge. */
  image?: string;
  /** Alt text for the mascot image. */
  imageAlt?: string;
  theme: {
    /** CSS background for the banner body. */
    background: string;
    /** Border colour (CSS). */
    border: string;
    /** Accent colour for the icon / CTA (CSS). */
    accent: string;
  };
}

export const SEASONAL_BANNERS: SeasonalBannerDef[] = [
  {
    id: 'christmas-2026',
    start: '2026-12-20',
    end: '2026-12-25',
    title: 'Merry Christmas! Find card shops open during the holidays 🎄',
    subtitle: 'クリスマスも営業中のお店を探そう',
    // Open Now is a real filter (FilterBar reads ?open=1).
    href: '/?open=1',
    cta: 'Open Now',
    // Official mascot パックくん, Christmas version (Santa hat + ornament).
    image: '/mascot/pack-kun-christmas.webp',
    imageAlt: 'Pack-kun, the CardMapJP mascot — Christmas version',
    theme: {
      background:
        'linear-gradient(120deg, #0D2138 0%, #123B2A 55%, #5E1224 130%)',
      border: 'rgba(212, 175, 55, 0.45)',
      accent: '#E9C767',
    },
  },
];

// Next season (prepared, intentionally commented out — enable by
// uncommenting and adjusting dates/copy, then deploy):
//
// {
//   id: 'new-year-2027',
//   start: '2027-01-01',
//   end: '2027-01-03',
//   title: 'Happy New Year! Start 2027 with a new hunt 🎍',
//   subtitle: '新年も営業中のお店を探そう',
//   href: '/?open=1',
//   cta: 'Open Now',
//   theme: {
//     background:
//       'linear-gradient(120deg, #0D2138 0%, #3D2C00 60%, #5E1224 130%)',
//     border: 'rgba(212, 175, 55, 0.45)',
//     accent: '#E9C767',
//   },
// },

/** Today's date in Asia/Tokyo as 'YYYY-MM-DD'. */
function todayJst(now: Date): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(now);
}

/**
 * The banner to show right now, or null when no season is active.
 * Date strings compare lexicographically, which matches chronological
 * order for the 'YYYY-MM-DD' format.
 */
export function getActiveSeasonalBanner(
  now: Date = new Date(),
): SeasonalBannerDef | null {
  const today = todayJst(now);
  return (
    SEASONAL_BANNERS.find((b) => b.start <= today && today <= b.end) ?? null
  );
}
