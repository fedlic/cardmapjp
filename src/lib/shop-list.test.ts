import { describe, expect, it } from 'vitest';
import type { OpenHours } from '@/types';
import {
  SHOP_LIST_PAGE_SIZE,
  isShopOpenAt,
  nextVisibleCount,
  normalizeShopSearch,
  remainingShopCount,
  shopMatchesSearch,
  shouldHideDiscoverySections,
} from './shop-list';

describe('shop list helpers', () => {
  it('normalizes case and Japanese whitespace for search', () => {
    expect(normalizeShopSearch(' Card\u3000Shop TOKYO ')).toBe('cardshoptokyo');
  });

  it('matches a query against Japanese name, English name, or address', () => {
    const shop = {
      name_jp: 'カードショップ 東京',
      name_en: 'Card Shop Tokyo',
      address_jp: '東京都千代田区外神田1-1',
      address_en: '1-1 Sotokanda, Chiyoda-ku, Tokyo',
    };

    expect(shopMatchesSearch(shop, 'card shop')).toBe(true);
    expect(shopMatchesSearch(shop, '外神田')).toBe(true);
    expect(shopMatchesSearch(shop, 'Chiyoda')).toBe(true);
    expect(shopMatchesSearch(shop, '大阪')).toBe(false);
  });

  it('hides the unfiltered discovery sections only while a list filter context is active', () => {
    const base = { searchQuery: '', activeFilterCount: 0, hasRegion: false, nearMeActive: false };
    expect(shouldHideDiscoverySections(base)).toBe(false);
    expect(shouldHideDiscoverySections({ ...base, searchQuery: 'おたちゅう' })).toBe(true);
    expect(shouldHideDiscoverySections({ ...base, searchQuery: '  ' })).toBe(false);
    expect(shouldHideDiscoverySections({ ...base, activeFilterCount: 1 })).toBe(true);
    expect(shouldHideDiscoverySections({ ...base, hasRegion: true })).toBe(true);
    expect(shouldHideDiscoverySections({ ...base, nearMeActive: true })).toBe(true);
  });

  it('checks opening hours in Japan time', () => {
    const hours: OpenHours = {
      monday: { open: '10:00', close: '20:00' },
    };

    expect(isShopOpenAt(hours, new Date('2026-12-14T05:00:00Z'))).toBe(true);
    expect(isShopOpenAt(hours, new Date('2026-12-14T12:00:00Z'))).toBe(false);
  });

  it('supports hours that cross midnight', () => {
    const hours: OpenHours = {
      monday: { open: '18:00', close: '02:00' },
    };

    expect(isShopOpenAt(hours, new Date('2026-12-14T13:00:00Z'))).toBe(true);
    expect(isShopOpenAt(hours, new Date('2026-12-14T16:00:00Z'))).toBe(true);
    expect(isShopOpenAt(hours, new Date('2026-12-14T06:00:00Z'))).toBe(false);
  });

  it('distinguishes missing hours from a closed day', () => {
    expect(isShopOpenAt(null, new Date('2026-12-14T05:00:00Z'))).toBeUndefined();
    expect(isShopOpenAt({}, new Date('2026-12-14T05:00:00Z'))).toBe(false);
  });

  it('pages the list by SHOP_LIST_PAGE_SIZE and caps at the total', () => {
    expect(SHOP_LIST_PAGE_SIZE).toBe(20);
    expect(nextVisibleCount(20, 100)).toBe(40);
    expect(nextVisibleCount(80, 95)).toBe(95);
    expect(nextVisibleCount(95, 95)).toBe(95);
    expect(nextVisibleCount(0, 7, 5)).toBe(5);
    expect(nextVisibleCount(20, 0)).toBe(0);
  });

  it('counts the shops still hidden behind Show more', () => {
    expect(remainingShopCount(20, 53)).toBe(33);
    expect(remainingShopCount(20, 12)).toBe(0);
    expect(remainingShopCount(53, 53)).toBe(0);
  });
});
