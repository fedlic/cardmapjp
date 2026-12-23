import type { MetadataRoute } from 'next';
import { createPublicServerClient } from '@/lib/supabase/server';
import { ALL_REGION_SLUGS } from '@/lib/regions';
import { getBlogPosts } from '@/lib/blog';

const BASE_URL = process.env.NEXT_PUBLIC_APP_URL || 'https://cardmapjp.vercel.app';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createPublicServerClient();

  const { data: shops } = await supabase
    .from('shops_with_coords')
    .select('id, updated_at')
    .eq('is_active', true);

  const shopEntries: MetadataRoute.Sitemap = (shops ?? []).map((shop) => ({
    url: `${BASE_URL}/shops/${shop.id}`,
    lastModified: shop.updated_at,
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  const regionEntries: MetadataRoute.Sitemap = ALL_REGION_SLUGS.map((slug) => ({
    url: `${BASE_URL}/regions/${slug}`,
    lastModified: new Date().toISOString(),
    changeFrequency: 'monthly' as const,
    priority: 0.9,
  }));

  // Blog posts: legacy /blog/<slug> URLs plus the Japanese /ja/blog/<slug>
  // pages. getBlogPosts never throws (ビルド時にSupabaseへ接続できない場合は空配列).
  const posts = await getBlogPosts();
  const blogEntries: MetadataRoute.Sitemap = posts.flatMap((post) => {
    const lastModified = post.published_at ?? new Date().toISOString();
    return [`/blog/${post.slug}`, `/ja/blog/${post.slug}`].map((path) => ({
      url: `${BASE_URL}${path}`,
      lastModified,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }));
  });

  return [
    {
      url: BASE_URL,
      lastModified: new Date().toISOString(),
      changeFrequency: 'daily',
      priority: 1.0,
    },
    {
      url: `${BASE_URL}/regions`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${BASE_URL}/blog`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/ja/blog`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'weekly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/en`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/en/guides/akihabara`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/en/guides/tokyo`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${BASE_URL}/en/prices`,
      lastModified: new Date().toISOString(),
      changeFrequency: 'daily',
      priority: 0.8,
    },
    ...regionEntries,
    ...blogEntries,
    ...shopEntries,
  ];
}
