import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import BlogArticle from '@/components/BlogArticle';
import { getBlogPost, getBlogSlugs } from '@/lib/blog';

export const revalidate = 3600;

interface PageProps {
  params: Promise<{ slug: string }>;
}

export async function generateStaticParams() {
  // ビルド時にSupabaseへ接続できない場合は空配列を返し、ISR（revalidate）に委ねる
  const slugs = await getBlogSlugs();
  return slugs.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) return { title: 'Not Found | CardMapJP' };

  const description = post.description ?? post.content.slice(0, 120);
  return {
    title: `${post.title} | CardMapJP ブログ`,
    description,
    alternates: {
      canonical: `/ja/blog/${post.slug}`,
    },
    openGraph: {
      title: post.title,
      description,
      type: 'article',
      url: `https://cardmapjp.vercel.app/ja/blog/${post.slug}`,
      locale: 'ja_JP',
      publishedTime: post.published_at ?? undefined,
    },
  };
}

export default async function JaBlogArticlePage({ params }: PageProps) {
  const { slug } = await params;
  const post = await getBlogPost(slug);
  if (!post) notFound();

  return <BlogArticle post={post} basePath="/ja/blog" />;
}
