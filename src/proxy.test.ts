import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';
import {
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
} from '@/lib/admin-auth';

vi.mock('@supabase/ssr', () => ({
  createServerClient: vi.fn(() => ({
    auth: {
      getUser: vi.fn().mockResolvedValue({ data: { user: null }, error: null }),
    },
  })),
}));

vi.mock('@/lib/rate-limit', () => ({
  requireRateLimit: vi.fn().mockResolvedValue(null),
}));

import { POST as login } from '@/app/api/admin/login/route';
import { POST as logout } from '@/app/api/admin/logout/route';
import { proxy } from './proxy';

const ADMIN_PASSWORD = 'test-admin-password';
const ORIGINAL_ENV = { ...process.env };

function adminRequest(path: string, token?: string): NextRequest {
  return new NextRequest(`https://example.test${path}`, {
    headers: token ? { cookie: `admin_session=${token}` } : undefined,
  });
}

describe('admin route protection', () => {
  beforeEach(() => {
    process.env.ADMIN_PASSWORD = ADMIN_PASSWORD;
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
    vi.restoreAllMocks();
  });

  it('rejects an unauthenticated admin API request', async () => {
    const response = await proxy(adminRequest('/api/admin/members'));

    expect(response.status).toBe(401);
    await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' });
  });

  it('rejects a forged admin cookie', async () => {
    const forged = `${Date.now()}.${'0'.repeat(64)}`;

    const response = await proxy(adminRequest('/api/admin/shops', forged));

    expect(response.status).toBe(401);
  });

  it('rejects an expired admin cookie', async () => {
    const issuedAt = Date.now() - ADMIN_SESSION_MAX_AGE_SECONDS * 1000;
    const expired = createAdminSessionToken(ADMIN_PASSWORD, issuedAt);

    const response = await proxy(adminRequest('/api/admin/shops', expired));

    expect(response.status).toBe(401);
  });

  it('rejects a cookie issued in the future', async () => {
    const future = createAdminSessionToken(ADMIN_PASSWORD, Date.now() + 1_000);

    const response = await proxy(adminRequest('/api/admin/shops', future));

    expect(response.status).toBe(401);
  });

  it('accepts the cookie produced by a successful login', async () => {
    const loginRequest = new NextRequest('https://example.test/api/admin/login', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ password: ADMIN_PASSWORD }),
    });
    const loginResponse = await login(loginRequest);
    const token = loginResponse.cookies.get('admin_session')?.value;

    expect(loginResponse.status).toBe(200);
    expect(token).toBeDefined();

    const response = await proxy(adminRequest('/api/admin/members', token));
    expect(response.status).toBe(200);
  });

  it('redirects an unauthenticated admin page to login', async () => {
    const response = await proxy(adminRequest('/admin/members'));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(
      'https://example.test/admin/login'
    );
  });

  it.each([
    '/admin/login',
    '/api/admin/login',
    '/api/admin/logout',
    '/api/admin/fetch-reviews',
  ])(
    'allows the public admin path %s without a session',
    async (path) => {
      const response = await proxy(adminRequest(path));

      expect(response.status).toBe(200);
    }
  );

  it('clears an invalid session when logging out', async () => {
    const response = await logout(
      new NextRequest('https://example.test/api/admin/logout', {
        method: 'POST',
        headers: { origin: 'https://example.test' },
      })
    );
    const setCookie = response.headers.get('set-cookie');

    expect(response.status).toBe(200);
    expect(setCookie).toContain('admin_session=');
    expect(setCookie).toContain('Max-Age=0');
  });

  it('rejects a cross-origin logout request', async () => {
    const response = await logout(
      new NextRequest('https://example.test/api/admin/logout', {
        method: 'POST',
        headers: { origin: 'https://attacker.test' },
      })
    );

    expect(response.status).toBe(403);
    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it('rejects logout marked as cross-site by Fetch Metadata', async () => {
    const response = await logout(
      new NextRequest('https://example.test/api/admin/logout', {
        method: 'POST',
        headers: { 'sec-fetch-site': 'cross-site' },
      })
    );

    expect(response.status).toBe(403);
  });

  it.each(['/', '/api/shops'])(
    'does not apply admin authentication to %s',
    async (path) => {
      const response = await proxy(adminRequest(path, 'malformed-cookie'));

      expect(response.status).toBe(200);
    }
  );
});

describe('language entry points', () => {
  beforeEach(() => {
    process.env.NEXT_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY = 'test-anon-key';
  });

  afterEach(() => {
    process.env = { ...ORIGINAL_ENV };
  });

  function langRequest(path: string, headers: Record<string, string> = {}) {
    return new NextRequest(`https://example.test${path}`, { headers });
  }

  it.each([
    ['/blog', 'https://example.test/ja/blog'],
    ['/blog/tokyo-pokemon-card-shops', 'https://example.test/ja/blog/tokyo-pokemon-card-shops'],
  ])('redirects %s for a Japanese browser', async (path, location) => {
    const response = await proxy(langRequest(path, { 'accept-language': 'ja-JP,ja;q=0.9,en;q=0.8' }));

    expect(response.status).toBe(307);
    expect(response.headers.get('location')).toBe(location);
    expect(response.headers.get('set-cookie')).toBeNull();
  });

  it('redirects /blog when the cookie says ja', async () => {
    const response = await proxy(langRequest('/blog', { cookie: 'cmj-lang=ja', 'accept-language': 'en-US' }));

    expect(response.headers.get('location')).toBe('https://example.test/ja/blog');
  });

  it('lets an en cookie override a Japanese browser', async () => {
    const response = await proxy(langRequest('/blog', { cookie: 'cmj-lang=en', 'accept-language': 'ja-JP' }));

    expect(response.status).toBe(200);
  });

  it.each(['/', '/ja/blog', '/regions', '/blogger'])(
    'does not redirect %s for a Japanese browser',
    async (path) => {
      const response = await proxy(langRequest(path, { 'accept-language': 'ja-JP' }));

      expect(response.status).toBe(200);
    }
  );

  it('does not redirect /blog for an English browser', async () => {
    const response = await proxy(langRequest('/blog', { 'accept-language': 'en-US,en;q=0.9' }));

    expect(response.status).toBe(200);
  });
});
