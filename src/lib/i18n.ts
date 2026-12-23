// Language primitives (i18n Phase 1, 2026-12-23).
//
// English is the site default; Japanese-language visitors get Japanese
// automatically; a manual switch (LanguageSwitcher) stores the choice in the
// `cmj-lang` cookie. This module is framework-free so it can be imported from
// the proxy, server components and client components alike.

export type Lang = 'en' | 'ja';

export const LANG_COOKIE = 'cmj-lang';
export const LANG_COOKIE_MAX_AGE = 60 * 60 * 24 * 365; // 1 year, in seconds

/** Fired on window after the switcher writes the cookie (client only). */
export const LANG_CHANGE_EVENT = 'cmj-lang-change';

export const DEFAULT_LANG: Lang = 'en';

export function isLang(value: unknown): value is Lang {
  return value === 'en' || value === 'ja';
}

/**
 * Parse an Accept-Language header. Among the languages we support (en, ja),
 * the one with the highest quality wins; ties keep header order. Returns 'ja'
 * only when Japanese is preferred over English, otherwise 'en'.
 */
export function parseAcceptLanguage(header: string | null | undefined): Lang {
  if (!header) return DEFAULT_LANG;

  let best: { lang: Lang; q: number } | null = null;
  for (const part of header.split(',')) {
    const [rawTag, ...params] = part.trim().split(';');
    const primary = rawTag.trim().toLowerCase().split('-')[0];
    if (!isLang(primary)) continue;

    let q = 1;
    for (const param of params) {
      const [key, value] = param.trim().split('=');
      if (key === 'q') {
        const parsed = Number.parseFloat(value);
        q = Number.isFinite(parsed) ? parsed : 0;
      }
    }
    if (q <= 0) continue;
    if (!best || q > best.q) best = { lang: primary, q };
  }

  return best?.lang ?? DEFAULT_LANG;
}

/** Effective language: a valid cookie wins over Accept-Language. */
export function resolveLang(
  cookieValue: string | null | undefined,
  acceptLanguage: string | null | undefined
): Lang {
  if (isLang(cookieValue)) return cookieValue;
  return parseAcceptLanguage(acceptLanguage);
}

/** Language a path is presented in: `/ja` prefix → ja, else en. */
export function langFromPathname(pathname: string): Lang {
  return pathname === '/ja' || pathname.startsWith('/ja/') ? 'ja' : 'en';
}

export function blogIndexPath(lang: Lang): string {
  return lang === 'ja' ? '/ja/blog' : '/blog';
}

function isPathOrChild(pathname: string, base: string): boolean {
  return pathname === base || pathname.startsWith(`${base}/`);
}

/** True for `/blog*` and `/ja/blog*` paths. */
export function isBlogPath(pathname: string): boolean {
  return isPathOrChild(pathname, '/blog') || isPathOrChild(pathname, '/ja/blog');
}

/**
 * Counterpart of a blog path in the target language
 * (`/blog/x` ⇄ `/ja/blog/x`). Returns null for non-blog paths.
 */
export function blogCounterpartPath(pathname: string, target: Lang): string | null {
  let rest: string;
  if (isPathOrChild(pathname, '/ja/blog')) rest = pathname.slice('/ja/blog'.length);
  else if (isPathOrChild(pathname, '/blog')) rest = pathname.slice('/blog'.length);
  else return null;
  return `${blogIndexPath(target)}${rest}`;
}

/** Read the language cookie from a `document.cookie`-style string. */
export function readLangCookie(cookieString: string): Lang | null {
  for (const pair of cookieString.split(';')) {
    const [name, ...value] = pair.trim().split('=');
    if (name === LANG_COOKIE) {
      const v = value.join('=');
      return isLang(v) ? v : null;
    }
  }
  return null;
}
