'use client';

import { useEffect, useState } from 'react';
import { Capacitor } from '@capacitor/core';
import AdBanner from '@/components/AdBanner';
import NativeAdBanner from '@/components/NativeAdBanner';

interface ShopDetailAdsProps {
  /** AdSense slot for the shop detail page (web only). */
  slot: string;
}

/**
 * Ad slot for shop detail pages, split by platform:
 *
 * - Web browser: AdSense (`AdBanner`), exactly as before.
 * - Native app (Capacitor): AdSense is NOT rendered at all; the AdMob
 *   banner (`NativeAdBanner`) is shown instead.
 *
 * The platform is only known on the client, so the first render outputs an
 * empty placeholder with the same vertical margin. This guarantees the
 * AdSense unit is never mounted (and never requests an ad) inside the app,
 * at the cost of the web ad appearing right after mount — which is when
 * AdSense loads anyway (its fill is triggered from a client effect).
 */
export default function ShopDetailAds({ slot }: ShopDetailAdsProps) {
  const [isNative, setIsNative] = useState<boolean | null>(null);

  useEffect(() => {
    setIsNative(Capacitor.isNativePlatform());
  }, []);

  if (isNative === null) {
    return <div className="my-4" aria-hidden="true" />;
  }

  if (isNative) {
    return <NativeAdBanner />;
  }

  return <AdBanner slot={slot} format="auto" className="my-4" />;
}
