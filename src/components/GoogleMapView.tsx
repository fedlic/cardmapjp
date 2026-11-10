'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '@/lib/google-maps';
import type { Shop } from '@/types';

export interface MapBounds {
  north: number;
  south: number;
  east: number;
  west: number;
}

interface GoogleMapViewProps {
  shops: Shop[];
  initialCenter?: { lat: number; lng: number } | null;
  initialZoom?: number;
  userLocation?: { lat: number; lng: number } | null;
  /** Called once after the map is created and on every 'moveend'. Output only — never feeds back into the map. */
  onBoundsChange?: (bounds: MapBounds) => void;
  /** Fit the viewport to the shop markers instead of using initialCenter / initialZoom. */
  fitToResults?: boolean;
}

function toMapBounds(b: L.LatLngBounds): MapBounds {
  return { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() };
}

// SVG-based marker to avoid Tailwind preflight breaking <img> sizing/anchor
const redIcon = L.divIcon({
  className: '',
  html: `<svg xmlns="http://www.w3.org/2000/svg" width="25" height="41" viewBox="0 0 25 41" style="display:block;">
    <path d="M12.5 0C5.6 0 0 5.6 0 12.5C0 21.9 12.5 41 12.5 41S25 21.9 25 12.5C25 5.6 19.4 0 12.5 0Z" fill="#E3350D"/>
    <circle cx="12.5" cy="12.5" r="6" fill="white"/>
  </svg>`,
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
});

// 現在地マーカー（青い丸）
const userIcon = L.divIcon({
  className: '',
  html: `
    <div style="position:relative;width:20px;height:20px;">
      <div style="position:absolute;inset:0;background:#4285F4;border:3px solid white;border-radius:50%;box-shadow:0 2px 6px rgba(0,0,0,0.3);"></div>
      <div style="position:absolute;inset:-8px;background:rgba(66,133,244,0.2);border-radius:50%;animation:pulse 2s infinite;"></div>
    </div>
    <style>@keyframes pulse{0%,100%{transform:scale(1);opacity:1}50%{transform:scale(1.8);opacity:0}}</style>
  `,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

export default function GoogleMapView({
  shops,
  initialCenter,
  initialZoom,
  userLocation,
  onBoundsChange,
  fitToResults = false,
}: GoogleMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Keep the latest callback in a ref so a new function identity never re-creates the map.
  const onBoundsChangeRef = useRef(onBoundsChange);
  useEffect(() => {
    onBoundsChangeRef.current = onBoundsChange;
  }, [onBoundsChange]);

  useEffect(() => {
    if (!containerRef.current) return;

    const center = initialCenter ?? DEFAULT_CENTER;
    const zoom = initialZoom ?? DEFAULT_ZOOM;

    const map = L.map(containerRef.current, {
      center: [center.lat, center.lng],
      zoom,
      zoomControl: true,
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    // 現在地マーカー
    if (userLocation) {
      L.marker([userLocation.lat, userLocation.lng], { icon: userIcon, zIndexOffset: 1000 })
        .bindPopup('<div style="font-family:sans-serif;font-weight:700;font-size:13px;">You are here</div>')
        .addTo(map);
    }

    // ショップマーカー
    shops.forEach((shop) => {
      const marker = L.marker([shop.location.lat, shop.location.lng], { icon: redIcon });
      marker.bindPopup(`
        <div style="min-width:160px;font-family:sans-serif;">
          <div style="font-weight:700;font-size:14px;margin-bottom:2px;">${escapeHtml(shop.name_en)}</div>
          <div style="font-size:12px;color:#6b7280;">${escapeHtml(shop.name_jp ?? '')}</div>
          ${shop.google_rating ? `<div style="font-size:12px;margin-top:4px;"><span style="color:#FFCB05;">&#9733;</span> ${shop.google_rating}</div>` : ''}
          <a href="/shops/${shop.id}" style="font-size:12px;color:#E3350D;text-decoration:none;display:inline-block;margin-top:6px;font-weight:500;">View Details &rarr;</a>
        </div>
      `);
      marker.addTo(map);
    });

    if (fitToResults && shops.length > 0) {
      const bounds = L.latLngBounds(shops.map((s) => [s.location.lat, s.location.lng] as [number, number]));
      map.fitBounds(bounds.pad(0.08), { maxZoom: 16 });
    }

    const notifyBounds = () => {
      onBoundsChangeRef.current?.(toMapBounds(map.getBounds()));
    };
    notifyBounds();
    map.on('moveend', notifyBounds);

    return () => {
      map.off('moveend', notifyBounds);
      map.remove();
    };
  }, [shops, initialCenter, initialZoom, userLocation, fitToResults]);

  return (
    <div className="relative w-full h-full overflow-hidden">
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}

function escapeHtml(str: string): string {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
