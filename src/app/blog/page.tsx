import type { Metadata } from 'next';
import BlogPostList from '@/components/BlogPostList';
import { getBlogPosts } from '@/lib/blog';

// English blog index (i18n Phase 1). Articles themselves are Japanese only,
// so every card links to /ja/blog/<slug> and says so. Japanese visitors are
// redirected to /ja/blog by src/proxy.ts.

export const revalidate = 3600;

const TITLE = 'Blog | CardMapJP — Japan Card Shop Guide';
const DESCRIPTION =
  'Guides to card shops across Japan — Pokemon, Yu-Gi-Oh! and Magic: The Gathering — plus tips on buying singles, selling cards and visiting shops, from the CardMapJP team.';

export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  alternates: {
    canonical: '/blog',
    languages: {
      en: '/blog',
      ja: '/ja/blog',
      'x-default': '/blog',
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: 'https://cardmapjp.vercel.app/blog',
    locale: 'en_US',
  },
};

export default async function BlogIndexPage() {
  const posts = await getBlogPosts();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">Blog</h1>
      <p className="text-gray-500 mb-6">
        Guides to Japan&apos;s card shops, buying and selling cards, and getting the most out of your visit.
      </p>

      {posts.length === 0 ? (
        <p className="text-gray-500 text-sm">No articles yet.</p>
      ) : (
        <BlogPostList
          note="Full article in Japanese"
          posts={posts.map((post) => ({
            slug: post.slug,
            href: `/ja/blog/${post.slug}`,
            title: post.title_en ?? post.title,
            description: post.description_en ?? post.description,
            tags: post.tags,
            published_at: post.published_at,
          }))}
        />
      )}
    </div>
  );
}
