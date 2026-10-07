import { NextRequest, NextResponse } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  requireAdminApiAuth,
} from '@/lib/admin-auth';

export async function POST(request: NextRequest) {
  const unauthorized = requireAdminApiAuth(request);
  if (unauthorized) return unauthorized;

  const response = NextResponse.json({ ok: true });
  response.cookies.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 0,
    path: '/',
  });
  return response;
}
