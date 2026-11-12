import { NextResponse } from 'next/server';
import priceData from '@/data/tcg-prices.json';

/**
 * Agent Ready: Markdown versions of key public pages.
 *
 * Requests with `Accept: text/markdown` for /, /en, /en/guides/akihabara,
 * /en/guides/tokyo and /en/prices are rewritten to this route handler by the
 * `beforeFiles` rewrites in next.config.ts. Everyone else gets the normal
 * HTML pages. Prices are rendered from the same data file as the HTML price
 * board, so the two never drift apart.
 */

const BASE = 'https://cardmapjp.vercel.app';
const APP_STORE_URL = 'https://apps.apple.com/jp/app/card-map-jp/id6761031128';

const homeMarkdown = `# CardMapJP（カードマップJP）

日本全国のポケモンカード・トレーディングカードショップを地図で探せるサービスです。340店舗を掲載し、店舗ごとの英語対応情報や訪問Tipsも確認できます。

- Web: ${BASE}/
- iOSアプリ: ${APP_STORE_URL}
- 公式X: https://x.com/cardmapjp

## 主なページ

- エリア一覧: ${BASE}/regions
- 英語ガイド: ${BASE}/en
  - 秋葉原ガイド: ${BASE}/en/guides/akihabara
  - 東京ガイド: ${BASE}/en/guides/tokyo
- 価格ボード（英語）: ${BASE}/en/prices
- お問い合わせ: ${BASE}/contact
`;

const enMarkdown = `# CardMapJP — Pokemon Card Shop Finder in Japan

CardMapJP is a free map of 340 trading card shops across Japan, built for
visiting collectors: English support info, directions and visitor tips for
each shop.

- Map: ${BASE}/
- iOS app: ${APP_STORE_URL}
- Official X: https://x.com/cardmapjp

## English guides

- Guides index: ${BASE}/en
- Akihabara — 88 card shops around one station: ${BASE}/en/guides/akihabara
- Tokyo beyond Akihabara — Ikebukuro, Nakano, Shinjuku and Shibuya: ${BASE}/en/guides/tokyo
- Japan TCG Price Board — Pokémon & ONE PIECE sealed box prices: ${BASE}/en/prices
`;

const akihabaraMarkdown = `# Akihabara Pokemon Card Shops: The Complete Guide for Visiting Collectors

Akihabara packs 88 card shops into a few walkable blocks. Where to find
Pokemon singles, vintage cards, PSA slabs and booster boxes — and how to
shop like a local.

Full guide (HTML): ${BASE}/en/guides/akihabara
Every shop on the map: ${BASE}/

## What to know before you go

- Akihabara has the densest cluster of card shops on Earth: 88 card shops
  within a short walk of Akihabara Station, stacked into arcades, buildings
  and side streets.
- Many shops are not on street level — they occupy the 2nd through 9th
  floors of ordinary buildings, or basements, and are easy to miss.
- Shops price independently, so walking one extra street can save real
  money on a big purchase. Compare before you buy.
- Shop types range from big all-round stores and buyback specialists to
  vintage dealers and the "Junk Street" area shops.

## More

- Tokyo guide (Ikebukuro, Nakano, Shinjuku, Shibuya): ${BASE}/en/guides/tokyo
- Japan TCG Price Board: ${BASE}/en/prices
`;

const tokyoMarkdown = `# Tokyo Pokemon Card Shops: A Collector's Guide to Ikebukuro, Nakano, Shinjuku and Shibuya

Beyond Akihabara, Tokyo's card scene spreads across Ikebukuro, Nakano,
Shinjuku and Shibuya — 141 shops on CardMapJP. Which neighborhood fits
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

const pages: Record<string, () => string> = {
  '': () => homeMarkdown,
  en: () => enMarkdown,
  'en/guides/akihabara': () => akihabaraMarkdown,
  'en/guides/tokyo': () => tokyoMarkdown,
  'en/prices': pricesMarkdown,
};

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug?: string[] }> },
) {
  const { slug } = await params;
  const key = (slug ?? []).join('/');
  const render = pages[key];
  if (!render) {
    return new NextResponse('# 404 Not Found\n\nThis page does not exist.\n', {
      status: 404,
      headers: { 'Content-Type': 'text/markdown; charset=utf-8' },
    });
  }
  return new NextResponse(render(), {
    headers: {
      'Content-Type': 'text/markdown; charset=utf-8',
      Vary: 'Accept',
      'Cache-Control': 'public, max-age=300',
    },
  });
}
