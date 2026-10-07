import { createHmac } from 'node:crypto';
import { describe, expect, it } from 'vitest';
import {
  ADMIN_SESSION_MAX_AGE_SECONDS,
  createAdminSessionToken,
  verifyAdminSessionToken,
} from './admin-auth';

const SECRET = 'test-admin-password';
const NOW = 1_800_000_000_000;

describe('admin session tokens', () => {
  it('accepts a correctly signed, unexpired token', () => {
    const token = createAdminSessionToken(SECRET, NOW);

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(true);
  });

  it('accepts the legacy timestamp.HMAC cookie format', () => {
    const timestamp = NOW.toString();
    const legacySignature = createHmac('sha256', SECRET)
      .update(timestamp)
      .digest('hex');

    expect(
      verifyAdminSessionToken(`${timestamp}.${legacySignature}`, SECRET, NOW)
    ).toBe(true);
  });

  it('rejects a missing session', () => {
    expect(verifyAdminSessionToken(undefined, SECRET, NOW)).toBe(false);
  });

  it('rejects a forged signature even when the cookie format is valid', () => {
    const token = `${NOW}.${'0'.repeat(64)}`;

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(false);
  });

  it('rejects a token signed with a different secret', () => {
    const token = createAdminSessionToken('attacker-secret', NOW);

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(false);
  });

  it('accepts a token one millisecond before the expiry boundary', () => {
    const issuedAt = NOW - ADMIN_SESSION_MAX_AGE_SECONDS * 1000 + 1;
    const token = createAdminSessionToken(SECRET, issuedAt);

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(true);
  });

  it('rejects a token exactly at the expiry boundary', () => {
    const issuedAt = NOW - ADMIN_SESSION_MAX_AGE_SECONDS * 1000;
    const token = createAdminSessionToken(SECRET, issuedAt);

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(false);
  });

  it('rejects a token after the expiry boundary', () => {
    const issuedAt = NOW - ADMIN_SESSION_MAX_AGE_SECONDS * 1000 - 1;
    const token = createAdminSessionToken(SECRET, issuedAt);

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(false);
  });

  it('rejects a token issued in the future', () => {
    const token = createAdminSessionToken(SECRET, NOW + 1);

    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(false);
  });

  it.each([
    `${NOW}`,
    `${NOW}.not-hex`,
    `${NOW}.${'0'.repeat(64)}.extra`,
    `not-a-timestamp.${'0'.repeat(64)}`,
  ])('rejects malformed token %s', (token) => {
    expect(verifyAdminSessionToken(token, SECRET, NOW)).toBe(false);
  });
});
