import Link from 'next/link';

export interface BlogListItem {
  slug: string;
  href: string;
  title: string;
  description: string | null;
  tags: string[] | null;
  published_at: string | null;
}

function formatDate(value: string | null): string {
  if (!value) return '';
  const d = new Date(value);
  return `${d.getFullYear()}/${String(d.getMonth() + 1).padStart(2, '0')}/${String(d.getDate()).padStart(2, '0')}`;
}

/** Card list shared by the English (/blog) and Japanese (/ja/blog) indexes. */
export default function BlogPostList({
  posts,
  note,
}: {
  posts: BlogListItem[];
  /** Small line shown on every card (e.g. "Full article in Japanese"). */
  note?: string;
}) {
  return (
    <ul className="space-y-4">
      {posts.map((post) => (
        <li
          key={post.slug}
          className="border border-gray-200 rounded-lg p-4 hover:border-[#E3350D] transition-colors bg-white"
        >
          <Link href={post.href} className="block">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              {post.title}
            </h2>
            {post.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mb-2">
                {post.description}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500">
              <time dateTime={post.published_at ?? undefined}>
                {formatDate(post.published_at)}
              </time>
              {post.tags?.map((tag) => (
                <span
                  key={tag}
                  className="bg-gray-100 text-gray-700 px-2 py-0.5 rounded"
                >
                  #{tag}
                </span>
              ))}
            </div>
            {note && <p className="mt-2 text-xs text-gray-500">{note}</p>}
          </Link>
        </li>
      ))}
    </ul>
  );
}
