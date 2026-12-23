import { NextResponse } from 'next/server';
import { BASE_URL, getSiteStats } from '@/lib/public-data';

/**
 * /llms.txt — the llmstxt.org entry point for AI crawlers and agents.
 * Generated from live database counts so the numbers never go stale.
 * Full shop directory in the same format: /llms-full.txt
 */
export const revalidate = 3600;

const FALLBACK = { totalShops: 527, totalRegions: 34, englishStaffShops: 33, vintageShops: 113 };

export async function GET() {
  let stats = FALLBACK;
  try {
    const live = await getSiteStats();
    stats = {
      totalShops: live.totalShops,
      totalRegions: live.totalRegions,
      englishStaffShops: live.englishStaffShops,
      vintageShops: live.vintageShops,
    };
  } catch {
    // Keep serving the file with last-known figures if the DB is unreachable.
  }

  const body = `# CardMapJP

> CardMapJP is a free, English-first database and map of ${stats.totalShops} trading card shops across ${stats.totalRegions} areas in Japan — Pokémon, ONE PIECE and other TCG. For each shop it lists the address, coordinates, opening hours, Google rating, whether staff speak English, and what the shop sells (single cards, sealed booster boxes, PSA graded cards, vintage cards including old-back "kyū-ura" Pokémon cards, and more). Built for visiting collectors who want to buy Japanese cards in Japan.

CardMapJP is operated by FEDLIC TOKYO LLC. The website is free; there is also an iOS app.
CardMapJP is open source (MIT License) — the source code is available on GitHub: https://github.com/fedlic/cardmapjp

## Key pages

- [Shop map and search](${BASE_URL}/): Search all ${stats.totalShops} shops by name, area and features.
- [Areas index](${BASE_URL}/regions): All ${stats.totalRegions} areas with shop counts.
- [Akihabara card shops](${BASE_URL}/regions/akihabara): The densest card-shopping district in the world.
- [Nipponbashi (Osaka) card shops](${BASE_URL}/regions/nipponbashi): Osaka's card shop district.
- [English-friendly shops](${BASE_URL}/en/english-friendly): ${stats.englishStaffShops} shops with English-speaking staff.
- [Akihabara guide](${BASE_URL}/en/guides/akihabara): How to shop for Pokémon cards in Akihabara.
- [Tokyo guide](${BASE_URL}/en/guides/tokyo): Ikebukuro, Nakano, Shinjuku and Shibuya.
- [Japan TCG price board](${BASE_URL}/en/prices): Daily Japanese Pokémon & ONE PIECE sealed box prices (JPY/USD).
- [Columns and guides (blog)](${BASE_URL}/blog): Articles about card shopping in Japan.

## Data notes

- Shop count: ${stats.totalShops} shops in ${stats.totalRegions} areas (live count at generation time).
- ${stats.englishStaffShops} shops are flagged as having English-speaking staff; ${stats.vintageShops} sell vintage cards.
- Ratings and review counts are Google ratings. Opening hours are listed where known.
- This is a directory, not a stock list: CardMapJP does not sell cards itself and does not guarantee that a specific card is in stock at a shop.

## For AI agents

- [Full shop directory (llms-full.txt)](${BASE_URL}/llms-full.txt): Every shop in one Markdown file, grouped by area.
- Markdown versions: Send \`Accept: text/markdown\` to the home page, /en, /en/guides/*, /en/prices, /regions, any /regions/{area} page and any /shops/{id} page to get a Markdown rendering of the same content.
- Public JSON API (read-only, no key required):
  - \`GET ${BASE_URL}/api/public/shops\` — search shops. Params: q, region (area slug), english_staff=1, sells_vintage=1, sells_psa_graded=1, sells_booster_box=1, sells_singles=1, sells_english_cards=1, min_rating, limit, offset.
  - \`GET ${BASE_URL}/api/public/shops/{id}\` — one shop's full public details.
  - \`GET ${BASE_URL}/api/public/regions\` — all areas with live shop counts.
  - \`GET ${BASE_URL}/api/public/regions/{slug}\` — one area with its shops.
  - \`GET ${BASE_URL}/api/public/releases\` — upcoming Japanese TCG release schedule.
- MCP server (Model Context Protocol, Streamable HTTP, read-only, no auth): \`POST ${BASE_URL}/api/mcp\` — tools: search_shops, get_shop, list_regions, list_shops_by_region, english_friendly_shops, release_schedule.
- Sitemap: ${BASE_URL}/sitemap.xml

## 日本語

CardMapJP（カードマップJP）は、日本全国${stats.totalRegions}エリア・${stats.totalShops}店舗のトレーディングカードショップを英語メインで紹介する無料データベースです。各店舗の住所・営業時間・評価・英語対応・取扱商品（シングル、BOX、PSA鑑定品、旧裏などのビンテージ）を掲載しています。

## Contact

- Official X: https://x.com/cardmapjp
- Contact page: ${BASE_URL}/contact
`;

  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/plain; charset=utf-8',
      'Cache-Control': 'public, s-maxage=3600, stale-while-revalidate=86400',
    },
  });
}
