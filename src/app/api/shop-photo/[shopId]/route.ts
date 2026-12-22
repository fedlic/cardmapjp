import { NextResponse } from 'next/server';
import { createPublicServerClient } from '@/lib/supabase/server';

// Shop photos from Google Places, proxied server-side so the API key never
// reaches the client (same key the admin fetch-reviews route uses, read from
// env at request time). The first photo Google returns for the place is
// served at card size. Responses carry long CDN cache headers — a given
// shop's photo is fetched from Google only on a cold cache.
//
// Any failure (no key, no place id, no photos, upstream error) is a 404 so
// the card falls back to its placeholder artwork.

// Shop ids are UUID-shaped but not always RFC-variant-strict (the catalogue
// uses synthetic ids like d1000000-0000-0000-0000-...), so accept any hex
// grouping rather than enforcing version/variant digits.
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const MISS_HEADERS = {
  'Cache-Control': 'public, max-age=3600, s-maxage=86400',
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ shopId: string }> },
) {
  const { shopId } = await params;
  if (!UUID_RE.test(shopId)) {
    return new NextResponse(null, { status: 400, headers: MISS_HEADERS });
  }

  const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!apiKey) {
    return new NextResponse(null, { status: 404, headers: MISS_HEADERS });
  }

  const supabase = createPublicServerClient();
  const { data: shop } = await supabase
    .from('shops_with_coords')
    .select('google_place_id')
    .eq('id', shopId)
    .eq('is_active', true)
    .maybeSingle();

  const placeId = (shop as { google_place_id: string | null } | null)?.google_place_id;
  if (!placeId) {
    return new NextResponse(null, { status: 404, headers: MISS_HEADERS });
  }

  // Place Details (New) — photos field only. The data cache keeps this to
  // roughly one upstream call per shop per week.
  const detailsRes = await fetch(
    `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}`,
    {
      headers: {
        'X-Goog-Api-Key': apiKey,
        'X-Goog-FieldMask': 'photos',
      },
      next: { revalidate: 604800 },
    },
  ).catch(() => null);
  if (!detailsRes || !detailsRes.ok) {
    return new NextResponse(null, { status: 404, headers: MISS_HEADERS });
  }

  const details = (await detailsRes.json().catch(() => null)) as {
    photos?: { name?: string }[];
  } | null;
  const photoName = details?.photos?.[0]?.name;
  if (!photoName) {
    return new NextResponse(null, { status: 404, headers: MISS_HEADERS });
  }

  // Place Photo media — follows Google's redirect to the image bytes.
  const mediaRes = await fetch(
    `https://places.googleapis.com/v1/${photoName}/media?maxWidthPx=800&key=${encodeURIComponent(apiKey)}`,
  ).catch(() => null);
  if (!mediaRes || !mediaRes.ok) {
    return new NextResponse(null, { status: 404, headers: MISS_HEADERS });
  }

  const bytes = await mediaRes.arrayBuffer();
  return new NextResponse(bytes, {
    status: 200,
    headers: {
      'Content-Type': mediaRes.headers.get('content-type') ?? 'image/jpeg',
      'Cache-Control':
        'public, max-age=86400, s-maxage=2592000, stale-while-revalidate=604800',
    },
  });
}
