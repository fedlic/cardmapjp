'use client';

import Link from 'next/link';
import { usePathname, useSearchParams } from 'next/navigation';
import { Home, Map, MapPin, Newspaper } from 'lucide-react';
import { useLang } from '@/hooks/useLang';
import { blogIndexPath, isBlogPath } from '@/lib/i18n';

// Mobile bottom tab bar (hidden on md+ — the desktop header nav covers
// those routes). Four tabs since 2026-12-23: Home / Map / Areas / Columns.
// Profile moved to the header account cluster; Feed stays reachable from
// the header nav and its page is unchanged.
export default function BottomTabBar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  // The Map tab deep-links to the top page with the map open (/?map=1,
  // handled by ShopListClient); Home is the same page with the map closed,
  // so the two are told apart by the query param.
  const mapOpen = pathname === '/' && searchParams.get('map') === '1';
  // Columns tab follows the language: /ja path → ja, else cookie, else en.
  const lang = useLang();

  const tabs = [
    { href: '/', label: 'Home', icon: Home, active: pathname === '/' && !mapOpen },
    { href: '/?map=1', label: 'Map', icon: Map, active: mapOpen },
    {
      href: '/regions',
      label: 'Areas',
      icon: MapPin,
      active: pathname.startsWith('/regions'),
    },
    {
      href: blogIndexPath(lang),
      label: 'Columns',
      icon: Newspaper,
      active: isBlogPath(pathname),
    },
  ] as const;

  return (
    <nav
      className="fixed inset-x-4 z-50 mx-auto max-w-[400px] rounded-full bg-[#0D2138]/95 shadow-[0_10px_26px_rgba(13,33,56,0.28)] backdrop-blur-md md:hidden"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
    >
      <div className="flex items-center justify-around h-16 px-1.5">
        {tabs.map(({ href, label, icon: Icon, active }) => {
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 rounded-full px-4 py-1.5 transition-colors ${
                active ? 'text-white' : 'text-white/50 hover:text-white'
              }`}
            >
              <Icon className={`size-5 ${active ? 'text-[#FF6B57]' : ''}`} />
              <span className="text-[10px] font-bold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
