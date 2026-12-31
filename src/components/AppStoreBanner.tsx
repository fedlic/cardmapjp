'use client';

import { useSyncExternalStore } from 'react';
import { ExternalLink, Smartphone, X } from 'lucide-react';

const APP_STORE_URL = 'https://apps.apple.com/jp/app/card-map-jp/id6761031128';
const DISMISS_KEY = 'cardmapjp-app-banner-dismissed-at';
const DISMISS_DAYS = 30;
const DISMISS_MS = DISMISS_DAYS * 24 * 60 * 60 * 1000;
const BANNER_EVENT = 'cardmapjp-app-banner-change';

function shouldShowBanner(): boolean {
  const dismissedAt = window.localStorage.getItem(DISMISS_KEY);
  if (!dismissedAt) return true;

  const dismissedTime = Number(dismissedAt);
  if (!Number.isFinite(dismissedTime) || Date.now() - dismissedTime > DISMISS_MS) {
    window.localStorage.removeItem(DISMISS_KEY);
    return true;
  }

  return false;
}

function subscribe(callback: () => void) {
  window.addEventListener(BANNER_EVENT, callback);
  window.addEventListener('storage', callback);
  return () => {
    window.removeEventListener(BANNER_EVENT, callback);
    window.removeEventListener('storage', callback);
  };
}

export default function AppStoreBanner() {
  const visible = useSyncExternalStore(subscribe, shouldShowBanner, () => false);

  const dismiss = () => {
    window.localStorage.setItem(DISMISS_KEY, String(Date.now()));
    window.dispatchEvent(new Event(BANNER_EVENT));
  };

  if (!visible) return null;

  return (
    <div className="border-b border-[#F5D0C7] bg-[#FFF7ED] px-3 py-2 text-[#7C2D12]">
      <div className="mx-auto flex max-w-6xl items-center gap-3">
        <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-[#E3350D] text-white">
          <Smartphone className="size-4" aria-hidden="true" />
        </div>
        <a
          href={APP_STORE_URL}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-w-0 flex-1 items-center gap-1.5 text-sm font-semibold hover:text-[#E3350D]"
        >
          <span className="truncate">Get the Card Map JP app on the App Store</span>
          <ExternalLink className="size-3.5 shrink-0" aria-hidden="true" />
        </a>
        <button
          type="button"
          onClick={dismiss}
          className="flex size-8 shrink-0 items-center justify-center rounded-md text-[#9A3412] transition-colors hover:bg-[#FED7AA]"
          aria-label="Dismiss App Store banner"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
