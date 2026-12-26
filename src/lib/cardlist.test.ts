import { describe, expect, it } from 'vitest';
import {
  CARDLIST_POPUP_INTERVAL_MS,
  CARDLIST_POPUP_LAST_SHOWN_KEY,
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

  // TEMPORARY every-visit mode (PON, 2026-12-26): the popup shows on every
  // visit until PON says to restore the 24h cap.
  it('shows the popup on every visit, even if it was just shown', () => {
    const now = 10 * CARDLIST_POPUP_INTERVAL_MS;
    expect(shouldShowCardListPopup(now - 1_000, now)).toBe(true);
    expect(shouldShowCardListPopup(now, now)).toBe(true);
    expect(shouldShowCardListPopup(now - CARDLIST_POPUP_INTERVAL_MS + 1, now)).toBe(true);
    expect(shouldShowCardListPopup(now - CARDLIST_POPUP_INTERVAL_MS, now)).toBe(true);
  });

  it('uses a bumped storage key so the old 24h timestamp is ignored', () => {
    expect(CARDLIST_POPUP_LAST_SHOWN_KEY).toBe(
      'cardmapjp-cardlist-popup-last-shown-v2',
    );
  });

  it('treats unparseable stored values as never shown', () => {
    expect(parseLastShown(null)).toBeNull();
    expect(parseLastShown('not-a-number')).toBeNull();
    expect(parseLastShown('12345')).toBe(12345);
    expect(shouldShowCardListPopup(parseLastShown('junk'), 0)).toBe(true);
  });
});
