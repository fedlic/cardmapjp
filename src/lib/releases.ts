// Release schedule data mirrored from TCGMAP (tcgmap.fedlic.tokyo), which
// publishes the same products with the same Amazon search links. Product
// names, dates and prices are TCGMAP's published data — do not invent dp
// URLs; unreleased products link to an Amazon search with the affiliate tag.
//
// Shared by the home page release section, the public JSON API
// (/api/public/releases) and the MCP server (release_schedule tool) so the
// three never drift apart.

export interface ReleaseItem {
  brand: string;
  name: string;
  /** Human-readable release date, e.g. "Sat, Jan 30, 2027". */
  release: string;
  /** ISO date (YYYY-MM-DD) of the release. */
  releaseDate: string;
  price: string;
  amazon: string;
}

export const RELEASES: ReleaseItem[] = [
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
];

/** Today's date (YYYY-MM-DD) in Asia/Tokyo, for future-only release filtering. */
export function todayInTokyo(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Tokyo',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

/** Upcoming releases only (release date today or later, JST), soonest first. */
export function getUpcomingReleases(): ReleaseItem[] {
  const today = todayInTokyo();
  return RELEASES.filter((r) => r.releaseDate >= today).sort((a, b) =>
    a.releaseDate.localeCompare(b.releaseDate),
  );
}
