'use client';

import { useSyncExternalStore } from 'react';
import { usePathname } from 'next/navigation';
import {
  LANG_CHANGE_EVENT,
  LANG_COOKIE,
  LANG_COOKIE_MAX_AGE,
  langFromPathname,
  parseAcceptLanguage,
  readLangCookie,
  type Lang,
} from '@/lib/i18n';

function subscribe(onChange: () => void) {
  window.addEventListener(LANG_CHANGE_EVENT, onChange);
  return () => window.removeEventListener(LANG_CHANGE_EVENT, onChange);
}

const getServerSnapshot = (): Lang | null => null;

function cookieSnapshot(): Lang | null {
  return readLangCookie(document.cookie);
}

function cookieOrBrowserSnapshot(): Lang {
  return (
    readLangCookie(document.cookie) ??
    // Client-side stand-in for Accept-Language: navigator.languages is the
    // same user preference list, in preference order.
    parseAcceptLanguage(navigator.languages?.join(',') || navigator.language)
  );
}

/**
 * Effective language on the client: `/ja` path prefix → ja, else the
 * `cmj-lang` cookie, else (with `browserFallback`) the browser language,
 * else en. During SSR / hydration only the pathname is known, so non-/ja
 * pages render 'en' first and update after hydration — this keeps the
 * root layout free of cookies()/headers() and the pages static.
 */
export function useLang({ browserFallback = false }: { browserFallback?: boolean } = {}): Lang {
  const pathname = usePathname() ?? '/';
  const stored = useSyncExternalStore(
    subscribe,
    browserFallback ? cookieOrBrowserSnapshot : cookieSnapshot,
    getServerSnapshot
  );
  if (langFromPathname(pathname) === 'ja') return 'ja';
  return stored ?? 'en';
}

/** Persist the manual language choice and notify useLang subscribers. */
export function setLangCookie(lang: Lang) {
  document.cookie = `${LANG_COOKIE}=${lang}; path=/; max-age=${LANG_COOKIE_MAX_AGE}; SameSite=Lax`;
  window.dispatchEvent(new Event(LANG_CHANGE_EVENT));
}
