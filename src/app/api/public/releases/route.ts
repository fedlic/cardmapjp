import { NextResponse } from 'next/server';
import { RELEASES, getUpcomingReleases } from '@/lib/releases';
import { schedulePublicAiAccessLog } from '@/lib/ai-access-server';

/**
 * Public, read-only TCG release schedule (same data as the home page
 * "New Releases" section, mirrored from TCGMAP). Default: upcoming only.
 * Pass ?all=1 for the full list including past releases.
 */
export async function GET(request: Request) {
  schedulePublicAiAccessLog(request, '/api/public/releases');
  const { searchParams } = new URL(request.url);
  const releases = searchParams.get('all') === '1' ? RELEASES : getUpcomingReleases();
  return NextResponse.json(
    { total: releases.length, releases },
    {
      headers: {
        'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
      },
    },
  );
}
