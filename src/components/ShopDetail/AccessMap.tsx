'use client';

import { useMemo } from 'react';
import dynamic from 'next/dynamic';
import type { Shop } from '@/types';

// Reuses the existing Leaflet map component; only the shop's own location is shown.
const GoogleMapView = dynamic(() => import('@/components/GoogleMapView'), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center bg-[#EDEDE6]">
      <div className="text-sm font-semibold text-[#8B8B93]">Loading map...</div>
    </div>
  ),
});

export default function AccessMap({ shop }: { shop: Shop }) {
  const shops = useMemo(() => [shop], [shop]);
  const center = useMemo(() => ({ lat: shop.location.lat, lng: shop.location.lng }), [shop.location.lat, shop.location.lng]);

  return (
    <div className="relative h-[240px] overflow-hidden rounded-[24px] bg-[#EDEDE6] shadow-[0_12px_32px_rgba(16,16,20,0.12)]">
      {/* isolate keeps Leaflet's pane z-indexes below page overlays (tab bar) */}
      <div className="absolute inset-0 isolate z-0">
        <GoogleMapView shops={shops} initialCenter={center} initialZoom={17} />
      </div>
    </div>
  );
}
