// GA4 event tracking helpers (client-side only).
//
// Outbound clicks are classified by WHICH component renders the link, not by
// URL domain alone: the same instagram.com URL is a `partner_click` in the
// Partners section but a `shop_outbound_click` in a shop's Official Links.
// The enhanced-measurement `click` event keeps firing as before; these named
// events exist so each funnel can be measured separately in GA4.

export type AnalyticsEventName =
  | 'shop_outbound_click'
  | 'discord_click'
  | 'amazon_click'
  | 'partner_click'
  | 'esim_click'
  | 'cardlist_click'
  // GA4 recommended event for site search. `search_term` is the parameter
  // GA4 populates the "Search term" reporting dimension from; it also
  // needs a custom dimension registered in the GA4 admin UI to be usable
  // in custom reports / explorations (see PR description).
  | 'view_search_results'
  | 'filter_change';

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    gtag?: (...args: unknown[]) => void;
  }
}

/** Hostname of a URL ('' when unparsable, e.g. relative paths). */
export function linkDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return '';
  }
}

/** Send a GA4 event via gtag. No-op when GA is not loaded (SSR, blockers). */
export function trackEvent(name: AnalyticsEventName, params: AnalyticsParams = {}): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag !== 'function') return;
  const clean: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined) clean[key] = value;
  }
  window.gtag('event', name, clean);
}

/** Standard params for an outbound link click: full URL + hostname. */
export function outboundParams(url: string, extra: AnalyticsParams = {}): AnalyticsParams {
  return { link_url: url, link_domain: linkDomain(url), ...extra };
}
