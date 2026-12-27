'use client';

import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MapPin, Search, X } from 'lucide-react';
import FilterBar, { getActiveFilters } from '@/components/FilterBar';
import ShopCard from '@/components/ShopCard';
import { useGeolocation } from '@/hooks/useGeolocation';
import { haversineKm } from '@/lib/geo';
import { REGION_CENTERS, REGION_CONFIGS, getRegionIds } from '@/lib/regions';
import type { MapBounds } from '@/components/GoogleMapView';
import {
  SHOP_LIST_PAGE_SIZE,
  isShopOpenNow,
  nextVisibleCount,
  remainingShopCount,
  shopMatchesSearch,
  shouldHideDiscoverySections,
} from '@/lib/shop-list';
import { sortByRecommended, sortByWeightedRating } from '@/lib/rating';
import { trackEvent } from '@/lib/analytics';
import type { Shop } from '@/types';

/** List sort orders. 'recommended' is the default: GOLD shops
 * (has_inquired) first, then weighted rating. */
type SortMode = 'recommended' | 'rating' | 'reviews' | 'distance';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'recommended', label: 'Recommended' },
  { value: 'rating', label: 'Top Rated' },
  { value: 'reviews', label: 'Most Reviewed' },
  { value: 'distance', label: 'Nearest' },
];

const GoogleMapView = dynamic(() => import('@/components/GoogleMapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-50">
      <div className="text-sm text-gray-400">Loading map...</div>
    </div>
  ),
});

function boundsEqual(a: MapBounds, b: MapBounds): boolean {
  return (
    Math.abs(a.north - b.north) < 1e-6 &&
    Math.abs(a.south - b.south) < 1e-6 &&
    Math.abs(a.east - b.east) < 1e-6 &&
    Math.abs(a.west - b.west) < 1e-6
  );
}

// Pin legend — must match pinCategoryForShop / PIN_STYLE in GoogleMapView.
const PIN_LEGEND = [
  { color: '#FF6B57', label: '★ Top Rated' },
  { color: '#0D2138', label: 'PSA' },
  { color: '#0D2138', label: 'BOX' },
  { color: '#15917B', label: 'EN Staff' },
  { color: '#7A8798', label: 'Other' },
] as const;

interface ShopListClientProps {
  shops: Shop[];
  /** Server-rendered Top Rated photo carousel, shown under the toolbar. */
  topRatedSlot?: React.ReactNode;
  /** Server-rendered area photo cards; replaces the area chip row when given. */
  areaSlot?: React.ReactNode;
  /** Server-rendered seasonal banner, shown under the search block. */
  seasonalSlot?: React.ReactNode;
}

export default function ShopListClient({ shops, topRatedSlot, areaSlot, seasonalSlot }: ShopListClientProps) {
  const searchParams = useSearchParams();
  // The top page starts WITHOUT the map (2026-12-23 decision): nationwide
  // pins are too dense to read, and most visitors arrive with an area in
  // mind. The map opens only via the "View Map" button — or directly when
  // arriving with ?region=, which is how the "View on Map" / "Open
  // Interactive Map" links on /regions and /regions/[slug] deep-link here;
  // an area-scoped map is the useful kind. ?map=1 (the bottom tab bar's
  // Map tab) opens the nationwide map directly.
  const [showMap, setShowMap] = useState(
    () => searchParams.get('region') !== null || searchParams.get('map') === '1',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const filteredCountRef = useRef(0);
  const { position: userLocation, status: geoStatus, error: geoError, requestLocation, clearLocation } = useGeolocation();
  const nearMeActive = userLocation !== null;
  const [sortMode, setSortMode] = useState<SortMode>('recommended');

  const handleNearMeToggle = useCallback(() => {
    if (nearMeActive) {
      clearLocation();
      // Distance order is meaningless without a location.
      setSortMode((m) => (m === 'distance' ? 'recommended' : m));
    } else {
      requestLocation();
      // Near-me has always implied nearest-first; keep that behaviour.
      setSortMode('distance');
    }
  }, [nearMeActive, clearLocation, requestLocation]);

  const handleSortChange = useCallback(
    (mode: SortMode) => {
      setSortMode(mode);
      trackEvent('filter_change', {
        filter_key: 'sort',
        filter_value: mode,
        results_count: filteredCountRef.current,
      });
      // Picking Nearest without a location asks for one; until it arrives
      // the list falls back to the recommended order.
      if (mode === 'distance' && !userLocation) requestLocation();
    },
    [userLocation, requestLocation],
  );

  const regionParam = searchParams.get('region');
  // ?region= arrives as a slug (from /regions "View on Map" links), but shops
  // store UUID region_ids — resolve the slug so the filter can actually match.
  // A raw region_id is also accepted; it resolves to every id (primary + aliases)
  // of the config that contains it, or to just that id if no config matches.
  const regionIds = useMemo<Set<string> | null>(() => {
    if (!regionParam) return null;
    const cfg =
      REGION_CONFIGS[regionParam] ??
      Object.values(REGION_CONFIGS).find((r) => getRegionIds(r).includes(regionParam));
    return new Set(cfg ? getRegionIds(cfg) : [regionParam]);
  }, [regionParam]);
  const regionCenter = useMemo(() => {
    if (!regionParam) return null;
    if (REGION_CENTERS[regionParam]) return REGION_CENTERS[regionParam];
    const cfg = Object.values(REGION_CONFIGS).find((r) => getRegionIds(r).includes(regionParam));
    return cfg ? cfg.center : null;
  }, [regionParam]);

  const activeFilters = useMemo(() => getActiveFilters(searchParams), [searchParams]);

  // While a search / filter / region / near-me context is active, the
  // unfiltered discovery slots (Top Rated carousel, Explore by Area) are
  // hidden so the filtered results sit directly under the search box —
  // otherwise the carousel keeps showing unrelated shops and the search
  // looks broken (reported 2026-12-23).
  const hideDiscovery = shouldHideDiscoverySections({
    searchQuery,
    activeFilterCount: activeFilters.size,
    hasRegion: regionParam !== null,
    nearMeActive,
  });
  const discoveryVisible = !hideDiscovery && Boolean(topRatedSlot || areaSlot);
  // A geolocation failure (denied / unavailable / timeout) used to fail
  // silently: the list just stayed in the recommended order and Near Me
  // looked broken. Surface the reason instead.
  const geoFailed =
    !nearMeActive &&
    (geoStatus === 'denied' || geoStatus === 'unavailable' || geoStatus === 'timeout');

  const filtered = useMemo(() => {
    let list = shops;

    // Text search across name_ja, name_en, and address
    if (searchQuery.trim()) {
      list = list.filter((shop) => shopMatchesSearch(shop, searchQuery));
    }

    if (activeFilters.has('open')) {
      list = list.filter((s) => isShopOpenNow(s.open_hours ?? null) === true);
    }
    if (activeFilters.has('en')) {
      list = list.filter((s) => s.english_staff);
    }
    if (activeFilters.has('psa')) {
      list = list.filter((s) => s.sells_psa_graded);
    }
    if (activeFilters.has('box')) {
      list = list.filter((s) => s.sells_booster_box);
    }
    if (activeFilters.has('vintage')) {
      list = list.filter((s) => s.sells_vintage);
    }
    if (activeFilters.has('beginner')) {
      list = list.filter((s) => s.beginner_friendly);
    }

    if (regionIds) {
      list = list.filter((s) => regionIds.has(s.region_id));
    }

    return list.map((shop) => ({
      shop,
      isOpen: isShopOpenNow(shop.open_hours ?? null),
      distance: userLocation
        ? haversineKm(userLocation.lat, userLocation.lng, shop.location.lat, shop.location.lng)
        : null,
    }));
  }, [shops, activeFilters, regionIds, userLocation, searchQuery]);

  // --- GA4 site-search / filter measurement ---
  // AI crawlers never run this code; this measures human search only.
  // view_search_results fires once per settled (debounced) term, never
  // per keystroke and never twice for the same term in a row.
  filteredCountRef.current = filtered.length;
  const lastSearchTermRef = useRef<string>('');
  useEffect(() => {
    const term = searchQuery.trim();
    if (!term) {
      lastSearchTermRef.current = '';
      return;
    }
    const timer = setTimeout(() => {
      if (lastSearchTermRef.current === term) return;
      lastSearchTermRef.current = term;
      trackEvent('view_search_results', {
        search_term: term,
        results_count: filteredCountRef.current,
      });
    }, 800);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // filter_change fires for each filter toggled via the URL params.
  // The first run only seeds the baseline (filters present on arrival
  // via a shared link are not a change made in this session).
  const prevFiltersRef = useRef<Set<string> | null>(null);
  useEffect(() => {
    const current = new Set<string>(activeFilters);
    const prev = prevFiltersRef.current;
    prevFiltersRef.current = current;
    if (!prev) return;
    const changed: { key: string; value: string }[] = [];
    for (const key of current) if (!prev.has(key)) changed.push({ key, value: 'on' });
    for (const key of prev) if (!current.has(key)) changed.push({ key, value: 'off' });
    for (const { key, value } of changed) {
      trackEvent('filter_change', {
        filter_key: key,
        filter_value: value,
        active_filters: [...current].sort().join(','),
        results_count: filteredCountRef.current,
      });
    }
  }, [activeFilters]);

  // Stable array for the map: only changes when `filtered` changes, so list-only
  // state (e.g. mapBounds) never re-creates the map.
  const mapShops = useMemo(() => filtered.map((f) => f.shop), [filtered]);

  // In near-me mode the map stays anchored on the user; fitting to nationwide
  // filter results would yank the view away from them.
  const fitToResults =
    !userLocation && (Boolean(regionParam) || searchQuery.trim() !== '' || activeFilters.size > 0);

  // HappyCow-style area search (v2): moving the map does NOT change the list.
  // The viewport is staged in `pendingBounds`; the list only re-filters when
  // the user taps "Search this area", which promotes it to `appliedBounds`.
  const [pendingBounds, setPendingBounds] = useState<MapBounds | null>(null);
  const [appliedBounds, setAppliedBounds] = useState<MapBounds | null>(null);
  const [areaMoved, setAreaMoved] = useState(false);

  const handleBoundsChange = useCallback((next: MapBounds) => {
    setPendingBounds((prev) => (prev && boundsEqual(prev, next) ? prev : next));
  }, []);

  const handleMapInteract = useCallback(() => {
    setAreaMoved(true);
  }, []);

  const showSearchAreaButton =
    showMap &&
    areaMoved &&
    pendingBounds !== null &&
    (appliedBounds === null || !boundsEqual(appliedBounds, pendingBounds));

  const applyAreaSearch = useCallback(() => {
    if (!pendingBounds) return;
    setAppliedBounds(pendingBounds);
    setAreaMoved(false);
  }, [pendingBounds]);

  const clearAreaSearch = useCallback(() => {
    setAppliedBounds(null);
    setAreaMoved(false);
  }, []);

  // A new search / filter / region / near-me context invalidates the applied
  // area — the list goes back to the full filtered set until the user
  // explicitly searches an area again.
  useEffect(() => {
    setAppliedBounds(null);
    setAreaMoved(false);
  }, [searchQuery, activeFilters, regionParam, userLocation]);

  const boundsActive = showMap && appliedBounds !== null;

  const inView = useMemo(() => {
    if (!boundsActive || !appliedBounds) return filtered;
    const { north, south, east, west } = appliedBounds;
    return filtered.filter(({ shop }) => {
      const { lat, lng } = shop.location;
      return lat <= north && lat >= south && lng <= east && lng >= west;
    });
  }, [filtered, boundsActive, appliedBounds]);

  const sorted = useMemo(() => {
    const items = [...inView];
    // Rank maps reuse the shared ordering helpers on the filtered subset,
    // so filtering/searching never changes the relative order of a mode.
    const rankBy = (ordered: Shop[]) => {
      const map = new Map(ordered.map((s, i) => [s.id, i] as const));
      return (id: string) => map.get(id) ?? Number.MAX_SAFE_INTEGER;
    };
    if (sortMode === 'rating') {
      const rank = rankBy(sortByWeightedRating(items.map((i) => i.shop)));
      items.sort((a, b) => rank(a.shop.id) - rank(b.shop.id));
    } else if (sortMode === 'reviews') {
      items.sort(
        (a, b) =>
          (b.shop.google_review_count ?? 0) - (a.shop.google_review_count ?? 0) ||
          (b.shop.google_rating ?? 0) - (a.shop.google_rating ?? 0),
      );
    } else if (sortMode === 'distance' && userLocation) {
      items.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    } else {
      // 'recommended' — also the fallback for Nearest before a location
      // fix arrives. GOLD (inquired) shops first, then weighted rating.
      const rank = rankBy(sortByRecommended(items.map((i) => i.shop)));
      items.sort((a, b) => rank(a.shop.id) - rank(b.shop.id));
    }
    // Push closed shops to bottom (stable: keeps the mode's order within
    // the open and closed groups).
    items.sort((a, b) => Number(a.shop.is_closed || false) - Number(b.shop.is_closed || false));
    return items;
  }, [inView, userLocation, sortMode]);

  // Manual paging: the list grows only when the user taps "Show more shops".
  // (Auto-loading on scroll kept pushing the footer out of reach.) Any new
  // result set — search, filter, sort, area, near-me — starts again at the
  // first page; the reset happens during render so there is no flash of the
  // previous count.
  const [paging, setPaging] = useState({ items: sorted, count: SHOP_LIST_PAGE_SIZE });
  if (paging.items !== sorted) {
    setPaging({ items: sorted, count: SHOP_LIST_PAGE_SIZE });
  }
  const visibleCount = paging.items === sorted ? paging.count : SHOP_LIST_PAGE_SIZE;
  const visibleItems = sorted.slice(0, visibleCount);
  const hiddenCount = remainingShopCount(visibleItems.length, sorted.length);
  const showMoreShops = useCallback(() => {
    setPaging((p) => ({ ...p, count: nextVisibleCount(p.count, p.items.length) }));
  }, []);

  const toggleMap = useCallback(() => {
    setShowMap((v) => !v);
    // Drop the old viewport; a re-shown map reports fresh bounds on creation.
    setPendingBounds(null);
    setAppliedBounds(null);
    setAreaMoved(false);
  }, []);

  // Display-only: shop counts per area, derived from the shops the page query
  // actually returned. Does not affect filtering or ordering.
  const areaChips = useMemo(() => {
    const counts = new Map<string, number>();
    for (const s of shops) counts.set(s.region_id, (counts.get(s.region_id) ?? 0) + 1);
    return Object.values(REGION_CONFIGS)
      .map((r) => ({
        slug: r.slug,
        regionId: r.region_id,
        label: r.name_en,
        count: getRegionIds(r).reduce((sum, id) => sum + (counts.get(id) ?? 0), 0),
      }))
      .filter((r) => r.count > 0)
      .sort((a, b) => b.count - a.count);
  }, [shops]);

  const filterBar = (
    <FilterBar
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      nearMeActive={nearMeActive}
      nearMeStatus={geoStatus}
      onNearMeToggle={handleNearMeToggle}
    />
  );

  const topAreaChips = areaChips.slice(0, 8);

  return (
    <div className="mx-auto min-h-[calc(100vh-48px)] w-full max-w-[1440px]">
      <div
        className={
          showMap
            ? 'flex flex-col lg:grid lg:grid-cols-[440px_minmax(0,1fr)] lg:items-start lg:gap-x-5 lg:px-4'
            : 'flex flex-col lg:mx-auto lg:w-full lg:max-w-[960px] lg:px-4'
        }
      >
        {/* Toolbar: search + filters + the map toggle. Mobile: first thing
            under the header. Desktop: top of the list column. The page body
            is search → filters → areas → shop list; the map is on-demand. */}
        <div className="px-4 pt-3 lg:col-start-1 lg:row-start-1 lg:px-0 lg:pt-4">
          {filterBar}
          {geoFailed && (
            <p role="alert" className="mt-2 text-xs font-bold text-[#C23B2A]">
              {geoError ?? 'Location is unavailable'} — showing all shops in the recommended order instead.
            </p>
          )}
          <button
            onClick={toggleMap}
            aria-expanded={showMap}
            className={
              showMap
                ? 'mt-3 flex w-full items-center justify-center gap-2 rounded-full border-[1.5px] border-[#0D2138]/25 bg-white px-4 py-3 text-[13.5px] font-extrabold text-[#0D2138] transition-colors hover:border-[#0D2138]/50'
                : 'mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[#0D2138] px-4 py-3 text-[13.5px] font-extrabold text-white shadow-[0_8px_20px_rgba(13,33,56,0.22)] transition-colors hover:bg-[#16324F]'
            }
          >
            {showMap ? (
              <X className="size-4" strokeWidth={3} />
            ) : (
              <MapPin className="size-4 text-[#FF6B57]" strokeWidth={3} />
            )}
            {showMap ? 'Close Map' : 'View Map'}
          </button>
          {/* Seasonal banner slot (HappyCow-style): ONE content-width
              rounded banner directly under the search block — heading and
              search first, then the campaign strip, then the shop cards.
              Renders nothing outside its display window. */}
          {seasonalSlot}
        </div>

        {/* Map (on-demand). Mobile: directly under the toolbar.
            Desktop: right column, sticky while the list scrolls past it. */}
        {showMap && (
          <div className={`mt-3 lg:col-start-2 lg:row-start-1 ${discoveryVisible ? 'lg:row-span-4' : 'lg:row-span-2'} lg:sticky lg:top-4 lg:mt-4`}>
            <div className="home-map relative h-[46dvh] min-h-[300px] overflow-hidden bg-[#E7EDF2] lg:h-[calc(100dvh-2rem)] lg:rounded-[28px] lg:shadow-[0_12px_32px_rgba(13,33,56,0.14)]">
              {/* isolate keeps Leaflet's pane z-indexes below the overlays */}
              <div className="absolute inset-0 isolate z-0">
                <GoogleMapView
                  key={userLocation ? `${userLocation.lat},${userLocation.lng}` : regionCenter ? `region` : 'default'}
                  shops={mapShops}
                  initialCenter={userLocation ?? regionCenter}
                  initialZoom={userLocation ? 17 : regionCenter ? 15 : undefined}
                  userLocation={userLocation}
                  fitToResults={fitToResults}
                  onBoundsChange={handleBoundsChange}
                  onInteract={handleMapInteract}
                />
              </div>
              {showSearchAreaButton && (
                <button
                  onClick={applyAreaSearch}
                  className="absolute left-1/2 top-3 z-10 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#0D2138] px-4 py-2.5 text-[13px] font-extrabold text-white shadow-[0_8px_24px_rgba(13,33,56,0.35)] transition-colors hover:bg-[#16324F]"
                >
                  <Search className="size-4 text-[#FF6B57]" strokeWidth={3} />
                  Search this area
                </button>
              )}
              <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-[12px] bg-[#0D2138]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                <span className="text-[#FF6B57]">{mapShops.length}</span>{' '}
                {mapShops.length === shops.length ? 'shops across Japan' : 'shops in your results'}
              </div>
            </div>
            {/* Pin legend */}
            <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 px-4 pt-2.5 lg:px-1">
              {PIN_LEGEND.map((p) => (
                <span key={p.label} className="flex items-center gap-1.5 text-[11px] font-bold text-[#5A6B80]">
                  <span
                    aria-hidden="true"
                    className="inline-block size-2.5 rounded-full border border-white shadow-[0_1px_3px_rgba(13,33,56,0.35)]"
                    style={{ backgroundColor: p.color }}
                  />
                  {p.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Top Rated photo carousel (server-rendered slot). Hidden while
            a search/filter context is active (see hideDiscovery). */}
        {!hideDiscovery && topRatedSlot && (
          <div className="lg:col-start-1 lg:row-start-2">{topRatedSlot}</div>
        )}

        {/* Areas: photo cards when the server slot is provided, otherwise
            the major-area chips — the full list lives on /regions. Also
            hidden while a search/filter context is active. */}
        {!hideDiscovery && areaSlot ? (
          <div className="lg:col-start-1 lg:row-start-3">{areaSlot}</div>
        ) : !hideDiscovery && topAreaChips.length > 0 && (
          <section className={`mt-5 lg:col-start-1 ${topRatedSlot ? 'lg:row-start-3' : 'lg:row-start-2'} lg:mt-4`}>
            <div className="mb-2.5 flex items-baseline justify-between px-4 lg:px-0">
              <h2 className="text-[15px] font-black tracking-tight text-[#0D2138]">Explore by Area</h2>
              <Link href="/regions" className="text-xs font-extrabold text-[#FF5A47] hover:text-[#FF6B57]">
                View all areas
              </Link>
            </div>
            <div className="flex gap-2 overflow-x-auto px-4 scrollbar-hide lg:flex-wrap lg:px-0">
              {topAreaChips.map((a) => {
                const on = regionParam === a.slug || regionParam === a.regionId;
                return (
                  <Link
                    key={a.slug}
                    href={`/regions/${a.slug}`}
                    className={`shrink-0 rounded-full border-[1.5px] px-3.5 py-1.5 text-[12.5px] font-bold transition-colors ${
                      on
                        ? 'bg-[#0D2138] border-[#0D2138] text-white'
                        : 'bg-white border-[#E3E9F2] text-[#0D2138] hover:border-[#0D2138]/30'
                    }`}
                  >
                    {a.label}
                    <span className={`ml-1 text-[11px] ${on ? 'text-[#FF6B57]' : 'text-[#FF5A47]'}`}>{a.count}</span>
                  </Link>
                );
              })}
              <Link
                href="/regions"
                className="shrink-0 rounded-full bg-[#0D2138] px-3.5 py-1.5 text-[12.5px] font-extrabold text-white transition-colors hover:bg-[#16324F]"
              >
                View all areas
              </Link>
            </div>
          </section>
        )}

        {/* Shop list */}
        <section className={`mt-6 lg:col-start-1 ${discoveryVisible ? 'lg:row-start-4' : 'lg:row-start-2'} lg:mt-5`}>
          <div className="px-4 mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2 lg:px-0">
            <div className="flex items-baseline gap-2 min-w-0">
              <h2 className="text-[19px] font-black tracking-tight text-[#0D2138] shrink-0">
                {boundsActive
                  ? 'Shops in this Area'
                  : sortMode === 'distance' && userLocation
                    ? 'Nearby Shops'
                    : sortMode === 'rating'
                      ? 'Top Rated Shops'
                      : sortMode === 'reviews'
                        ? 'Most Reviewed Shops'
                        : 'Recommended Shops'}
              </h2>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#5A6B80]">
                <span className="hidden sm:inline">Sort</span>
                <select
                  aria-label="Sort by"
                  value={sortMode}
                  onChange={(e) => handleSortChange(e.target.value as SortMode)}
                  className="rounded-full border-[1.5px] border-[#E3E9F2] bg-white px-2.5 py-1 text-xs font-bold text-[#0D2138] transition-colors hover:border-[#0D2138]/30"
                >
                  {SORT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <span className="text-xs font-semibold text-[#8B8B93]">
                {boundsActive
                  ? `${inView.length} shops in this area`
                  : // Near Me sorts by distance but does not drop far
                    // shops, so a "N shops nearby" label overstates the
                    // result — plain count only.
                    `${filtered.length} shops`}
              </span>
              {boundsActive && (
                <button
                  onClick={clearAreaSearch}
                  className="flex items-center gap-1 text-xs font-bold text-[#5A6B80] hover:text-[#0D2138]"
                >
                  <X className="size-3.5" />
                  Clear area
                </button>
              )}
              <button
                onClick={toggleMap}
                className="flex items-center gap-1 text-xs font-bold text-[#FF5A47]"
              >
                <MapPin className="size-3.5" />
                {showMap ? 'Close Map' : 'View Map'}
              </button>
            </div>
          </div>

          <div className="px-4 space-y-3 pb-8 lg:px-0">
            {filtered.length === 0 ? (
              <p className="text-sm text-[#8B8B93] text-center py-12">
                No shops match your filters.
              </p>
            ) : sorted.length === 0 ? (
              <p className="text-sm text-[#8B8B93] text-center py-12">
                No shops in this map area. Move the map and tap &quot;Search this area&quot;, or clear the area filter.
              </p>
            ) : (
            <>
              {/* No in-feed ad units inside the list: an unfilled AdSense
                  unit reserved ~400px of blank space between cards
                  (reported 2026-12-23). Promotional blocks live below
                  the list, per the v2 layout decision. */}
              {visibleItems.map(({ shop, isOpen, distance }) => (
                <div key={shop.id}>
                  <ShopCard
                    shop={shop}
                    isOpen={isOpen ?? undefined}
                    distance={distance}
                  />
                </div>
              ))}
              {hiddenCount > 0 && (
                <div className="flex flex-col items-center gap-1.5 pt-2">
                  <button
                    type="button"
                    onClick={showMoreShops}
                    className="w-full rounded-full border-[1.5px] border-[#0D2138]/25 bg-white px-4 py-3 text-[13.5px] font-extrabold text-[#0D2138] transition-colors hover:border-[#0D2138]/50 sm:w-auto sm:px-8"
                  >
                    Show more shops
                  </button>
                  <span className="text-xs font-semibold text-[#8B8B93]" aria-live="polite">
                    Showing {visibleItems.length} of {sorted.length}
                  </span>
                </div>
              )}
            </>
          )}
          </div>
        </section>
      </div>
    </div>
  );
}
