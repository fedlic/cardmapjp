import { NextResponse } from 'next/server';
import {
  BASE_URL,
  getAllPublicShops,
  getPublicRegions,
  type PublicShop,
} from '@/lib/public-data';

/**
 * /llms-full.txt — the complete CardMapJP shop directory as one
 * Markdown document for AI agents: every active shop grouped by area,
 * with the facts an agent needs to answer "where can I buy X in Japan".
 * Generated from the live database (cached) so it stays current.
 */
export const revalidate = 3600;

function shopLine(shop: PublicShop): string {
  const facts: string[] = [];
  if (shop.google_rating != null) {
    facts.push(`★${shop.google_rating} (${shop.google_review_count ?? 0} reviews)`);
  }
  if (shop.english_staff) facts.push('English-speaking staff');
  if (shop.beginner_friendly) facts.push('beginner friendly');
  const sells: string[] = [];
  if (shop.sells.singles) sells.push('singles');
  if (shop.sells.booster_box) sells.push('booster boxes');
  if (shop.sells.sealed_pack) sells.push('sealed packs');
  if (shop.sells.psa_graded) sells.push('PSA graded');
  if (shop.sells.raw_rare) sells.push('raw rare cards');
  if (shop.sells.oripa) sells.push('oripa');
  if (shop.sells.english_cards) sells.push('English cards');
  if (shop.sells.vintage) sells.push('vintage');
  if (sells.length > 0) facts.push(`sells: ${sells.join(', ')}`);
  const suffix = facts.length > 0 ? ` — ${facts.join('; ')}` : '';
  return `- [${shop.name_en} (${shop.name_jp})](${shop.url})${suffix}. ${shop.address_en}`;
}

export async function GET() {
  const [regions, shops] = await Promise.all([getPublicRegions(), getAllPublicShops()]);

  const lines: string[] = [
    '# CardMapJP — Full Shop Directory',
    '',
    `> Every trading card shop listed on CardMapJP: ${shops.length} shops across ${regions.length} areas in Japan. English-first; Japanese names in parentheses. Ratings are Google ratings. This is a directory, not a stock list.`,
    '',
    `Generated from the live CardMapJP database. Web version: ${BASE_URL}/`,
    '',
  ];

  for (const region of regions) {
    const inRegion = shops.filter((s) => s.region === region.slug);
    if (inRegion.length === 0) continue;
    lines.push(
      `## ${region.name_en} (${region.name_jp}) — ${region.shop_count} shops`,
      '',
      `Area page: ${region.url}`,
      '',
    );
    for (const shop of inRegion) lines.push(shopLine(shop));
    lines.push('');
  }

  const unassigned = shops.filter((s) => s.region == null);
  if (unassigned.length > 0) {
    lines.push('## Other areas', '');
    for (const shop of unassigned) lines.push(shopLine(shop));
    lines.push('');
  }

  return new NextResponse(lines.join('\n'), {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
