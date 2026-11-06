import { describe, expect, it } from 'vitest';
import { NextRequest } from 'next/server';
import { createRateLimitKey } from './rate-limit';

describe('createRateLimitKey', () => {
  it('is stable for the same namespace and client address', () => {
    const request = new NextRequest('https://example.com/api/test', {
      headers: { 'x-forwarded-for': '203.0.113.10, 10.0.0.1' },
    });

    expect(createRateLimitKey(request, 'admin-login')).toBe(
      createRateLimitKey(request, 'admin-login')
    );
    expect(createRateLimitKey(request, 'admin-login')).toMatch(/^[a-f0-9]{64}$/);
  });

  it('separates routes sharing the same client address', () => {
    const request = new NextRequest('https://example.com/api/test', {
      headers: { 'x-real-ip': '203.0.113.10' },
    });

    expect(createRateLimitKey(request, 'admin-login')).not.toBe(
      createRateLimitKey(request, 'generate-summary')
    );
  });
});
