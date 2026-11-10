'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Map, Newspaper, UserCircle } from 'lucide-react';

const tabs = [
  { href: '/', label: 'Map', icon: Map },
  { href: '/feed', label: 'Feed', icon: Newspaper },
  { href: '/profile', label: 'Profile', icon: UserCircle },
] as const;

export default function BottomTabBar() {
  const pathname = usePathname();

  return (
    <nav
      className="fixed inset-x-4 z-50 mx-auto max-w-[400px] rounded-full bg-[#101014]/95 shadow-[0_14px_34px_rgba(16,16,20,0.3)] backdrop-blur-md md:hidden"
      style={{ bottom: 'calc(env(safe-area-inset-bottom, 0px) + 16px)' }}
    >
      <div className="flex items-center justify-around h-16 px-1.5">
        {tabs.map(({ href, label, icon: Icon }) => {
          const active = href === '/' ? pathname === '/' : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? 'page' : undefined}
              className={`flex flex-col items-center gap-0.5 rounded-full px-5 py-1.5 transition-colors ${
                active ? 'text-white' : 'text-[#9C9CA6] hover:text-white'
              }`}
            >
              <Icon className={`size-5 ${active ? 'text-[#E3350D]' : ''}`} />
              <span className="text-[10px] font-bold">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
