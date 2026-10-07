import { describe, expect, it, vi } from 'vitest';
import { NextRequest } from 'next/server';

vi.mock('@/lib/supabase/server', () => ({
  createServerClient: vi.fn(() => {
    throw new Error('service-role client must not be created before authentication');
  }),
}));

import { POST as fetchReviews } from './fetch-reviews/route';
import { POST as saveGoogleReviews } from './google-reviews/route';
import { GET as getInventory, PUT as putInventory } from './inventory/route';
import { POST as logout } from './logout/route';
import {
  DELETE as unbanMember,
  POST as banMember,
} from './members/[id]/ban/route';
import { GET as getMembers } from './members/route';
import { DELETE as deleteReview } from './reviews/[id]/route';
import { GET as getReviews } from './reviews/route';
import { DELETE as deleteShop, PUT as putShop } from './shops/[id]/route';
import { GET as getShops, POST as postShop } from './shops/route';

const params = { params: Promise.resolve({ id: 'test-id' }) };

const protectedHandlers = [
  ['fetch reviews', fetchReviews],
  ['save Google reviews', saveGoogleReviews],
  ['get inventory', getInventory],
  ['put inventory', putInventory],
  ['logout', logout],
  ['get members', getMembers],
  ['get reviews', getReviews],
  ['get shops', getShops],
  ['post shop', postShop],
  ['ban member', (request: NextRequest) => banMember(request, params)],
  ['unban member', (request: NextRequest) => unbanMember(request, params)],
  ['delete review', (request: NextRequest) => deleteReview(request, params)],
  ['put shop', (request: NextRequest) => putShop(request, params)],
  ['delete shop', (request: NextRequest) => deleteShop(request, params)],
] as const;

describe('admin API defense in depth', () => {
  it.each(protectedHandlers)(
    'rejects unauthenticated %s requests before privileged work',
    async (_, handler) => {
      const request = new NextRequest('https://example.test/api/admin');

      const response = await handler(request);

      expect(response.status).toBe(401);
      await expect(response.json()).resolves.toEqual({ error: 'Unauthorized' });
    }
  );
});
