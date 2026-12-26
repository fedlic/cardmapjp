// Travel Essentials (A8.net eSIM affiliates) — home-page section slot.
//
// Status (2026-12-26): CardMapJP is registered with A8.net as a sub-site
// but is still UNDER REVIEW. A8's terms prohibit creating or publishing
// affiliate links while a site is under review, so this module ships the
// section frame ONLY: no affiliate URLs exist anywhere in the codebase
// yet, and the section is hidden by default.
//
// Go-live procedure (after the A8 review passes):
//   1. In the A8 console, open each program's 「広告リンク作成」 page with
//      CardMapJP selected as the appeal site and copy the affiliate URL.
//   2. Set the Vercel env vars below (Production) to those URLs.
//   3. Set NEXT_PUBLIC_ESIM_ENABLED=true and redeploy.
// A card whose URL is unset renders a disabled "Coming soon" button, so a
// partially filled configuration degrades gracefully instead of linking
// nowhere. Commission rates are an internal business detail and are
// NEVER rendered in the UI.
//
// This module is framework-free so the flag/URL logic is unit-testable.

export type EsimProviderId = 'tora' | 'japan-global' | 'saily';

export interface EsimProvider {
  id: EsimProviderId;
  /** Env var that will hold this provider's affiliate URL after approval. */
  envKey: string;
  name: string;
  /** User-facing copy only — no prices, no commission rates. */
  blurb: string;
  blurbJa: string;
}

export const ESIM_PROVIDERS: readonly EsimProvider[] = [
  {
    id: 'tora',
    envKey: 'NEXT_PUBLIC_ESIM_TORA_URL',
    name: 'TORA eSIM',
    blurb:
      'Set it up before your flight and get mobile data the moment you land in Japan — no airport SIM queue.',
    blurbJa: '出発前に設定すれば、日本に着いた瞬間からデータ通信が使えます。',
  },
  {
    id: 'japan-global',
    envKey: 'NEXT_PUBLIC_ESIM_JAPAN_GLOBAL_URL',
    name: 'JAPAN&GLOBAL eSIM',
    blurb:
      'Coverage across Japan for shop-hopping trips beyond Tokyo — keep maps and price checks in your pocket.',
    blurbJa: '東京以外のエリア巡りにも。地図と価格チェックを手元に。',
  },
  {
    id: 'saily',
    envKey: 'NEXT_PUBLIC_ESIM_SAILY_URL',
    name: 'Saily eSIM',
    blurb:
      'A popular pick for international travellers: buy in the app, scan a QR code, and you are online.',
    blurbJa: '海外旅行者に人気。アプリで購入してQRを読むだけで開通します。',
  },
] as const;

/** Env var names, kept in one place so docs and tests stay in sync. */
export const ESIM_ENABLED_ENV_KEY = 'NEXT_PUBLIC_ESIM_ENABLED';

type EnvLike = Record<string, string | undefined>;

/**
 * The section is visible only when explicitly enabled. Production leaves
 * NEXT_PUBLIC_ESIM_ENABLED unset (hidden) until the A8 review passes;
 * preview deployments may set it to "true" to inspect the frame, in which
 * case cards render with disabled placeholder buttons.
 */
export function isEsimSectionEnabled(env: EnvLike): boolean {
  return env[ESIM_ENABLED_ENV_KEY] === 'true';
}

/** A provider's affiliate URL, or null when not configured yet. */
export function esimProviderUrl(provider: EsimProvider, env: EnvLike): string | null {
  const raw = env[provider.envKey]?.trim();
  if (!raw) return null;
  // Only accept absolute http(s) URLs; a malformed value must never turn
  // into a broken or relative link on the home page.
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' || url.protocol === 'http:' ? raw : null;
  } catch {
    return null;
  }
}

/** True when at least one provider has a usable affiliate URL. */
export function hasAnyEsimUrl(env: EnvLike): boolean {
  return ESIM_PROVIDERS.some((p) => esimProviderUrl(p, env) !== null);
}
