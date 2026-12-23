import type { Metadata } from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Guides in English | CardMapJP',
  description:
    "English guides to Japan's trading card shops: Akihabara — 117 card shops around one station — and the wider Tokyo scene in Ikebukuro, Nakano, Shinjuku and Shibuya.",
  alternates: {
    canonical: '/en',
  },
  openGraph: {
    title: 'Guides in English | CardMapJP',
    description:
      "English guides to Japan's trading card shops: Akihabara — 117 card shops around one station — and the wider Tokyo scene in Ikebukuro, Nakano, Shinjuku and Shibuya.",
    type: 'website',
    url: 'https://cardmapjp.vercel.app/en',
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

export default function EnglishGuidesPage() {
  return (
    <div className="max-w-3xl mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-2">
        CardMapJP Guides in English
      </h1>
      <p className="text-gray-500 mb-6">
        CardMapJP lists 527 trading card shops across Japan. Our English guides
        help visiting collectors plan where to go — starting with Akihabara, the
        densest card-shopping neighborhood in the world.
      </p>

      <ul className="space-y-4">
        <li className="border border-gray-200 rounded-lg p-4 hover:border-[#E3350D] transition-colors bg-white">
          <Link href="/en/prices" className="block">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Japan TCG Price Board: Pokémon &amp; ONE PIECE Sealed Box Prices
            </h2>
            <p className="text-sm text-gray-600 line-clamp-2">
              Daily wholesale selling prices for Japanese sealed booster
              boxes, shipped from Tokyo. Prices in JPY with USD estimates,
              updated every morning (JST).
            </p>
          </Link>
        </li>
        <li className="border border-gray-200 rounded-lg p-4 hover:border-[#E3350D] transition-colors bg-white">
          <Link href="/en/guides/akihabara" className="block">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Akihabara Pokemon Card Shops: The Complete Guide for Visiting
              Collectors
            </h2>
            <p className="text-sm text-gray-600 line-clamp-2">
              Akihabara packs 117 card shops into a few walkable blocks. Where to
              find Pokemon singles, vintage cards, PSA slabs and booster boxes —
              and how to shop like a local.
            </p>
          </Link>
        </li>
        <li className="border border-gray-200 rounded-lg p-4 hover:border-[#E3350D] transition-colors bg-white">
          <Link href="/en/guides/tokyo" className="block">
            <h2 className="text-lg font-semibold text-gray-900 mb-1">
              Tokyo Pokemon Card Shops: A Collector's Guide to Ikebukuro,
              Nakano, Shinjuku and Shibuya
            </h2>
            <p className="text-sm text-gray-600 line-clamp-2">
              Beyond Akihabara, Tokyo's card scene spreads across Ikebukuro,
              Nakano, Shinjuku and Shibuya — 183 shops on CardMapJP. Which
              neighborhood fits what you collect, and how to combine them in
              one trip.
            </p>
          </Link>
        </li>
      </ul>

      <p className="mt-6 text-sm">
        <Link href="/regions/akihabara" className="text-[#E3350D] hover:underline">
          Browse all Akihabara shops on the map →
        </Link>
      </p>
    </div>
  );
}
