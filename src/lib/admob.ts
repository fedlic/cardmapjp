import { AdMob } from '@capacitor-community/admob';

// ---------------------------------------------------------------------------
// AdMob IDs: the ONLY place these are defined.
//
// Real production IDs, issued in the AdMob console on 2026-12-26 for
// CardMapJP (jp.cardmap.app) under publisher pub-8620642498629308.
// Banner ad units:
//   - iOS:     "CardMapJP_ShopDetail_Banner_iOS"
//   - Android: "CardMapJP_ShopDetail_Banner_Android"
// The app IDs must stay in sync with:
//   - ios/App/App/Info.plist            (GADApplicationIdentifier)
//   - android/app/src/main/AndroidManifest.xml
//       (com.google.android.gms.ads.APPLICATION_ID)
// ---------------------------------------------------------------------------

/** Real iOS app ID (issued 2026-12-26). */
export const ADMOB_IOS_APP_ID = 'ca-app-pub-8620642498629308~3372137200';

/** Real Android app ID (issued 2026-12-26). */
export const ADMOB_ANDROID_APP_ID = 'ca-app-pub-8620642498629308~5670997483';

/** Real banner ad unit (iOS): CardMapJP_ShopDetail_Banner_iOS (issued 2026-12-26). */
export const ADMOB_BANNER_AD_UNIT_IOS = 'ca-app-pub-8620642498629308/8353001145';

/** Real banner ad unit (Android): CardMapJP_ShopDetail_Banner_Android (issued 2026-12-26). */
export const ADMOB_BANNER_AD_UNIT_ANDROID = 'ca-app-pub-8620642498629308/9418670807';

let initPromise: Promise<void> | null = null;

/**
 * Initializes the AdMob SDK once per app session. Concurrent and repeated
 * calls share the same promise. If initialization fails, the cached promise
 * is cleared so a later call can retry.
 */
export function initAdMobOnce(): Promise<void> {
  if (!initPromise) {
    initPromise = AdMob.initialize().catch((err: unknown) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}
