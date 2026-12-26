// CardList (カードスキャナー) cross-promotion — sibling product by the same
// developer (FEDLIC TOKYO). CardMapJP gets hundreds of visitors a day, so
// CardList is promoted site-wide: a top banner, a once-per-24h web-only
// interstitial, and permanent header/footer links (wired in layout.tsx).
//
// This module is framework-free so the frequency-cap logic is unit-testable.

import type { Lang } from './i18n';

/** Primary destination: the CardList landing page / scanner entry. */
export const CARDLIST_URL = 'https://fedlic.tokyo/scanner.html';
/** Deep options offered inside the interstitial. */
export const CARDLIST_LIVE_URL = 'https://fedlic.tokyo/cardlist/live.php';
export const CARDLIST_BATCH_URL = 'https://fedlic.tokyo/cardlist/';

/** CardList card-back artwork (FEDLIC mascot card). Verified live 2026-12-26. */
export const CARDLIST_IMAGE_URL =
  'https://fedlic.tokyo/assets/card/fedlic-back-current-2line-clean.webp';

/** localStorage key: timestamp (ms) of the last interstitial display. */
export const CARDLIST_POPUP_LAST_SHOWN_KEY = 'cardmapjp-cardlist-popup-last-shown';
/** localStorage key: top banner dismissed (permanent, like AppDownloadBanner). */
export const CARDLIST_BANNER_DISMISSED_KEY = 'cardmapjp-cardlist-banner-dismissed';

/** Interstitial frequency cap: at most once per 24 hours. */
export const CARDLIST_POPUP_INTERVAL_MS = 24 * 60 * 60 * 1000;

/**
 * True when the interstitial may show: never shown before, an unparseable
 * stored value (treat as never shown), or the 24h cap has elapsed.
 */
export function shouldShowCardListPopup(
  lastShownMs: number | null,
  nowMs: number,
): boolean {
  if (lastShownMs === null || !Number.isFinite(lastShownMs)) return true;
  return nowMs - lastShownMs >= CARDLIST_POPUP_INTERVAL_MS;
}

/** Parse a stored localStorage value into a timestamp, or null. */
export function parseLastShown(raw: string | null): number | null {
  if (!raw) return null;
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : null;
}

export interface CardListCopy {
  bannerBadge: string;
  bannerTitle: string;
  bannerSubtitle: string;
  bannerCta: string;
  bannerDismissLabel: string;
  navLabel: string;
  popupBadge: string;
  popupTitle: string;
  popupBody: string;
  popupCta: string;
  popupLive: string;
  popupBatch: string;
  popupClose: string;
  popupCloseLabel: string;
  popupImageAlt: string;
  footerScanner: string;
  footerLive: string;
  footerBatch: string;
}

const COPY: Record<Lang, CardListCopy> = {
  en: {
    bannerBadge: 'NEW',
    bannerTitle: 'CardList Pokémon Card Scanner',
    bannerSubtitle: 'Scan a card, get its price instantly. Free to try',
    bannerCta: 'Try it free',
    bannerDismissLabel: 'Dismiss CardList banner',
    navLabel: 'Card Scanner',
    popupBadge: 'New from the CardMapJP team',
    popupTitle: 'Found a card? Check its price in seconds.',
    popupBody:
      'CardList scans a Pokémon card with your camera and shows its market price right away. No sign-up needed to try — find out what the card in your hand is worth before you buy or sell.',
    popupCta: 'Try CardList Scanner — Free',
    popupLive: 'Live Scan',
    popupBatch: 'Batch Scan',
    popupClose: 'Maybe later',
    popupCloseLabel: 'Close CardList announcement',
    popupImageAlt: 'CardList card scanner artwork',
    footerScanner: 'CardList — Card Scanner',
    footerLive: 'CardList — Live Scan',
    footerBatch: 'CardList — Batch Scan',
  },
  ja: {
    bannerBadge: '新登場',
    bannerTitle: 'CardList ポケモンカードスキャナー',
    bannerSubtitle: 'カードをスキャンするだけで価格がすぐ分かる。無料で試せます',
    bannerCta: '無料で試す',
    bannerDismissLabel: 'CardListのバナーを閉じる',
    navLabel: 'カードスキャナー',
    popupBadge: 'CardMapJPと同じ開発者からの新サービス',
    popupTitle: '見つけたカード、いくらかすぐ分かります。',
    popupBody:
      'CardListはポケモンカードをカメラでスキャンすると、その場で市場価格を表示するスキャナーです。登録なしで試せます。買う前に、売る前に、手元のカードの価値をチェックしましょう。',
    popupCta: 'CardListスキャナーを無料で試す',
    popupLive: 'ライブスキャン',
    popupBatch: 'まとめてスキャン',
    popupClose: 'あとで',
    popupCloseLabel: 'CardListのお知らせを閉じる',
    popupImageAlt: 'CardList カードスキャナーのイラスト',
    footerScanner: 'CardList（カードスキャナー）',
    footerLive: 'CardList（ライブスキャン）',
    footerBatch: 'CardList（まとめてスキャン）',
  },
};

export function cardListCopy(lang: Lang): CardListCopy {
  return COPY[lang];
}
