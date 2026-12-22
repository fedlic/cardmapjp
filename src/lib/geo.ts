/** Haversine distance in kilometers between two lat/lng points */
export function haversineKm(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number,
): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

/** Format distance for display: "0.3 km" or "12 km" */
export function formatDistance(km: number): string {
  return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
}

/**
 * Generous bounding box covering all of Japan (Okinawa to Hokkaido).
 * Used to keep one bad row (e.g. a foreign Google listing matched by
 * mistake) from poisoning map viewport fitting.
 */
export function isWithinJapan(lat: number, lng: number): boolean {
  return lat >= 20 && lat <= 46.5 && lng >= 122 && lng <= 154;
}
