import { describe, expect, it } from 'vitest';
import type { OpenHours } from '@/types';
import {
  isShopOpenAt,
  normalizeShopSearch,
  shopMatchesSearch,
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
    };

    expect(shopMatchesSearch(shop, 'card shop')).toBe(true);
    expect(shopMatchesSearch(shop, '外神田')).toBe(true);
    expect(shopMatchesSearch(shop, '大阪')).toBe(false);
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
});
