// Cloudflare Web Analytics (cookieless beacon) helpers.
//
// The beacon is only loaded when NEXT_PUBLIC_CF_ANALYTICS_TOKEN is set.
// Without a token the component is a complete no-op, so this can ship
// before the token is issued in the Cloudflare dashboard.

export const CF_BEACON_SRC = 'https://static.cloudflareinsights.com/beacon.min.js';

/** Trimmed token, or null when unset/blank. */
export function cloudflareAnalyticsToken(
  env: Record<string, string | undefined> = process.env,
): string | null {
  const token = env.NEXT_PUBLIC_CF_ANALYTICS_TOKEN?.trim();
  return token ? token : null;
}

export function cloudflareBeaconAttributes(token: string): Record<string, string> {
  return { 'data-cf-beacon': JSON.stringify({ token }) };
}
