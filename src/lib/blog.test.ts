import { beforeEach, describe, expect, it, vi } from 'vitest';

// Fake Supabase query builder: each select() call consumes the next result.
const results: { data: unknown; error: unknown }[] = [];
const selects: string[] = [];

function builder() {
  let result: { data: unknown; error: unknown } | undefined;
  const b: Record<string, unknown> = {
    select(columns: string) {
      selects.push(columns);
      result = results.shift();
      return b;
    },
    order: () => b,
    limit: () => b,
    eq: () => b,
    maybeSingle: () => b,
    then(resolve: (v: unknown) => void, reject: (e: unknown) => void) {
      if (result === undefined) return reject(new Error('network down'));
      return resolve(result);
    },
  };
  return b;
}

vi.mock('@/lib/supabase/server', () => ({
  createPublicServerClient: () => ({ from: () => builder() }),
}));

import { getBlogPost, getBlogPosts } from './blog';

const missingColumn = { code: '42703', message: 'column blog_posts.title_en does not exist' };

beforeEach(() => {
  results.length = 0;
  selects.length = 0;
});

describe('getBlogPosts', () => {
  it('returns English fields when the columns exist', async () => {
    results.push({
      data: [{ slug: 'a', title: 'タイトル', description: null, title_en: 'Title', description_en: 'Desc', tags: null, published_at: null }],
      error: null,
    });

    const posts = await getBlogPosts();

    expect(posts[0].title_en).toBe('Title');
    expect(selects).toHaveLength(1);
    expect(selects[0]).toContain('title_en');
  });

  it('falls back to the legacy columns when *_en are missing', async () => {
    results.push({ data: null, error: missingColumn });
    results.push({
      data: [{ slug: 'a', title: 'タイトル', description: '説明', tags: ['x'], published_at: null }],
      error: null,
    });

    const posts = await getBlogPosts();

    expect(selects[1]).not.toContain('title_en');
    expect(posts).toEqual([
      { slug: 'a', title: 'タイトル', description: '説明', title_en: null, description_en: null, tags: ['x'], published_at: null },
    ]);
  });

  it('returns [] when both queries fail, without throwing', async () => {
    results.push({ data: null, error: missingColumn });
    results.push({ data: null, error: { message: 'boom' } });
    await expect(getBlogPosts()).resolves.toEqual([]);
  });

  it('returns [] when the client throws', async () => {
    await expect(getBlogPosts()).resolves.toEqual([]);
  });
});

describe('getBlogPost', () => {
  it('falls back to the legacy columns for a single post', async () => {
    results.push({ data: null, error: missingColumn });
    results.push({
      data: { slug: 'a', title: 'タイトル', description: null, content: '本文', tags: null, published_at: null },
      error: null,
    });

    const post = await getBlogPost('a');

    expect(post).toMatchObject({ slug: 'a', content: '本文', title_en: null, description_en: null });
  });

  it('returns null for a missing post without a second query', async () => {
    results.push({ data: null, error: null });
    await expect(getBlogPost('nope')).resolves.toBeNull();
    expect(selects).toHaveLength(1);
  });

  it('returns null when everything fails', async () => {
    await expect(getBlogPost('a')).resolves.toBeNull();
  });
});
