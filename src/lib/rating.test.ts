import { describe, expect, it } from 'vitest';
import { sortByRecommended, sortByWeightedRating } from './rating';

interface TestShop {
  name_en: string;
  google_rating: number | null;
  google_review_count: number | null;
  has_inquired?: boolean;
}

const shop = (name_en: string, rating: number | null, count: number | null, gold = false): TestShop => ({
  name_en,
  google_rating: rating,
  google_review_count: count,
  has_inquired: gold,
});

describe('sortByRecommended', () => {
  it('puts inquired (GOLD) shops first, weighted rating within each group', () => {
    const shops = [
      shop('Top Rated', 4.9, 900),
      shop('Gold Low', 4.2, 30, true),
      shop('Mid Rated', 4.6, 200),
      shop('Gold High', 4.8, 500, true),
    ];
    const names = sortByRecommended(shops).map((s) => s.name_en);
    expect(names).toEqual(['Gold High', 'Gold Low', 'Top Rated', 'Mid Rated']);
  });

  it('matches sortByWeightedRating when no shop has inquired', () => {
    const shops = [shop('A', 4.9, 10), shop('B', 4.5, 800), shop('C', null, null)];
    expect(sortByRecommended(shops).map((s) => s.name_en)).toEqual(
      sortByWeightedRating(shops).map((s) => s.name_en),
    );
  });

  it('keeps unrated GOLD shops ahead of rated non-GOLD shops', () => {
    const shops = [shop('Rated', 4.9, 900), shop('Gold Unrated', null, null, true)];
    expect(sortByRecommended(shops).map((s) => s.name_en)).toEqual(['Gold Unrated', 'Rated']);
  });
});
