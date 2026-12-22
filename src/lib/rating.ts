/**
 * Weighted (Bayesian average) rating helpers.
 *
 * score = (v * R + m * C) / (v + m)
 *   v = number of reviews (google_review_count ?? 0)
 *   R = the shop's rating (google_rating)
 *   C = mean rating across all rated shops in the input
 *   m = prior weight (how many "virtual" reviews at the mean each shop starts with)
 */

export const BAYES_PRIOR_WEIGHT = 20;

/**
 * "Top Rated" badge rule — a high rating backed by a real review count.
 * Keep in sync with pinCategoryForShop in components/GoogleMapView.tsx,
 * which uses the same thresholds for the coral map pin.
 */
export function isTopRatedShop(shop: {
  google_rating: number | null;
  google_review_count: number | null;
}): boolean {
  return (
    shop.google_rating != null &&
    shop.google_rating >= 4.7 &&
    (shop.google_review_count ?? 0) >= 100
  );
}

interface RatableShop {
  name_en: string;
  google_rating: number | null;
  google_review_count: number | null;
}

function compareName(a: RatableShop, b: RatableShop): number {
  return (a.name_en ?? '').localeCompare(b.name_en ?? '');
}

export function sortByWeightedRating<T extends RatableShop>(
  shops: readonly T[],
  m: number = BAYES_PRIOR_WEIGHT,
): T[] {
  const rated: T[] = [];
  const unrated: T[] = [];
  for (const s of shops) {
    if (s.google_rating == null) unrated.push(s);
    else rated.push(s);
  }

  const mean =
    rated.length > 0
      ? rated.reduce((sum, s) => sum + (s.google_rating as number), 0) / rated.length
      : 0;

  const scored = rated.map((shop) => {
    const v = shop.google_review_count ?? 0;
    const r = shop.google_rating as number;
    return { shop, v, score: (v * r + m * mean) / (v + m) };
  });

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.v !== a.v) return b.v - a.v;
    return compareName(a.shop, b.shop);
  });

  unrated.sort(compareName);

  return [...scored.map((s) => s.shop), ...unrated];
}

interface RecommendedShop extends RatableShop {
  has_inquired?: boolean | null;
}

/**
 * "Recommended" order (おすすめ順) — the default shop sort.
 * Shops that contacted CardMapJP themselves (has_inquired, GOLD ribbon)
 * come first; within each group the order is the Bayesian weighted
 * rating, so the boost never buries the rating signal entirely.
 */
export function sortByRecommended<T extends RecommendedShop>(
  shops: readonly T[],
  m: number = BAYES_PRIOR_WEIGHT,
): T[] {
  const sorted = sortByWeightedRating(shops, m);
  return [
    ...sorted.filter((s) => s.has_inquired),
    ...sorted.filter((s) => !s.has_inquired),
  ];
}
