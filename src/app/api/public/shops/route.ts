import { NextRequest, NextResponse } from 'next/server';
import { searchPublicShops } from '@/lib/public-data';
import { schedulePublicAiAccessLog } from '@/lib/ai-access-server';

/**
 * Public, read-only shop search API for AI agents and third parties.
 * No authentication; only data already shown on the public shop pages.
 *
 * Query params: q, region (area slug), english_staff=1, beginner_friendly=1,
 * sells_vintage=1, sells_psa_graded=1, sells_booster_box=1,
 * sells_singles=1, sells_english_cards=1, min_rating, limit, offset.
 */
export const revalidate = 3600;

const CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

function flag(value: string | null): boolean | undefined {
  return value === '1' || value === 'true' ? true : undefined;
}

export async function GET(request: NextRequest) {
  schedulePublicAiAccessLog(request, '/api/public/shops', new URL(request.url).searchParams.get('q'));
  const { searchParams } = new URL(request.url);
  const num = (key: string) => {
    const v = searchParams.get(key);
    const n = v == null ? NaN : Number(v);
    return Number.isFinite(n) ? n : undefined;
  };

  try {
    const { total, shops } = await searchPublicShops({
      query: searchParams.get('q') ?? undefined,
      region: searchParams.get('region') ?? undefined,
      english_staff: flag(searchParams.get('english_staff')),
      beginner_friendly: flag(searchParams.get('beginner_friendly')),
      sells_vintage: flag(searchParams.get('sells_vintage')),
      sells_psa_graded: flag(searchParams.get('sells_psa_graded')),
      sells_booster_box: flag(searchParams.get('sells_booster_box')),
      sells_singles: flag(searchParams.get('sells_singles')),
      sells_english_cards: flag(searchParams.get('sells_english_cards')),
      min_rating: num('min_rating'),
      limit: num('limit'),
      offset: num('offset'),
    });
    return NextResponse.json(
      { total, count: shops.length, shops },
      { headers: { 'Cache-Control': CACHE } },
    );
  } catch (error) {
    console.error('public shops API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shops' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
