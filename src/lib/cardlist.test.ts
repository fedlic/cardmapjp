import { describe, expect, it } from 'vitest';
import {
  CARDLIST_POPUP_INTERVAL_MS,
  CARDLIST_URL,
  parseLastShown,
  shouldShowCardListPopup,
} from './cardlist';

describe('CardList cross-promo', () => {
  it('points at the CardList scanner landing page', () => {
    expect(CARDLIST_URL).toBe('https://fedlic.tokyo/scanner.html');
  });

  it('shows the popup when it has never been shown', () => {
    expect(shouldShowCardListPopup(null, 1_000_000)).toBe(true);
  });

  it('caps the popup at once per 24 hours', () => {
    const now = 10 * CARDLIST_POPUP_INTERVAL_MS;
    expect(shouldShowCardListPopup(now - 1_000, now)).toBe(false);
    expect(shouldShowCardListPopup(now - CARDLIST_POPUP_INTERVAL_MS + 1, now)).toBe(false);
    expect(shouldShowCardListPopup(now - CARDLIST_POPUP_INTERVAL_MS, now)).toBe(true);
  });

  it('treats unparseable stored values as never shown', () => {
    expect(parseLastShown(null)).toBeNull();
    expect(parseLastShown('not-a-number')).toBeNull();
    expect(parseLastShown('12345')).toBe(12345);
    expect(shouldShowCardListPopup(parseLastShown('junk'), 0)).toBe(true);
  });
});
