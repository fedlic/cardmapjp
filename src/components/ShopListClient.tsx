'use client';

import { useState, useMemo, useCallback } from 'react';
import { useSearchParams } from 'next/navigation';
import dynamic from 'next/dynamic';
import Link from 'next/link';
import { MapPin } from 'lucide-react';
import FilterBar, { getActiveFilters } from '@/components/FilterBar';
import ShopCard from '@/components/ShopCard';
import AdBanner from '@/components/AdBanner';
import { useInfiniteScroll } from '@/hooks/useInfiniteScroll';
import { useGeolocation } from '@/hooks/useGeolocation';
import { haversineKm } from '@/lib/geo';
import { REGION_CENTERS, REGION_CONFIGS, getRegionIds } from '@/lib/regions';
import type { MapBounds } from '@/components/GoogleMapView';
import type { Shop, OpenHours } from '@/types';

function normalizeForSearch(str: string): string {
  return str.toLowerCase().replace(/[\s\u3000]+/g, '');
}

const GoogleMapView = dynamic(() => import('@/components/GoogleMapView'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-50">
      <div className="text-sm text-gray-400">Loading map...</div>
    </div>
  ),
});

function isShopOpenNow(hours: OpenHours | null): boolean | undefined {
  if (!hours) return undefined;
  // Use Japan time since all shops are in Japan
  const now = new Date(new Date().toLocaleString('en-US', { timeZone: 'Asia/Tokyo' }));
  const days = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
  const today = days[now.getDay()];
  const slot = hours[today];
  if (!slot || !slot.open || !slot.close) return false;
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
  // Handle overnight hours (e.g., open: "18:00", close: "02:00")
  if (slot.close < slot.open) {
    return currentTime >= slot.open || currentTime <= slot.close;
  }
  return currentTime >= slot.open && currentTime <= slot.close;
}

interface ShopListClientProps {
  shops: Shop[];
}

export default function ShopListClient({ shops }: ShopListClientProps) {
  const searchParams = useSearchParams();
  const [showMap, setShowMap] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const { position: userLocation, status: geoStatus, requestLocation, clearLocation } = useGeolocation();
  const nearMeActive = userLocation !== null;

  const handleNearMeToggle = useCallback(() => {
    if (nearMeActive) {
      clearLocation();
    } else {
      requestLocation();
    }
  }, [nearMeActive, clearLocation, requestLocation]);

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
      const q = normalizeForSearch(searchQuery);
      list = list.filter((s) => {
        const nameJp = s.name_jp ? normalizeForSearch(s.name_jp) : '';
        const nameEn = s.name_en ? normalizeForSearch(s.name_en) : '';
        const address = s.address_jp ? normalizeForSearch(s.address_jp) : '';
        return nameJp.includes(q) || nameEn.includes(q) || address.includes(q);
      });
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

  // Visible map viewport. Display-only: drives the list, never fed back into the map.
  const [mapBounds, setMapBounds] = useState<MapBounds | null>(null);
  const handleBoundsChange = useCallback((next: MapBounds) => {
    setMapBounds((prev) => {
      if (
        prev &&
        Math.abs(prev.north - next.north) < 1e-6 &&
        Math.abs(prev.south - next.south) < 1e-6 &&
        Math.abs(prev.east - next.east) < 1e-6 &&
        Math.abs(prev.west - next.west) < 1e-6
      ) {
        return prev;
      }
      return next;
    });
  }, []);

  const boundsActive = showMap && mapBounds !== null;

  const inView = useMemo(() => {
    if (!boundsActive || !mapBounds) return filtered;
    const { north, south, east, west } = mapBounds;
    return filtered.filter(({ shop }) => {
      const { lat, lng } = shop.location;
      return lat <= north && lat >= south && lng <= east && lng >= west;
    });
  }, [filtered, boundsActive, mapBounds]);

  const sorted = useMemo(() => {
    const items = [...inView];
    if (userLocation) {
      items.sort((a, b) => (a.distance ?? Infinity) - (b.distance ?? Infinity));
    }
    // Push closed shops to bottom
    items.sort((a, b) => Number(a.shop.is_closed || false) - Number(b.shop.is_closed || false));
    return items;
  }, [inView, userLocation]);

  const { visibleItems, sentinelRef, hasMore } = useInfiniteScroll({
    items: sorted,
    pageSize: 20,
  });

  const toggleMap = useCallback(() => {
    setShowMap((v) => !v);
    // Drop the old viewport; a re-shown map reports fresh bounds on creation.
    setMapBounds(null);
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

  return (
    <div className="min-h-[calc(100vh-48px)]">
      {/* Map card with floating search pill */}
      <div className="px-4 pt-1">
        {showMap ? (
          <div className="home-map relative h-[44vh] min-h-[320px] rounded-[28px] overflow-hidden bg-[#EDEDE6] shadow-[0_12px_32px_rgba(16,16,20,0.12)]">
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
              />
            </div>
            <div className="absolute top-3.5 inset-x-3.5 z-10">{filterBar}</div>
            <div className="absolute left-3.5 bottom-3.5 z-10 rounded-[14px] bg-[#101014]/90 px-3.5 py-2 text-xs font-bold text-white backdrop-blur-sm pointer-events-none">
              全国 <span className="text-[#FFCB05]">{shops.length}</span> 店舗を掲載中
            </div>
          </div>
        ) : (
          filterBar
        )}
      </div>

      {/* Areas */}
      {areaChips.length > 0 && (
        <section className="mt-7">
          <div className="px-4 mb-3 flex items-baseline justify-between">
            <h2 className="text-[19px] font-black tracking-tight text-[#101014]">エリアから探す</h2>
            <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#B5B5BC]">AREAS</span>
          </div>
          <div className="flex gap-2 px-4 overflow-x-auto scrollbar-hide">
            {areaChips.map((a) => {
              const on = regionParam === a.slug || regionParam === a.regionId;
              return (
                <Link
                  key={a.slug}
                  href={`/regions/${a.slug}`}
                  className={`shrink-0 rounded-full border-[1.5px] px-4 py-2 text-[13px] font-bold transition-colors ${
                    on
                      ? 'bg-[#101014] border-[#101014] text-white'
                      : 'bg-white border-[#E6E6E0] text-[#101014] hover:border-[#101014]/30'
                  }`}
                >
                  {a.label}
                  <span className={`ml-1 text-[11px] ${on ? 'text-[#FFCB05]' : 'text-[#E3350D]'}`}>{a.count}</span>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* Shop list */}
      <section className="mt-7">
        <div className="px-4 mb-3 flex items-baseline justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <h2 className="text-[19px] font-black tracking-tight text-[#101014] shrink-0">
              {userLocation ? '近くのお店' : boundsActive ? 'このエリアのお店' : '評価の高いお店'}
            </h2>
            <span className="text-[9px] font-extrabold tracking-[0.2em] text-[#B5B5BC] truncate">
              {userLocation ? 'NEARBY' : boundsActive ? 'IN THIS AREA' : 'TOP RATED'}
            </span>
          </div>
          <div className="flex items-center gap-3 shrink-0">
            <span className="text-xs font-semibold text-[#8B8B93]">
              {boundsActive
                ? `このエリアに ${inView.length} 店`
                : `${filtered.length} shops${userLocation ? ' nearby' : ''}`}
            </span>
            <button
              onClick={toggleMap}
              className="flex items-center gap-1 text-xs font-bold text-[#E3350D]"
            >
              <MapPin className="size-3.5" />
              {showMap ? 'Hide Map' : 'Show Map'}
            </button>
          </div>
        </div>

        <div className="px-4 space-y-3 pb-8">
          {filtered.length === 0 ? (
            <p className="text-sm text-[#8B8B93] text-center py-12">
              No shops match your filters.
            </p>
          ) : sorted.length === 0 ? (
            <p className="text-sm text-[#8B8B93] text-center py-12">
              No shops in this map area. Move the map or zoom out to see more.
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
                  <div className="w-5 h-5 border-2 border-gray-200 border-t-[#E3350D] rounded-full animate-spin" />
                </div>
              )}
            </>
          )}
        </div>
      </section>
    </div>
  );
}
