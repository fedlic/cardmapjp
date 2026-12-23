import { NextResponse } from 'next/server';
import priceData from '@/data/tcg-prices.json';
import {
  BASE_URL,
  getPublicRegions,
  getPublicShopDetail,
  getSiteStats,
  searchPublicShops,
  type PublicShop,
} from '@/lib/public-data';
import { getRegionConfig } from '@/lib/regions';

/**
 * Agent Ready: Markdown versions of key public pages.
 *
 * Requests with `Accept: text/markdown` for /, /en, /en/guides/akihabara,
 * /en/guides/tokyo, /en/prices, /regions, /regions/[slug] and /shops/[id]
 * are rewritten to this route handler by the `beforeFiles` rewrites in
 * next.config.ts. Everyone else gets the normal HTML pages.
 *
 * Shop counts are read from the live database (cached in lib/public-data)
 * so the numbers in these documents cannot go stale; if the database is
 * unreachable the last-known figures below are used. Prices are rendered
 * from the same data file as the HTML price board.
 */

const BASE = BASE_URL;
const APP_STORE_URL = 'https://apps.apple.com/jp/app/card-map-jp/id6761031128';

const FALLBACK_STATS = {
  totalShops: 527,
  totalRegions: 34,
  englishStaffShops: 33,
  vintageShops: 113,
  regionCounts: { akihabara: 117 } as Record<string, number>,
};

async function stats() {
  try {
    return await getSiteStats();
  } catch {
    return FALLBACK_STATS;
  }
}

async function homeMarkdown(): Promise<string> {
  const s = await stats();
  return `# CardMapJP

CardMapJP is a free, English-first database and map of ${s.totalShops} trading card shops across ${s.totalRegions} areas in Japan — Pokémon, ONE PIECE and other TCG. Each listing has the shop's address, opening hours, Google rating, English-staff information and what the shop sells (singles, sealed booster boxes, PSA graded cards, vintage cards including old-back Pokémon cards).

- Web: ${BASE}/
- Full shop directory (Markdown): ${BASE}/llms-full.txt
- iOS app: ${APP_STORE_URL}
- Official X: https://x.com/cardmapjp
- For AI agents: public JSON API at ${BASE}/api/public/shops and an MCP server at ${BASE}/api/mcp (see ${BASE}/llms.txt)

## Main pages

- Areas index: ${BASE}/regions
- Akihabara (${s.regionCounts['akihabara'] ?? 117} shops): ${BASE}/regions/akihabara
- English-friendly shops (${s.englishStaffShops} shops with English-speaking staff): ${BASE}/en/english-friendly
- English guides: ${BASE}/en
  - Akihabara guide: ${BASE}/en/guides/akihabara
  - Tokyo guide: ${BASE}/en/guides/tokyo
- Japan TCG price board: ${BASE}/en/prices
- Contact: ${BASE}/contact

## 日本語

CardMapJP（カードマップJP）は、日本全国${s.totalRegions}エリア・${s.totalShops}店舗のトレーディングカードショップを地図で探せるサービスです。店舗ごとの英語対応情報や取扱商品も確認できます。
`;
}

async function enMarkdown(): Promise<string> {
  const s = await stats();
  return `# CardMapJP — Pokemon Card Shop Finder in Japan

CardMapJP is a free map of ${s.totalShops} trading card shops across Japan, built for
visiting collectors: English support info, directions and visitor tips for
each shop.

- Map: ${BASE}/
- iOS app: ${APP_STORE_URL}
- Official X: https://x.com/cardmapjp

## English guides

- Guides index: ${BASE}/en
- Akihabara — ${s.regionCounts['akihabara'] ?? 117} card shops around one station: ${BASE}/en/guides/akihabara
- Tokyo beyond Akihabara — Ikebukuro, Nakano, Shinjuku and Shibuya: ${BASE}/en/guides/tokyo
- Japan TCG Price Board — Pokémon & ONE PIECE sealed box prices: ${BASE}/en/prices
`;
}

async function akihabaraMarkdown(): Promise<string> {
  const s = await stats();
  const count = s.regionCounts['akihabara'] ?? 117;
  return `# Akihabara Pokemon Card Shops: The Complete Guide for Visiting Collectors

Akihabara packs ${count} card shops into a few walkable blocks. Where to find
Pokemon singles, vintage cards, PSA slabs and booster boxes — and how to
shop like a local.

Full guide (HTML): ${BASE}/en/guides/akihabara
Every shop on the map: ${BASE}/

## What to know before you go

- Akihabara has the densest cluster of card shops on Earth: ${count} card shops
  within a short walk of Akihabara Station, stacked into arcades, buildings
  and side streets.
- Many shops are not on street level — they occupy the 2nd through 9th
  floors of ordinary buildings, or basements, and are easy to miss.
- Shops price independently, so walking one extra street can save real
  money on a big purchase. Compare before you buy.
- Shop types range from big all-round stores and buyback specialists to
  vintage dealers and the "Junk Street" area shops.

## More

- All Akihabara shops (data): ${BASE}/regions/akihabara
- Tokyo guide (Ikebukuro, Nakano, Shinjuku, Shibuya): ${BASE}/en/guides/tokyo
- Japan TCG Price Board: ${BASE}/en/prices
`;
}

async function tokyoMarkdown(): Promise<string> {
  const s = await stats();
  const fourAreas =
    (s.regionCounts['ikebukuro'] ?? 0) +
    (s.regionCounts['nakano'] ?? 0) +
    (s.regionCounts['shinjuku'] ?? 0) +
    (s.regionCounts['shibuya'] ?? 0);
  let tokyoTotal = fourAreas + (s.regionCounts['akihabara'] ?? 0);
  try {
    const regions = await getPublicRegions();
    tokyoTotal = regions
      .filter((r) => r.prefecture === 'Tokyo')
      .reduce((sum, r) => sum + r.shop_count, 0);
  } catch {
    // Fall back to the five central areas computed above.
  }
  return `# Tokyo Pokemon Card Shops: A Collector's Guide to Ikebukuro, Nakano, Shinjuku and Shibuya

Beyond Akihabara, Tokyo's card scene spreads across Ikebukuro, Nakano,
Shinjuku and Shibuya — ${fourAreas} shops in these four neighborhoods, and
${tokyoTotal} shops across Tokyo on CardMapJP. Which neighborhood fits
what you collect, and how to combine them in one trip.

Full guide (HTML): ${BASE}/en/guides/tokyo
Every shop on the map: ${BASE}/

## The four areas

- **Ikebukuro** — the second hub: a big all-round cluster around the east
  exit of Ikebukuro Station, strong on sealed product and singles.
- **Nakano** — a short hop west on the Chuo Line from Shinjuku; Nakano
  Broadway is famous for vintage and niche collectibles.
- **Shinjuku** — a split east-west scene with large stores on both sides
  of the station.
- **Shibuya** — a compact cluster suited to combining with sightseeing.

## More

- Akihabara guide: ${BASE}/en/guides/akihabara
- Japan TCG Price Board: ${BASE}/en/prices
`;
}

async function regionsIndexMarkdown(): Promise<string> {
  const regions = await getPublicRegions();
  const lines = [
    '# CardMapJP — Areas',
    '',
    `Trading card shops by area: ${regions.reduce((n, r) => n + r.shop_count, 0)} shops across ${regions.length} areas in Japan.`,
    '',
  ];
  for (const r of regions) {
    lines.push(
      `- [${r.name_en} (${r.name_jp})](${r.url}) — ${r.shop_count} shops, ${r.english_staff_count} with English-speaking staff. ${r.city}, ${r.prefecture}.`,
    );
  }
  lines.push('', `Full directory: ${BASE}/llms-full.txt`);
  return lines.join('\n');
}

function shopFacts(shop: PublicShop): string {
  const facts: string[] = [];
  if (shop.google_rating != null) {
    facts.push(`★${shop.google_rating} (${shop.google_review_count ?? 0} reviews)`);
  }
  if (shop.english_staff) facts.push('English-speaking staff');
  const sells: string[] = [];
  if (shop.sells.singles) sells.push('singles');
  if (shop.sells.booster_box) sells.push('booster boxes');
  if (shop.sells.psa_graded) sells.push('PSA graded');
  if (shop.sells.english_cards) sells.push('English cards');
  if (shop.sells.vintage) sells.push('vintage');
  if (sells.length > 0) facts.push(`sells: ${sells.join(', ')}`);
  return facts.join('; ');
}

async function regionMarkdown(slug: string): Promise<string | null> {
  const config = getRegionConfig(slug);
  if (!config) return null;
  const { total, shops } = await searchPublicShops({ region: slug, limit: 200 });
  const english = shops.filter((s) => s.english_staff).length;
  const lines = [
    `# ${config.name_en} Card Shops — CardMapJP`,
    '',
    config.hero_subtitle,
    '',
    `${total} trading card shops in ${config.name_en} (${config.name_jp}), ${config.city}, ${config.prefecture}. ${english} have English-speaking staff.`,
    '',
    `Area page: ${BASE}/regions/${slug}`,
    '',
    '## Shops',
    '',
  ];
  for (const shop of shops) {
    const facts = shopFacts(shop);
    lines.push(`- [${shop.name_en} (${shop.name_jp})](${shop.url})${facts ? ` — ${facts}` : ''}`);
  }
  return lines.join('\n');
}

async function shopMarkdown(id: string): Promise<string | null> {
  const shop = await getPublicShopDetail(id);
  if (!shop) return null;
  const lines = [
    `# ${shop.name_en} (${shop.name_jp})`,
    '',
  ];
  if (shop.summary) lines.push(shop.summary, '');
  lines.push(
    `- Area: ${shop.region_name ?? '—'}${shop.region ? ` (${BASE}/regions/${shop.region})` : ''}`,
    `- Address: ${shop.address_en}${shop.address_jp ? ` / ${shop.address_jp}` : ''}`,
    `- Coordinates: ${shop.lat}, ${shop.lng}`,
  );
  if (shop.google_rating != null) {
    lines.push(`- Google rating: ★${shop.google_rating} (${shop.google_review_count ?? 0} reviews)`);
  }
  lines.push(`- English-speaking staff: ${shop.english_staff ? 'Yes' : 'Not confirmed'}`);
  if (shop.beginner_friendly) lines.push('- Beginner friendly: Yes');
  const sells: string[] = [];
  if (shop.sells.singles) sells.push('single cards');
  if (shop.sells.booster_box) sells.push('sealed booster boxes');
  if (shop.sells.sealed_pack) sells.push('sealed packs');
  if (shop.sells.psa_graded) sells.push('PSA graded cards');
  if (shop.sells.raw_rare) sells.push('raw rare cards');
  if (shop.sells.oripa) sells.push('oripa');
  if (shop.sells.english_cards) sells.push('English-language cards');
  if (shop.sells.vintage) sells.push('vintage cards');
  if (sells.length > 0) lines.push(`- Sells: ${sells.join(', ')}`);
  if (shop.open_hours) {
    const hours = Object.entries(shop.open_hours)
      .filter(([, v]) => v !== null)
      .map(([day, v]) => `${day}: ${v!.open}-${v!.close}`)
      .join('; ');
    if (hours) lines.push(`- Opening hours: ${hours}`);
  }
  if (shop.payment_methods.length > 0) {
    lines.push(`- Payment methods: ${shop.payment_methods.join(', ')}`);
  }
  if (shop.phone) lines.push(`- Phone: ${shop.phone}`);
  if (shop.website_url) lines.push(`- Website: ${shop.website_url}`);
  if (shop.twitter_url) lines.push(`- X: ${shop.twitter_url}`);
  if (shop.instagram_url) lines.push(`- Instagram: ${shop.instagram_url}`);
  if (shop.visitor_tips) lines.push('', '## Visitor tips', '', shop.visitor_tips);
  lines.push('', `Shop page: ${shop.url}`);
  return lines.join('\n');
}

type PriceItem = { name: string; priceJpy: number; change?: string };
type PriceTabData = { sheetUpdated?: string; items: PriceItem[] };

const TAB_TITLES: Record<string, string> = {
  pokemon: 'Pokémon',
  onepiece: 'ONE PIECE',
};

function pricesMarkdown(): string {
  const data = priceData as unknown as {
    generatedAt: string;
    usdRate: number;
    tabs: Record<string, PriceTabData>;
  };
  const lines: string[] = [
    '# Japan TCG Price Board: Pokémon & ONE PIECE Sealed Box Prices',
    '',
    'Daily wholesale selling prices for Japanese Pokémon and ONE PIECE sealed booster boxes from Tokyo. Prices in JPY with USD estimates, updated every morning (JST).',
    '',
    'This is a price list, not a stock list — availability is confirmed per order.',
    '',
    `Last updated: ${data.generatedAt}`,
    '',
  ];
  for (const [key, tab] of Object.entries(data.tabs)) {
    lines.push(`## ${TAB_TITLES[key] ?? key}`);
    lines.push('');
    if (tab.sheetUpdated) {
      lines.push(`Price list updated at ${tab.sheetUpdated}`);
      lines.push('');
    }
    lines.push('| Product | Price (JPY) | Price (USD) | Move |');
    lines.push('| --- | ---: | ---: | --- |');
    for (const item of tab.items) {
      const usd = Math.round(item.priceJpy * data.usdRate);
      lines.push(
        `| ${item.name} | ¥${item.priceJpy.toLocaleString('en-US')} | $${usd.toLocaleString('en-US')} | ${item.change ?? ''} |`,
      );
    }
    lines.push('');
  }
  lines.push(
    '## How to order',
    '',
    'Send us the boxes and quantities you need via [fedlic.tokyo](https://fedlic.tokyo). We confirm availability and the shipping fee for your country, then ship within 1–2 business days of payment.',
    '',
    `HTML version: ${BASE}/en/prices`,
  );
  return lines.join('\n');
}

const staticPages: Record<string, () => Promise<string>> = {
  '': homeMarkdown,
  en: enMarkdown,
  'en/guides/akihabara': akihabaraMarkdown,
  'en/guides/tokyo': tokyoMarkdown,
  'en/prices': async () => pricesMarkdown(),
  regions: regionsIndexMarkdown,
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await params;
  const key = (slug ?? []).join('/');

  let body: string | null = null;
  const render = staticPages[key];
  if (render) {
    body = await render();
  } else if (key.startsWith('regions/')) {
    body = await regionMarkdown(key.slice('regions/'.length));
  } else if (key.startsWith('shops/')) {
    body = await shopMarkdown(key.slice('shops/'.length));
  }

  if (body == null) {
    return new NextResponse('# 404 Not Found\n\nThis page does not exist.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  }
  return new NextResponse(body, {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=300, s-maxage=3600',
    },
  });
}
