import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
} from '@/lib/admin-auth';
import { requireRateLimit } from '@/lib/rate-limit';

export async function POST(request: NextRequest) {
  const limited = await requireRateLimit(request, {
    namespace: 'admin-login',
    limit: 10,
    windowSeconds: 15 * 60,
  });
  if (limited) return limited;

  const { password } = await request.json().catch(() => ({ password: null }));
  const adminPassword = process.env.ADMIN_PASSWORD;

  if (!adminPassword || password !== adminPassword) {
    return NextResponse.json(
      { error: 'Invalid password' },
      { status: 401, headers: { 'Cache-Control': 'no-store' } }
    );
  }

  const token = createAdminSessionToken(adminPassword);

  const response = NextResponse.json(
    { ok: true },
    { headers: { 'Cache-Control': 'no-store' } }
  );
  response.cookies.set(ADMIN_SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: ADMIN_SESSION_MAX_AGE_SECONDS,
    path: '/',
  });

  return response;
}
