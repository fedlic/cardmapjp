import { describe, expect, it } from 'vitest';
import { CF_BEACON_SRC, cloudflareAnalyticsToken, cloudflareBeaconAttributes } from './cloudflare-analytics';

describe('cloudflareAnalyticsToken', () => {
  it('returns null when the token is unset or blank (component stays no-op)', () => {
    expect(cloudflareAnalyticsToken({})).toBeNull();
    expect(cloudflareAnalyticsToken({ NEXT_PUBLIC_CF_ANALYTICS_TOKEN: '' })).toBeNull();
    expect(cloudflareAnalyticsToken({ NEXT_PUBLIC_CF_ANALYTICS_TOKEN: '   ' })).toBeNull();
  });

  it('returns the trimmed token when set', () => {
    expect(cloudflareAnalyticsToken({ NEXT_PUBLIC_CF_ANALYTICS_TOKEN: ' abc123 ' })).toBe('abc123');
  });
});

describe('cloudflareBeaconAttributes', () => {
  it('builds the data-cf-beacon attribute Cloudflare expects', () => {
    expect(CF_BEACON_SRC).toBe('https://static.cloudflareinsights.com/beacon.min.js');
    expect(cloudflareBeaconAttributes('abc123')).toEqual({
      'data-cf-beacon': JSON.stringify({ token: 'abc123' }),
    });
  });
});
