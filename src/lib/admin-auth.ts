import { createHmac, timingSafeEqual } from 'node:crypto';
import { NextRequest, NextResponse } from 'next/server';

export const ADMIN_SESSION_COOKIE = 'admin_session';
export const ADMIN_SESSION_MAX_AGE_SECONDS = 24 * 60 * 60;

const SIGNATURE_PATTERN = /^[a-f0-9]{64}$/;
const TIMESTAMP_PATTERN = /^\d+$/;

export function createAdminSessionToken(
  secret: string,
  now = Date.now()
): string {
  const timestamp = now.toString();
  const signature = createHmac('sha256', secret)
    .update(timestamp)
    .digest('hex');

  return `${timestamp}.${signature}`;
}

export function verifyAdminSessionToken(
  token: string | undefined,
  secret: string | undefined,
  now = Date.now()
): boolean {
  if (!token || !secret) return false;

  const parts = token.split('.');
  if (parts.length !== 2) return false;

  const [timestamp, signature] = parts;
  if (
    !TIMESTAMP_PATTERN.test(timestamp) ||
    !SIGNATURE_PATTERN.test(signature)
  ) {
    return false;
  }

  const issuedAt = Number(timestamp);
  if (!Number.isSafeInteger(issuedAt)) return false;

  const age = now - issuedAt;
  if (age < 0 || age >= ADMIN_SESSION_MAX_AGE_SECONDS * 1000) {
    return false;
  }

  const expectedSignature = createHmac('sha256', secret)
    .update(timestamp)
    .digest();
  const receivedSignature = Buffer.from(signature, 'hex');

  return (
    receivedSignature.length === expectedSignature.length &&
    timingSafeEqual(receivedSignature, expectedSignature)
  );
}

export function isAdminRequestAuthenticated(request: NextRequest): boolean {
  return verifyAdminSessionToken(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value,
    process.env.ADMIN_PASSWORD
  );
}

export function requireAdminApiAuth(
  request: NextRequest
): NextResponse | null {
  if (isAdminRequestAuthenticated(request)) return null;

  return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
}
