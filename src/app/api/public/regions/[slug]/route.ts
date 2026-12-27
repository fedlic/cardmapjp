import { NextResponse } from 'next/server';
import { getRegionConfig } from '@/lib/regions';
import { getPublicRegions, searchPublicShops } from '@/lib/public-data';
import { schedulePublicAiAccessLog } from '@/lib/ai-access-server';

/** Public, read-only area detail: area metadata plus its shops. */
export const revalidate = 3600;

const CACHE = 'public, s-maxage=3600, stale-while-revalidate=86400';

export async function GET(
  request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  schedulePublicAiAccessLog(request, `/api/public/regions/${slug}`);
  const config = getRegionConfig(slug);
  if (!config) {
    return NextResponse.json(
      { error: 'Region not found' },
      { status: 404, headers: { 'Cache-Control': 'no-store' } },
    );
  }
  try {
    const regions = await getPublicRegions();
    const region = regions.find((r) => r.slug === slug);
    const { shops } = await searchPublicShops({ region: slug, limit: 200 });
    return NextResponse.json(
      {
        ...region,
        hero_subtitle: config.hero_subtitle,
        getting_there: config.getting_there,
        shops,
      },
      { headers: { 'Cache-Control': CACHE } },
    );
  } catch (error) {
    console.error('public region detail API error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch region' },
      { status: 500, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
