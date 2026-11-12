import type { Metadata } from 'next';
import Link from 'next/link';
import PricesTabs, { type PriceTab } from './PricesTabs';
import priceData from '@/data/tcg-prices.json';

const TITLE = 'Japan TCG Price Board: Pokémon & ONE PIECE Sealed Box Prices';
const DESCRIPTION =
  "Daily wholesale selling prices for Japanese Pokémon and ONE PIECE sealed booster boxes from Tokyo. Prices in JPY with USD estimates, updated every morning (JST).";
const PAGE_URL = 'https://cardmapjp.vercel.app/en/prices';

export const metadata: Metadata = {
  title: `${TITLE} | CardMapJP`,
  description: DESCRIPTION,
  alternates: {
    canonical: '/en/prices',
    languages: {
      en: '/en/prices',
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'website',
    url: PAGE_URL,
    images: [
      {
        url: '/og-image.png',
        width: 1200,
        height: 630,
        alt: 'CardMapJP — Pokemon Card Shop Finder in Japan',
      },
    ],
  },
};

type PriceData = {
  generatedAt: string;
  usdRate: number;
  tabs: {
    pokemon: PriceTab;
    onepiece: PriceTab;
  };
};

const data = priceData as PriceData;

export default function PricesPage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: TITLE,
    description: DESCRIPTION,
    url: PAGE_URL,
  };

  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        Japan TCG Price Board
      </h1>
      <p className="text-gray-500 mb-6">
        Daily wholesale selling prices for Japanese sealed booster boxes,
        shipped from Tokyo by FEDLIC TOKYO. This is a price list, not a stock
        list — availability is confirmed per order. Last updated{' '}
        {data.generatedAt}.
      </p>

      <PricesTabs tabs={data.tabs} usdRate={data.usdRate} />

      <div className="mt-8 border border-gray-200 rounded-lg p-4 bg-white">
        <h2 className="text-base font-semibold text-gray-900 mb-1">
          How to order
        </h2>
        <p className="text-sm text-gray-600">
          Send us the boxes and quantities you need via{' '}
          <a
            href="https://fedlic.tokyo"
            className="text-[#E3350D] hover:underline"
          >
            fedlic.tokyo
          </a>
          . We confirm availability and the shipping fee for your country,
          then ship within 1–2 business days of payment.
        </p>
      </div>

      <p className="mt-6 text-sm">
        <Link href="/en" className="text-[#E3350D] hover:underline">
          ← English guides
        </Link>
      </p>
    </div>
  );
}
