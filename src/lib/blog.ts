import { createPublicServerClient } from '@/lib/supabase/server';

// Blog data access (i18n Phase 1).
//
// `title_en` / `description_en` come from migration 008, which is applied
// manually in the Supabase SQL Editor. Until it is applied, selecting those
// columns fails, so every query retries with the legacy column set and treats
// the *_en fields as null. Nothing here throws: failures resolve to [] / null.

export interface BlogPostSummary {
  slug: string;
  title: string;
  description: string | null;
  title_en: string | null;
  description_en: string | null;
  tags: string[] | null;
  published_at: string | null;
}

export interface BlogPost extends BlogPostSummary {
  content: string;
}

const LIST_COLUMNS = 'slug,title,description,title_en,description_en,tags,published_at';
const LEGACY_LIST_COLUMNS = 'slug,title,description,tags,published_at';
const POST_COLUMNS = `${LIST_COLUMNS},content`;
const LEGACY_POST_COLUMNS = `${LEGACY_LIST_COLUMNS},content`;

type Row = Record<string, unknown>;

function withEnFields<T extends Row>(row: T): T & Pick<BlogPostSummary, 'title_en' | 'description_en'> {
  return {
    ...row,
    title_en: (row.title_en as string | null | undefined) ?? null,
    description_en: (row.description_en as string | null | undefined) ?? null,
  };
}

function hasSupabaseEnv(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY
  );
}

async function selectPosts(columns: string, limit?: number) {
  const supabase = createPublicServerClient();
  let query = supabase
    .from('blog_posts')
    .select(columns)
    .order('published_at', { ascending: false });
  if (limit !== undefined) query = query.limit(limit);
  return query;
}

async function selectPost(columns: string, slug: string) {
  const supabase = createPublicServerClient();
  return supabase.from('blog_posts').select(columns).eq('slug', slug).maybeSingle();
}

/** All posts, newest first. Returns [] on any failure. */
export async function getBlogPosts(options: { limit?: number } = {}): Promise<BlogPostSummary[]> {
  try {
    const { data, error } = await selectPosts(LIST_COLUMNS, options.limit);
    if (!error && data) {
      return (data as unknown as Row[]).map(withEnFields) as unknown as BlogPostSummary[];
    }
  } catch {
    // fall through to the legacy query
  }

  try {
    const { data, error } = await selectPosts(LEGACY_LIST_COLUMNS, options.limit);
    if (error || !data) return [];
    return (data as unknown as Row[]).map(withEnFields) as unknown as BlogPostSummary[];
  } catch {
    return [];
  }
}

/** A single post including its body. Returns null when missing or on failure. */
export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  try {
    const { data, error } = await selectPost(POST_COLUMNS, slug);
    if (!error) {
      return data ? (withEnFields(data as unknown as Row) as unknown as BlogPost) : null;
    }
  } catch {
    // fall through to the legacy query
  }

  try {
    const { data, error } = await selectPost(LEGACY_POST_COLUMNS, slug);
    if (error || !data) return null;
    return withEnFields(data as unknown as Row) as unknown as BlogPost;
  } catch {
    return null;
  }
}

/**
 * Slugs for generateStaticParams. When Supabase is unreachable at build time
 * this returns [] and pages are rendered on demand (ISR).
 */
export async function getBlogSlugs(): Promise<string[]> {
  if (!hasSupabaseEnv()) return [];
  try {
    const supabase = createPublicServerClient();
    const { data, error } = await supabase.from('blog_posts').select('slug');
    if (error || !data) return [];
    return (data as { slug: string }[]).map((row) => row.slug);
  } catch {
    return [];
  }
}
