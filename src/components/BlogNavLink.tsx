'use client';

import Link from 'next/link';
import { useLang } from '@/hooks/useLang';
import { blogIndexPath } from '@/lib/i18n';

/**
 * Blog link for the root layout: /ja/blog for Japanese visitors (cookie,
 * else browser language), /blog otherwise. A client component so the root
 * layout never reads cookies()/headers() — that would make every route
 * dynamic. src/proxy.ts also redirects /blog → /ja/blog for Japanese
 * visitors, so the server-rendered /blog href is never wrong for long.
 */
export default function BlogNavLink({
  className,
  children,
}: {
  className?: string;
  children: React.ReactNode;
}) {
  const lang = useLang({ browserFallback: true });
  return (
    <Link href={blogIndexPath(lang)} className={className}>
      {children}
    </Link>
  );
}
