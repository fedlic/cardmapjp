import type { Metadata } from 'next';
import BlogPostList from '@/components/BlogPostList';
import { getBlogPosts } from '@/lib/blog';

export const revalidate = 3600;

const DESCRIPTION =
  'ポケモンカード・遊戯王・MTGなど、全国のカードショップ情報や買取・シングル購入のコツをまとめたCardMapJP公式ブログです。';

export const metadata: Metadata = {
  title: 'ブログ | CardMapJP — カードショップ情報メディア',
  description: DESCRIPTION,
  alternates: {
    canonical: '/ja/blog',
    languages: {
      en: '/blog',
      ja: '/ja/blog',
      'x-default': '/blog',
    },
  },
  openGraph: {
    title: 'CardMapJP ブログ',
    description: DESCRIPTION,
    type: 'website',
    url: 'https://cardmapjp.vercel.app/ja/blog',
    locale: 'ja_JP',
  },
};

export default async function JaBlogIndexPage() {
  const posts = await getBlogPosts();

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">ブログ</h1>
      <p className="text-gray-500 mb-6">
        カードショップ情報・買取・遊び方のコツをまとめた記事一覧です。
      </p>

      {posts.length === 0 ? (
        <p className="text-gray-500 text-sm">記事はまだありません。</p>
      ) : (
        <BlogPostList
          posts={posts.map((post) => ({
            slug: post.slug,
            href: `/ja/blog/${post.slug}`,
            title: post.title,
            description: post.description,
            tags: post.tags,
            published_at: post.published_at,
          }))}
        />
      )}
    </div>
  );
}
