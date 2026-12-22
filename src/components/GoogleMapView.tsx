'use client';

import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import { DEFAULT_CENTER, DEFAULT_ZOOM } from '@/lib/google-maps';
import { isWithinJapan } from '@/lib/geo';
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
  /** Called when the user starts dragging or zooming the map themselves. */
  onInteract?: () => void;
  /** Fit the viewport to the shop markers instead of using initialCenter / initialZoom. */
  fitToResults?: boolean;
}

function toMapBounds(b: L.LatLngBounds): MapBounds {
  return { north: b.getNorth(), south: b.getSouth(), east: b.getEast(), west: b.getWest() };
}

// Pin categories (v2): a shop gets exactly one pin style, by priority —
//   1. topRated  ★ rating >= 4.7 with >= 100 reviews  → coral
//   2. psa       sells PSA graded cards               → navy, "PSA"
//   3. box       sells booster boxes                   → navy, "BOX"
//   4. en        English-speaking staff                → teal, "EN"
//   5. standard  everything else                       → slate, plain dot
// The same priority and colors are shown in the map legend (ShopListClient).
export type PinCategory = 'topRated' | 'psa' | 'box' | 'en' | 'standard';

export function pinCategoryForShop(shop: Shop): PinCategory {
  if (
    shop.google_rating != null &&
    shop.google_rating >= 4.7 &&
    (shop.google_review_count ?? 0) >= 100
  ) {
    return 'topRated';
  }
  if (shop.sells_psa_graded) return 'psa';
  if (shop.sells_booster_box) return 'box';
  if (shop.english_staff) return 'en';
  return 'standard';
}

const PIN_STYLE: Record<PinCategory, { bg: string; label: string; size: number }> = {
  topRated: { bg: '#FF6B57', label: '★', size: 30 },
  psa: { bg: '#0D2138', label: 'PSA', size: 34 },
  box: { bg: '#0D2138', label: 'BOX', size: 34 },
  en: { bg: '#15917B', label: 'EN', size: 30 },
  standard: { bg: '#7A8798', label: '', size: 22 },
};

const pinIconCache = new Map<PinCategory, L.DivIcon>();

function pinIcon(category: PinCategory): L.DivIcon {
  const cached = pinIconCache.get(category);
  if (cached) return cached;
  const { bg, label, size } = PIN_STYLE[category];
  const fontSize = label.length > 1 ? 8.5 : 12;
  const icon = L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;background:${bg};border:2.5px solid #fff;border-radius:50% 50% 50% 4px;transform:rotate(-45deg);box-shadow:0 3px 8px rgba(13,33,56,.35);display:flex;align-items:center;justify-content:center;">
      <span style="transform:rotate(45deg);color:#fff;font-family:sans-serif;font-weight:900;font-size:${fontSize}px;line-height:1;">${label}</span>
    </div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
  pinIconCache.set(category, icon);
  return icon;
}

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
  onInteract,
  fitToResults = false,
}: GoogleMapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  // Keep the latest callbacks in refs so a new function identity never re-creates the map.
  const onBoundsChangeRef = useRef(onBoundsChange);
  useEffect(() => {
    onBoundsChangeRef.current = onBoundsChange;
  }, [onBoundsChange]);
  const onInteractRef = useRef(onInteract);
  useEffect(() => {
    onInteractRef.current = onInteract;
  }, [onInteract]);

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

    // ショップマーカー（カテゴリ別ピン）
    shops.forEach((shop) => {
      const marker = L.marker([shop.location.lat, shop.location.lng], {
        icon: pinIcon(pinCategoryForShop(shop)),
      });
      marker.bindPopup(`
        <div style="min-width:160px;font-family:sans-serif;">
          <div style="font-weight:700;font-size:14px;margin-bottom:2px;">${escapeHtml(shop.name_en)}</div>
          <div style="font-size:12px;color:#6b7280;">${escapeHtml(shop.name_jp ?? '')}</div>
          ${shop.google_rating ? `<div style="font-size:12px;margin-top:4px;"><span style="color:#FFCB05;">&#9733;</span> ${shop.google_rating}</div>` : ''}
          <a href="/shops/${shop.id}" style="font-size:12px;color:#FF5A47;text-decoration:none;display:inline-block;margin-top:6px;font-weight:500;">View Details &rarr;</a>
        </div>
      `);
      marker.addTo(map);
    });

    if (fitToResults && shops.length > 0) {
      // Fit only to shops inside Japan. A single row with wrong coordinates
      // (e.g. a foreign listing matched by mistake — Trecaforest pointed at
      // Wales, UK) would otherwise stretch the fitted viewport to a world
      // view and make the area map useless. Out-of-Japan pins still render;
      // they just cannot poison the initial viewport.
      const inJapan = shops.filter((s) => isWithinJapan(s.location.lat, s.location.lng));
      if (inJapan.length > 0) {
        const bounds = L.latLngBounds(inJapan.map((s) => [s.location.lat, s.location.lng] as [number, number]));
        map.fitBounds(bounds.pad(0.08), { maxZoom: 16 });
      }
    }

    const notifyBounds = () => {
      onBoundsChangeRef.current?.(toMapBounds(map.getBounds()));
    };
    const notifyInteract = () => {
      onInteractRef.current?.();
    };
    notifyBounds();
    map.on('moveend', notifyBounds);
    // Only genuine user gestures count as interaction — programmatic moves
    // (fitBounds, initial centering) do not fire dragstart/zoomstart.
    map.on('dragstart zoomstart', notifyInteract);

    return () => {
      map.off('moveend', notifyBounds);
      map.off('dragstart zoomstart', notifyInteract);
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
