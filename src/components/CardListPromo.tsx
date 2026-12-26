'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { Capacitor } from '@capacitor/core';
import { ArrowRight, ScanLine, X } from 'lucide-react';
import { useLang } from '@/hooks/useLang';
import { outboundParams, trackEvent } from '@/lib/analytics';
import {
  CARDLIST_BANNER_DISMISSED_KEY,
  CARDLIST_BATCH_URL,
  CARDLIST_IMAGE_URL,
  CARDLIST_LIVE_URL,
  CARDLIST_POPUP_LAST_SHOWN_KEY,
  CARDLIST_URL,
  cardListCopy,
  parseLastShown,
  shouldShowCardListPopup,
} from '@/lib/cardlist';

/**
 * CardList cross-promotion (2026-12-26, PON instruction): CardMapJP and
 * CardList are sibling sites by the same developer, so CardList is promoted
 * site-wide from the root layout —
 *  - CardListTopBanner: persistent banner at the very top of every page
 *    (web + native). Dismissible; the dismissal is stored permanently and
 *    the banner renders nothing afterwards, so no blank gap is left.
 *  - CardListInterstitial: first-visit overlay in web browsers only
 *    (never in the Capacitor native app), capped at once per 24 hours via
 *    localStorage. Client-side only after mount, so crawlers still get the
 *    full page HTML. Must be closed by the user (X / Close / ESC).
 * Permanent header/footer links live in layout.tsx.
 */

function trackCardListClick(url: string, placement: string) {
  trackEvent('cardlist_click', outboundParams(url, { placement }));
}

export function CardListTopBanner() {
  const lang = useLang({ browserFallback: true });
  const copy = cardListCopy(lang);
  // Start hidden and reveal after mount only when not dismissed, so a
  // dismissed banner never flashes (and leaves no gap) on later visits.
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    try {
      setIsVisible(localStorage.getItem(CARDLIST_BANNER_DISMISSED_KEY) !== 'true');
    } catch {
      setIsVisible(true);
    }
  }, []);

  if (!isVisible) return null;

  function dismiss() {
    try {
      localStorage.setItem(CARDLIST_BANNER_DISMISSED_KEY, 'true');
    } catch {
      // Storage blocked: still dismiss for this session.
    }
    setIsVisible(false);
  }

  return (
    <section aria-label="CardList" className="bg-[#0D2138] px-3 py-2.5 text-white">
      <div className="mx-auto flex max-w-6xl items-center gap-2.5">
        <a
          href={CARDLIST_URL}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackCardListClick(CARDLIST_URL, 'top_banner')}
          className="flex min-w-0 flex-1 items-center gap-2.5 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-[#FF6B57] text-white">
            <ScanLine className="size-4.5" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="flex items-center gap-2 leading-tight">
              <span className="shrink-0 rounded-full bg-[#FF6B57] px-1.5 py-0.5 text-[10px] font-black tracking-wide">
                {copy.bannerBadge}
              </span>
              <span className="truncate text-sm font-extrabold tracking-tight">
                {copy.bannerTitle}
              </span>
            </span>
            <span className="block truncate text-xs text-white/75">
              {copy.bannerSubtitle}
            </span>
          </span>
          <span className="ml-1 hidden shrink-0 items-center gap-1 rounded-full bg-white px-3 py-1.5 text-xs font-extrabold text-[#0D2138] sm:inline-flex">
            {copy.bannerCta}
            <ArrowRight className="size-3.5" aria-hidden="true" />
          </span>
        </a>
        <button
          type="button"
          aria-label={copy.bannerDismissLabel}
          onClick={dismiss}
          className="inline-flex size-8 shrink-0 items-center justify-center rounded-md text-white/70 transition hover:bg-white/15 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/70"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}

export function CardListInterstitial() {
  const lang = useLang({ browserFallback: true });
  const copy = cardListCopy(lang);
  const [isOpen, setIsOpen] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Web browsers only: the user asked for the popup on browser visits,
    // not on every native-app launch.
    if (Capacitor.isNativePlatform()) return;

    let lastShown: number | null;
    try {
      lastShown = parseLastShown(localStorage.getItem(CARDLIST_POPUP_LAST_SHOWN_KEY));
    } catch {
      lastShown = null;
    }
    if (!shouldShowCardListPopup(lastShown, Date.now())) return;

    const timer = window.setTimeout(() => {
      // Stamp at show time so navigating around (or clicking the CTA into a
      // new tab) never re-triggers it within the 24h window.
      try {
        localStorage.setItem(CARDLIST_POPUP_LAST_SHOWN_KEY, String(Date.now()));
      } catch {
        // Storage blocked: the popup still shows this once per page load.
      }
      setIsOpen(true);
    }, 600);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    closeButtonRef.current?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') setIsOpen(false);
    }
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const close = () => setIsOpen(false);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#0D2138]/70 p-3 backdrop-blur-[2px] sm:items-center sm:p-6"
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="cardlist-promo-title"
        className="relative w-full max-w-md overflow-hidden rounded-[20px] bg-white text-[#0D2138] shadow-[0_24px_60px_rgba(13,33,56,0.4)]"
      >
        <button
          ref={closeButtonRef}
          type="button"
          aria-label={copy.popupCloseLabel}
          onClick={close}
          className="absolute right-3 top-3 z-10 inline-flex size-9 items-center justify-center rounded-full bg-[#0D2138]/85 text-white transition hover:bg-[#0D2138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B57]"
        >
          <X className="size-4.5" aria-hidden="true" />
        </button>
        <div className="flex gap-4 px-5 pt-5 sm:px-6 sm:pt-6">
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-black tracking-wide text-[#FF6B57]">
              {copy.popupBadge}
            </p>
            <h2
              id="cardlist-promo-title"
              className="mt-1.5 text-[21px] font-black leading-snug tracking-tight"
            >
              {copy.popupTitle}
            </h2>
          </div>
          {!imageFailed && (
            <Image
              src={CARDLIST_IMAGE_URL}
              alt={copy.popupImageAlt}
              width={254}
              height={320}
              onError={() => setImageFailed(true)}
              className="h-24 w-auto shrink-0 -rotate-2 rounded-[10px] shadow-[0_6px_16px_rgba(13,33,56,0.25)] ring-1 ring-[#0D2138]/10"
            />
          )}
        </div>
        <p className="px-5 pt-3 text-sm font-medium leading-relaxed text-[#0D2138]/70 sm:px-6">
          {copy.popupBody}
        </p>
        <div className="px-5 pb-5 pt-4 sm:px-6 sm:pb-6">
          <a
            href={CARDLIST_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackCardListClick(CARDLIST_URL, 'interstitial')}
            className="flex min-h-12 items-center justify-center gap-2 rounded-full bg-[#FF6B57] px-4 py-3 text-[15px] font-extrabold text-white shadow-sm transition hover:brightness-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B57] focus-visible:ring-offset-2"
          >
            <ScanLine className="size-5 shrink-0" aria-hidden="true" />
            {copy.popupCta}
          </a>
          <div className="mt-3 flex items-center justify-center gap-2 text-[13px] font-bold">
            <a
              href={CARDLIST_LIVE_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCardListClick(CARDLIST_LIVE_URL, 'interstitial_live')}
              className="rounded-full px-3 py-1.5 text-[#0D2138]/70 transition hover:bg-[#0D2138]/5 hover:text-[#0D2138]"
            >
              {copy.popupLive}
            </a>
            <span aria-hidden="true" className="text-[#0D2138]/25">|</span>
            <a
              href={CARDLIST_BATCH_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackCardListClick(CARDLIST_BATCH_URL, 'interstitial_batch')}
              className="rounded-full px-3 py-1.5 text-[#0D2138]/70 transition hover:bg-[#0D2138]/5 hover:text-[#0D2138]"
            >
              {copy.popupBatch}
            </a>
          </div>
          <button
            type="button"
            onClick={close}
            className="mt-1 w-full rounded-full py-2 text-sm font-bold text-[#0D2138]/55 transition hover:text-[#0D2138] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0D2138]/30"
          >
            {copy.popupClose}
          </button>
        </div>
      </div>
    </div>
  );
}
