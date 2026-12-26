import { describe, expect, it } from 'vitest';
import {
  ESIM_PROVIDERS,
  esimProviderUrl,
  hasAnyEsimUrl,
  isEsimSectionEnabled,
} from './esim';

describe('Travel Essentials (eSIM) slot', () => {
  it('is hidden by default (no flag set)', () => {
    expect(isEsimSectionEnabled({})).toBe(false);
    expect(isEsimSectionEnabled({ NEXT_PUBLIC_ESIM_ENABLED: 'false' })).toBe(false);
    expect(isEsimSectionEnabled({ NEXT_PUBLIC_ESIM_ENABLED: '1' })).toBe(false);
  });

  it('shows only when explicitly enabled', () => {
    expect(isEsimSectionEnabled({ NEXT_PUBLIC_ESIM_ENABLED: 'true' })).toBe(true);
  });

  it('covers exactly the three partnered providers', () => {
    expect(ESIM_PROVIDERS.map((p) => p.id)).toEqual(['tora', 'japan-global', 'saily']);
    expect(ESIM_PROVIDERS.map((p) => p.name)).toEqual([
      'TORA eSIM',
      'JAPAN&GLOBAL eSIM',
      'Saily eSIM',
    ]);
  });

  it('has no affiliate URL configured out of the box', () => {
    for (const provider of ESIM_PROVIDERS) {
      expect(esimProviderUrl(provider, {})).toBeNull();
    }
    expect(hasAnyEsimUrl({})).toBe(false);
  });

  it('accepts an absolute https affiliate URL from env', () => {
    const env = { NEXT_PUBLIC_ESIM_TORA_URL: 'https://example.com/a8-tora' };
    const tora = ESIM_PROVIDERS[0];
    expect(esimProviderUrl(tora, env)).toBe('https://example.com/a8-tora');
    expect(hasAnyEsimUrl(env)).toBe(true);
  });

  it('rejects empty, relative and non-http values', () => {
    const tora = ESIM_PROVIDERS[0];
    expect(esimProviderUrl(tora, { NEXT_PUBLIC_ESIM_TORA_URL: '  ' })).toBeNull();
    expect(esimProviderUrl(tora, { NEXT_PUBLIC_ESIM_TORA_URL: '/relative' })).toBeNull();
    expect(esimProviderUrl(tora, { NEXT_PUBLIC_ESIM_TORA_URL: 'javascript:alert(1)' })).toBeNull();
  });

  it('never carries prices or commission rates in user-facing copy', () => {
    for (const provider of ESIM_PROVIDERS) {
      expect(provider.blurb).not.toMatch(/[%¥$]|\d+\s?percent/i);
      expect(provider.blurbJa).not.toMatch(/[%％¥]|\d+\s?パーセント/);
    }
  });
});
