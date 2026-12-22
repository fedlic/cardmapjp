'use client';

import { useRouter, useSearchParams, usePathname } from 'next/navigation';
import { useCallback, useRef, useEffect } from 'react';
import { Search, X, Navigation } from 'lucide-react';
import type { GeoStatus } from '@/hooks/useGeolocation';

const FILTERS = [
  { key: 'open', label: 'Open Now' },
  { key: 'en', label: 'EN Staff' },
  { key: 'psa', label: 'PSA' },
  { key: 'box', label: 'BOX' },
  { key: 'vintage', label: 'Vintage' },
  { key: 'beginner', label: 'Beginner' },
] as const;

export type FilterKey = (typeof FILTERS)[number]['key'];

export function getActiveFilters(searchParams: URLSearchParams): Set<FilterKey> {
  const active = new Set<FilterKey>();
  for (const f of FILTERS) {
    if (searchParams.get(f.key) === '1') active.add(f.key);
  }
  return active;
}

interface FilterBarProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  nearMeActive: boolean;
  nearMeStatus: GeoStatus;
  onNearMeToggle: () => void;
}

export default function FilterBar({
  searchQuery,
  onSearchChange,
  nearMeActive,
  nearMeStatus,
  onNearMeToggle,
}: FilterBarProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const active = getActiveFilters(searchParams);
  const inputRef = useRef<HTMLInputElement>(null);

  const toggle = useCallback((key: FilterKey) => {
    const params = new URLSearchParams(searchParams.toString());
    if (params.get(key) === '1') {
      params.delete(key);
    } else {
      params.set(key, '1');
    }
    const qs = params.toString();
    router.push(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }, [router, pathname, searchParams]);

  // Focus input when user starts typing anywhere (if not already focused on an input)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !e.metaKey &&
        !e.ctrlKey &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const pillBase =
    'shrink-0 rounded-full text-[12px] font-bold transition-colors select-none px-3.5 py-1.5 shadow-[0_4px_12px_rgba(16,16,20,0.10)]';
  const pillOn = 'bg-[#0D2138] text-white';
  const pillOff = 'bg-white text-[#5A6B80] hover:text-[#0D2138]';

  return (
    <div>
      {/* Search pill */}
      <div className="relative">
        <Search
          className="absolute left-4 top-1/2 -translate-y-1/2 size-4 text-[#FF5A47]"
          strokeWidth={3}
        />
        <input
          ref={inputRef}
          type="text"
          placeholder="Search shops..."
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          className="w-full pl-11 pr-10 py-3 text-sm font-semibold text-[#0D2138] placeholder:text-[#5A6B80] rounded-full bg-white shadow-[0_6px_20px_rgba(16,16,20,0.15)] focus:outline-none focus:ring-2 focus:ring-[#0D2138]/15 transition-shadow"
        />
        {searchQuery && (
          <button
            onClick={() => onSearchChange('')}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          >
            <X className="size-4" />
          </button>
        )}
      </div>

      {/* Filter pills */}
      <div className="flex gap-2 pt-2 pb-1 overflow-x-auto scrollbar-hide">
        {/* Near Me button */}
        <button
          onClick={onNearMeToggle}
          className={`${pillBase} flex items-center gap-1 ${nearMeActive ? 'bg-[#FF5A47] text-white' : pillOff}`}
        >
          <Navigation className={`size-3.5 ${nearMeStatus === 'loading' ? 'animate-pulse' : ''}`} />
          Near Me
        </button>

        {FILTERS.map(({ key, label }) => {
          const isActive = active.has(key);
          return (
            <button
              key={key}
              onClick={() => toggle(key)}
              className={`${pillBase} ${isActive ? pillOn : pillOff}`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
