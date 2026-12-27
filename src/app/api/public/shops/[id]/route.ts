import { NextResponse } from 'next/server';
import { getPublicShopDetail } from '@/lib/public-data';
import { schedulePublicAiAccessLog } from '@/lib/ai-access-server';

/** Public, read-only shop detail API (same data as the shop page). */
export const revalidate = 3600;

const CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  schedulePublicAiAccessLog(request, `/api/public/shops/${id}`);
  try {
    const shop = await getPublicShopDetail(id);
    if (!shop) {
      return NextResponse.json(
        { error: 'Shop not found' },
        { status: 404, headers: { 'Cache-Control': 'no-store' } },
      );
    }
    return NextResponse.json(shop, { headers: { 'Cache-Control': CACHE } });
  } catch (error) {
    console.error('public shop detail API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch shop' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
