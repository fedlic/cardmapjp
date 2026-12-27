import { afterEach, describe, expect, it, vi } from 'vitest';
import { linkDomain, outboundParams, trackEvent } from './analytics';

describe('linkDomain', () => {
  it('extracts the hostname', () => {
    expect(linkDomain('https://discord.gg/NGGVF4nq')).toBe('discord.gg');
    expect(linkDomain('https://www.amazon.co.jp/s?k=tcg&tag=fedlic-22')).toBe('www.amazon.co.jp');
    expect(linkDomain('https://x.com/some_shop')).toBe('x.com');
  });

  it('returns empty string for relative or invalid URLs', () => {
    expect(linkDomain('/shops/123')).toBe('');
    expect(linkDomain('not a url')).toBe('');
  });
});

describe('outboundParams', () => {
  it('includes link_url and link_domain plus extras', () => {
    expect(outboundParams('https://cardgalaxy.co.uk/', { partner_name: 'Card Galaxy' })).toEqual({
      link_url: 'https://cardgalaxy.co.uk/',
      link_domain: 'cardgalaxy.co.uk',
      partner_name: 'Card Galaxy',
    });
  });
});

describe('trackEvent', () => {
  afterEach(() => {
    delete (globalThis as { window?: unknown }).window;
    vi.restoreAllMocks();
  });

  it('sends the event through window.gtag with undefined params dropped', () => {
    const gtag = vi.fn();
    (globalThis as { window?: unknown }).window = { gtag };

    trackEvent('shop_outbound_click', {
      link_url: 'https://example.jp/',
      link_domain: 'example.jp',
      shop_id: '42',
      shop_name: undefined,
    });

    expect(gtag).toHaveBeenCalledWith('event', 'shop_outbound_click', {
      link_url: 'https://example.jp/',
      link_domain: 'example.jp',
      shop_id: '42',
    });
  });

  it('is a no-op when gtag is not loaded', () => {
    (globalThis as { window?: unknown }).window = {};
    expect(() => trackEvent('discord_click', { link_url: 'https://discord.gg/x' })).not.toThrow();
  });

  it('sends view_search_results with search_term and results_count', () => {
    const gtag = vi.fn();
    (globalThis as { window?: unknown }).window = { gtag };

    trackEvent('view_search_results', { search_term: 'akihabara', results_count: 12 });

    expect(gtag).toHaveBeenCalledWith('event', 'view_search_results', {
      search_term: 'akihabara',
      results_count: 12,
    });
  });

  it('sends filter_change with filter kind, value and results_count', () => {
    const gtag = vi.fn();
    (globalThis as { window?: unknown }).window = { gtag };

    trackEvent('filter_change', {
      filter_key: 'en',
      filter_value: 'on',
      active_filters: 'en,psa',
      results_count: 5,
    });

    expect(gtag).toHaveBeenCalledWith('event', 'filter_change', {
      filter_key: 'en',
      filter_value: 'on',
      active_filters: 'en,psa',
      results_count: 5,
    });
  });
});
