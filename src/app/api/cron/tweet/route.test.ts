import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { isCronRequestAuthorized } from './route';

const ORIGINAL_SECRET = process.env.CRON_SECRET;

describe('isCronRequestAuthorized', () => {
  beforeEach(() => {
    process.env.CRON_SECRET = 'test-cron-secret';
  });

  afterEach(() => {
    if (ORIGINAL_SECRET === undefined) delete process.env.CRON_SECRET;
    else process.env.CRON_SECRET = ORIGINAL_SECRET;
  });

  it('accepts the configured bearer secret', () => {
    const request = new Request('https://example.test/api/cron/tweet', {
      headers: { authorization: 'Bearer test-cron-secret' },
    });

    expect(isCronRequestAuthorized(request)).toBe(true);
  });

  it('does not trust a caller-controlled x-vercel-cron header', () => {
    const request = new Request('https://example.test/api/cron/tweet', {
      headers: { 'x-vercel-cron': '1' },
    });

    expect(isCronRequestAuthorized(request)).toBe(false);
  });

  it('fails closed when the secret is missing', () => {
    delete process.env.CRON_SECRET;
    const request = new Request('https://example.test/api/cron/tweet', {
      headers: { authorization: 'Bearer undefined' },
    });

    expect(isCronRequestAuthorized(request)).toBe(false);
  });
});
