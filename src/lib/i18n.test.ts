import { describe, expect, it } from 'vitest';
import {
  blogCounterpartPath,
  isBlogPath,
  langFromPathname,
  parseAcceptLanguage,
  readLangCookie,
  resolveLang,
} from './i18n';

describe('parseAcceptLanguage', () => {
  it.each([
    [null, 'en'],
    ['', 'en'],
    ['ja', 'ja'],
    ['ja-JP,ja;q=0.9,en-US;q=0.8,en;q=0.7', 'ja'],
    ['en-US,en;q=0.9,ja;q=0.8', 'en'],
    ['en;q=0.5,ja;q=0.8', 'ja'],
    ['zh-CN,fr;q=0.9', 'en'],
    ['zh-CN,ja;q=0.9,en;q=0.8', 'ja'],
    ['ja;q=0,en', 'en'],
    ['*', 'en'],
  ] as const)('%s → %s', (header, expected) => {
    expect(parseAcceptLanguage(header)).toBe(expected);
  });
});

describe('resolveLang', () => {
  it('lets a valid cookie win over Accept-Language', () => {
    expect(resolveLang('en', 'ja-JP')).toBe('en');
    expect(resolveLang('ja', 'en-US')).toBe('ja');
  });

  it('ignores an invalid cookie', () => {
    expect(resolveLang('fr', 'ja-JP')).toBe('ja');
    expect(resolveLang(undefined, undefined)).toBe('en');
  });
});

describe('paths', () => {
  it('derives the language from the /ja prefix', () => {
    expect(langFromPathname('/ja')).toBe('ja');
    expect(langFromPathname('/ja/blog/x')).toBe('ja');
    expect(langFromPathname('/japan')).toBe('en');
    expect(langFromPathname('/blog')).toBe('en');
  });

  it('detects blog paths', () => {
    expect(isBlogPath('/blog')).toBe(true);
    expect(isBlogPath('/blog/x')).toBe(true);
    expect(isBlogPath('/ja/blog/x')).toBe(true);
    expect(isBlogPath('/blogger')).toBe(false);
    expect(isBlogPath('/regions')).toBe(false);
  });

  it('maps blog paths to their counterpart', () => {
    expect(blogCounterpartPath('/blog', 'ja')).toBe('/ja/blog');
    expect(blogCounterpartPath('/blog/a-b', 'ja')).toBe('/ja/blog/a-b');
    expect(blogCounterpartPath('/ja/blog', 'en')).toBe('/blog');
    expect(blogCounterpartPath('/ja/blog/a-b', 'en')).toBe('/blog/a-b');
    expect(blogCounterpartPath('/ja/blog/a-b', 'ja')).toBe('/ja/blog/a-b');
    expect(blogCounterpartPath('/regions', 'ja')).toBeNull();
  });
});

describe('readLangCookie', () => {
  it('reads cmj-lang from a cookie string', () => {
    expect(readLangCookie('a=1; cmj-lang=ja; b=2')).toBe('ja');
    expect(readLangCookie('cmj-lang=en')).toBe('en');
    expect(readLangCookie('cmj-lang=xx')).toBeNull();
    expect(readLangCookie('')).toBeNull();
  });
});
