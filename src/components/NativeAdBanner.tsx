'use client';

import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import { AdMob, BannerAdPosition, BannerAdSize } from '@capacitor-community/admob';
import {
  ADMOB_BANNER_AD_UNIT_ANDROID,
  ADMOB_BANNER_AD_UNIT_IOS,
  initAdMobOnce,
} from '@/lib/admob';

/**
 * Reads the bottom safe-area inset in CSS px (CSS px == dp on Android) by
 * measuring a probe element padded with env(safe-area-inset-bottom).
 */
function getBottomSafeAreaInset(): number {
  try {
    const probe = document.createElement('div');
    probe.style.cssText =
      'position:fixed;bottom:0;left:0;width:0;height:0;visibility:hidden;pointer-events:none;' +
      'padding-bottom:env(safe-area-inset-bottom, 0px);';
    document.body.appendChild(probe);
    const inset = parseFloat(getComputedStyle(probe).paddingBottom) || 0;
    probe.remove();
    return Math.max(0, Math.round(inset));
  } catch {
    return 0;
  }
}

/**
 * Height reserved at the very bottom of a page that shows the native
 * banner: adaptive banner height (~60px) plus the bottom safe-area inset,
 * so the page's last content is never hidden behind the overlay banner.
 */
export const NATIVE_BANNER_SPACER_HEIGHT = 'calc(60px + env(safe-area-inset-bottom, 0px))';

/**
 * Spacer placed at the end of a page that shows the native banner.
 * Renders nothing on web, so browser layout is unaffected.
 */
export function NativeBottomSpacer() {
  const [isNative, setIsNative] = useState(false);

  useEffect(() => {
    setIsNative(Capacitor.isNativePlatform());
  }, []);

  if (!isNative) return null;

  return <div aria-hidden="true" style={{ height: NATIVE_BANNER_SPACER_HEIGHT }} />;
}

/**
 * AdMob banner for the Capacitor native app (shop detail pages only).
 *
 * - Web browsers: does nothing (AdSense remains the only ad).
 * - Native: shows an adaptive banner anchored at the bottom of the screen.
 *   The banner is a native overlay, so this component renders no DOM.
 */
export default function NativeAdBanner() {
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;

    let cancelled = false;
    let shown = false;
    const platform = Capacitor.getPlatform();

    (async () => {
      try {
        await initAdMobOnce();
        if (cancelled) return;

        // iOS: the plugin already pins the banner to safeAreaLayoutGuide,
        // so an extra margin would double the inset. Android: the margin is
        // applied from the screen bottom, so add the safe-area inset.
        const margin = platform === 'android' ? getBottomSafeAreaInset() : 0;

        await AdMob.showBanner({
          adId: platform === 'ios' ? ADMOB_BANNER_AD_UNIT_IOS : ADMOB_BANNER_AD_UNIT_ANDROID,
          adSize: BannerAdSize.ADAPTIVE_BANNER,
          position: BannerAdPosition.BOTTOM_CENTER,
          margin,
        });
        shown = true;

        // Unmounted while the banner was loading: tear it down right away.
        if (cancelled) {
          await AdMob.hideBanner().catch(() => {});
          await AdMob.removeBanner().catch(() => {});
        }
      } catch (err) {
        console.warn('[NativeAdBanner] failed to show banner', err);
      }
    })();

    return () => {
      cancelled = true;
      if (!shown) return; // still loading; the async task cleans up itself
      (async () => {
        try {
          await AdMob.hideBanner();
        } catch {
          /* ignore */
        }
        try {
          await AdMob.removeBanner();
        } catch {
          /* ignore */
        }
      })();
    };
  }, []);

  return null;
}
