'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MapPin, Search, X } from 'lucide-react';
import FilterBar, { getActiveFilters } from '@/components/FilterBar';
import ShopCard from '@/components/ShopCard';
import AdBanner from '@/components/AdBanner';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useGeolocation } from '@/hooks/useGeolocation';
import { haversineKm } from '@/lib/geo';
import { REGION_CENTERS, REGION_CONFIGS, getRegionIds } from '@/lib/regions';
import type { MapBounds } from '@/components/GoogleMapView';
import { isShopOpenNow, shopMatchesSearch } from '@/lib/shop-list';
import { sortByRecommended, sortByWeightedRating } from '@/lib/rating';
import type { Shop } from '@/types';

/** List sort orders. 'recommended' (おすすめ順) is the default: GOLD shops
 * (has_inquired) first, then weighted rating. */
type SortMode = 'recommended' | 'rating' | 'reviews' | 'distance';

const SORT_OPTIONS: { value: SortMode; label: string }[] = [
  { value: 'recommended', label: 'おすすめ順' },
  { value: 'rating', label: '評価順' },
  { value: 'reviews', label: 'レビュー数順' },
  { value: 'distance', label: '距離順' },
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
  { color: '#FF6B57', label: '★ 高評価' },
  { color: '#0D2138', label: 'PSA' },
  { color: '#0D2138', label: 'BOX' },
  { color: '#15917B', label: 'EN 英語対応' },
  { color: '#7A8798', label: 'その他' },
] as const;

interface ShopListClientProps {
  shops: Shop[];
  /** Server-rendered Top Rated photo carousel, shown under the toolbar. */
  topRatedSlot?: React.ReactNode;
  /** Server-rendered area photo cards; replaces the area chip row when given. */
  areaSlot?: React.ReactNode;
  /** Server-rendered seasonal banner, shown directly above the search box. */
  seasonalSlot?: React.ReactNode;
}

export default function ShopListClient({ shops, topRatedSlot, areaSlot, seasonalSlot }: ShopListClientProps) {
  const searchParams = useSearchParams();
  // The top page starts WITHOUT the map (2026-12-23 decision): nationwide
  // pins are too dense to read, and most visitors arrive with an area in
  // mind. The map opens only via the 「地図で見る」 button — or directly when
  // arriving with ?region=, which is how the "View on Map" / "Open
  // Interactive Map" links on /regions and /regions/[slug] deep-link here;
  // an area-scoped map is the useful kind.
  const [showMap, setShowMap] = useState(() => searchParams.get('region') !== null);
  const [searchQuery, setSearchQuery] = useState('');
  const { position: userLocation, status: geoStatus, requestLocation, clearLocation } = useGeolocation();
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
      // Picking 距離順 without a location asks for one; until it arrives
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

  // Stable array for the map: only changes when `filtered` changes, so list-only
  // state (e.g. mapBounds) never re-creates the map.
  const mapShops = useMemo(() => filtered.map((f) => f.shop), [filtered]);

  // In near-me mode the map stays anchored on the user; fitting to nationwide
  // filter results would yank the view away from them.
  const fitToResults =
    !userLocation && (Boolean(regionParam) || searchQuery.trim() !== '' || activeFilters.size > 0);

  // HappyCow-style area search (v2): moving the map does NOT change the list.
  // The viewport is staged in `pendingBounds`; the list only re-filters when
  // the user taps 「このエリアで再検索」, which promotes it to `appliedBounds`.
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
      // 'recommended' — also the fallback for 距離順 before a location
      // fix arrives. GOLD (inquired) shops first, then weighted rating.
      const rank = rankBy(sortByRecommended(items.map((i) => i.shop)));
      items.sort((a, b) => rank(a.shop.id) - rank(b.shop.id));
    }
    // Push closed shops to bottom (stable: keeps the mode's order within
    // the open and closed groups).
    items.sort((a, b) => Number(a.shop.is_closed || false) - Number(b.shop.is_closed || false));
    return items;
  }, [inView, userLocation, sortMode]);

  const { visibleItems, sentinelRef, hasMore } = useInfiniteScroll({
    items: sorted,
    pageSize: 20,
  });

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
        label: r.name_jp,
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
          {/* Seasonal banner slot (HappyCow-style): directly above the
              search box. Renders nothing outside its display window. */}
          {seasonalSlot}
          {filterBar}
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
            {showMap ? '地図を閉じる' : '地図で見る'}
          </button>
        </div>

        {/* Map (on-demand). Mobile: directly under the toolbar.
            Desktop: right column, sticky while the list scrolls past it. */}
        {showMap && (
          <div className={`mt-3 lg:col-start-2 lg:row-start-1 ${topRatedSlot || areaSlot ? 'lg:row-span-4' : 'lg:row-span-3'} lg:sticky lg:top-4 lg:mt-4`}>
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
                  このエリアで再検索
                </button>
              )}
              <div className="pointer-events-none absolute bottom-3 left-3 z-10 rounded-[12px] bg-[#0D2138]/90 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-sm">
                全国 <span className="text-[#FF6B57]">{shops.length}</span> 店舗を掲載中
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

        {/* Top Rated photo carousel (server-rendered slot) */}
        {topRatedSlot && (
          <div className="lg:col-start-1 lg:row-start-2">{topRatedSlot}</div>
        )}

        {/* Areas: photo cards when the server slot is provided, otherwise
            the major-area chips — the full list lives on /regions. */}
        {areaSlot ? (
          <div className="lg:col-start-1 lg:row-start-3">{areaSlot}</div>
        ) : topAreaChips.length > 0 && (
          <section className={`mt-5 lg:col-start-1 ${topRatedSlot ? 'lg:row-start-3' : 'lg:row-start-2'} lg:mt-4`}>
            <div className="mb-2.5 flex items-baseline justify-between px-4 lg:px-0">
              <h2 className="text-[15px] font-black tracking-tight text-[#0D2138]">エリアから探す</h2>
              <Link href="/regions" className="text-xs font-extrabold text-[#FF5A47] hover:text-[#FF6B57]">
                全エリアを見る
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
                全エリアを見る
              </Link>
            </div>
          </section>
        )}

        {/* Shop list */}
        <section className={`mt-6 lg:col-start-1 ${topRatedSlot || areaSlot ? 'lg:row-start-4' : 'lg:row-start-3'} lg:mt-5`}>
          <div className="px-4 mb-3 flex flex-wrap items-baseline justify-between gap-x-3 gap-y-2 lg:px-0">
            <div className="flex items-baseline gap-2 min-w-0">
              <h2 className="text-[19px] font-black tracking-tight text-[#0D2138] shrink-0">
                {boundsActive
                  ? 'このエリアのお店'
                  : sortMode === 'distance' && userLocation
                    ? '近くのお店'
                    : sortMode === 'rating'
                      ? '評価の高いお店'
                      : sortMode === 'reviews'
                        ? 'レビューの多いお店'
                        : 'おすすめのお店'}
              </h2>
              <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#9AA7B8] truncate">
                {boundsActive
                  ? 'IN THIS AREA'
                  : sortMode === 'distance' && userLocation
                    ? 'NEARBY'
                    : sortMode === 'rating'
                      ? 'TOP RATED'
                      : sortMode === 'reviews'
                        ? 'MOST REVIEWED'
                        : 'RECOMMENDED'}
              </span>
            </div>
            <div className="flex items-center gap-3 shrink-0">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#5A6B80]">
                <span className="hidden sm:inline">並び替え</span>
                <select
                  aria-label="並び替え"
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
                  ? `このエリアに ${inView.length} 店`
                  : `${filtered.length} shops${userLocation ? ' nearby' : ''}`}
              </span>
              {boundsActive && (
                <button
                  onClick={clearAreaSearch}
                  className="flex items-center gap-1 text-xs font-bold text-[#5A6B80] hover:text-[#0D2138]"
                >
                  <X className="size-3.5" />
                  エリア指定を解除
                </button>
              )}
              <button
                onClick={toggleMap}
                className="flex items-center gap-1 text-xs font-bold text-[#FF5A47]"
              >
                <MapPin className="size-3.5" />
                {showMap ? '地図を閉じる' : '地図で見る'}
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
                No shops in this map area. Move the map and tap 「このエリアで再検索」, or clear the area filter.
              </p>
            ) : (
            <>
              {visibleItems.map(({ shop, isOpen, distance }, index) => (
                <div key={shop.id}>
                  <ShopCard
                    shop={shop}
                    isOpen={isOpen ?? undefined}
                    distance={distance}
                  />
                  {(index === 4 || index === 14) && (
                    <div className="my-3">
                      <AdBanner slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_INFEED || "6624319605"} format="auto" />
                    </div>
                  )}
                </div>
              ))}
              {hasMore && (
                <div ref={sentinelRef} className="flex justify-center py-4">
                  <div className="w-5 h-5 border-2 border-gray-200 border-t-[#FF5A47] rounded-full animate-spin" />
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
