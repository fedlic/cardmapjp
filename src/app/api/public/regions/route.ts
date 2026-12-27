import { NextResponse } from 'next/server';
import { getPublicRegions } from '@/lib/public-data';
import { schedulePublicAiAccessLog } from '@/lib/ai-access-server';

/** Public, read-only list of all areas with live shop counts. */
export const revalidate = 3600;

export async function GET(request: Request) {
  schedulePublicAiAccessLog(request, '/api/public/regions');
  try {
    const regions = await getPublicRegions();
    return NextResponse.json(
      { total: regions.length, regions },
      {
        headers: {
          'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
        },
      },
    );
  } catch (error) {
    console.error('public regions API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch regions' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
