import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

const TITLE =
  "Tokyo Pokemon Card Shops: A Collector's Guide to Ikebukuro, Nakano, Shinjuku and Shibuya";
const DESCRIPTION =
  "Beyond Akihabara, Tokyo's card scene spreads across Ikebukuro, Nakano, Shinjuku and Shibuya — 183 shops on CardMapJP. Which neighborhood fits what you collect, and how to combine them in one trip.";
const PAGE_URL = 'https://cardmapjp.vercel.app/en/guides/tokyo';

export const metadata: Metadata = {
  title: `${TITLE} | CardMapJP`,
  description: DESCRIPTION,
  alternates: {
    canonical: '/en/guides/tokyo',
    languages: {
      en: '/en/guides/tokyo',
    },
  },
  openGraph: {
    title: TITLE,
    description: DESCRIPTION,
    type: 'article',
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

const h2Class = 'text-xl sm:text-2xl font-bold text-gray-900 mt-10 mb-4';
const pClass = 'text-gray-800 text-base leading-relaxed';
const ulClass = 'list-disc pl-6 space-y-2 text-gray-800 text-base leading-relaxed';

function ShopLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-[#E3350D] underline">
      {children}
    </Link>
  );
}

export default function TokyoGuidePage() {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: TITLE,
    description: DESCRIPTION,
    author: {
      '@type': 'Organization',
      name: 'CardMapJP',
    },
    publisher: {
      '@type': 'Organization',
      name: 'CardMapJP',
      url: 'https://cardmapjp.vercel.app',
    },
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': PAGE_URL,
    },
  };

  return (
    <article className="max-w-3xl mx-auto px-4 py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <nav className="text-sm text-gray-500 mb-4">
        <Link href="/en" className="hover:text-[#E3350D]">
          ← English guides
        </Link>
      </nav>

      <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 leading-tight">
        {TITLE}
      </h1>

      <div className="space-y-4">
        <p className={pClass}>
          Akihabara gets the fame — and it earns it, with 117 card shops around
          one station (we wrote a{' '}
          <Link href="/en/guides/akihabara" className="text-[#E3350D] underline">
            whole guide to Akihabara
          </Link>
          ). But Tokyo's card scene does not end there. CardMapJP lists 183
          shops across eight Tokyo areas, and the other neighborhoods each have
          a different personality: Ikebukuro's big all-round cluster, Nakano's
          vintage maze, Shinjuku's split east-west scene, and Shibuya's
          visitor-friendly mix. If Akihabara is sold out of what you came for,
          one of these is often where you find it.
        </p>
        <p className={pClass}>
          The good news for planning: Ikebukuro, Shinjuku, Shibuya and
          Akihabara all sit on the JR Yamanote loop line, minutes apart by
          train. Nakano is a short hop west on the Chuo Line from Shinjuku.
          You can realistically cover two or three of these neighborhoods in a
          day without rushing.
        </p>
        <p className={pClass}>
          This guide walks through each area in turn: what it's best at, which
          shops anchor it, and how to fit them into one trip.
        </p>
      </div>

      <h2 className={h2Class}>Ikebukuro — the second hub</h2>
      <div className="space-y-4">
        <p className={pClass}>
          Ikebukuro, on the northwest side of the Yamanote loop, is Tokyo's
          second card hub: 12 shops on CardMapJP, nearly all of them within a
          few minutes of Ikebukuro Station's east exit. Eight of the twelve
          carry vintage stock, and the cluster mixes huge official retail with
          serious second-hand specialists.
        </p>
      </div>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/d1000000-0000-0000-0000-000000000101">
            Pokemon Center Mega Tokyo
          </ShopLink>{' '}
          is the anchor: the flagship Pokemon Center inside Sunshine City, with
          English-speaking staff. It sells new sealed product rather than
          second-hand singles, so pair it with the used shops below rather than
          treating it as a substitute for them.
        </li>
        <li>
          <ShopLink href="/shops/d1000000-0000-0000-0000-000000000103">
            Trading Card Shop LAMB
          </ShopLink>{' '}
          is one of the most visitor-ready shops in Tokyo: English-speaking
          staff, English-language cards (unusual in Japan), vintage stock and
          oripa packs under one roof.
        </li>
        <li>
          <ShopLink href="/shops/d1000000-0000-0000-0000-000000000111">
            Fukufuku Toreka Ikebukuro
          </ShopLink>{' '}
          is a Pokemon-card specialty store with vintage stock and oripa, while{' '}
          <ShopLink href="/shops/d1000000-0000-0000-0000-000000000107">
            MINT GAMES Ikebukuro
          </ShopLink>{' '}
          (in Ikebukuro P'PARCO) is another of the few Tokyo shops stocking
          English-language cards.
        </li>
        <li>
          Card Labo Ikebukuro and Card Rush Ikebukuro round out the big-chain
          coverage, and the BOOKOFF on Sunshine 60-dori is worth a browse for
          its second-hand cases.
        </li>
      </ul>

      <h2 className={h2Class}>Nakano — vintage country</h2>
      <div className="space-y-4">
        <p className={pClass}>
          If you collect older cards, make time for Nakano. Five of its eight
          CardMapJP shops carry vintage stock, and most of them are inside one
          building: Nakano Broadway, the covered arcade a few minutes from
          Nakano Station that has been a pilgrimage site for collectors of
          every kind — manga, figures, watches, and cards — for decades.
        </p>
        <p className={pClass}>
          Broadway is a maze of small units across several floors, and the card
          shops reward slow, floor-by-floor browsing rather than a checklist
          approach. It is a very different rhythm from Akihabara's big floors:
          smaller stock per shop, but stock you will not see anywhere else.
        </p>
      </div>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/d4000000-0000-0000-0000-000000000101">
            Mandarake Card-kan
          </ShopLink>{' '}
          is the anchor store — Mandarake's dedicated card shop inside its home
          complex, leaning vintage.
        </li>
        <li>
          magi Nakano Broadway, Tri Attack and FUN! Fare, all inside Broadway,
          also carry vintage stock; Tri Attack adds oripa packs.
        </li>
        <li>
          Kaikai Kiki Card Station, on Broadway's 3rd floor, is the building's
          newer face — Takashi Murakami's company runs it, and it draws a
          crowd of its own.
        </li>
      </ul>

      <h2 className={h2Class}>Shinjuku — two scenes in one station</h2>
      <div className="space-y-4">
        <p className={pClass}>
          Shinjuku's eight shops split between the west side (Nishi-Shinjuku)
          and the east side around Shinjuku 3-chome, on opposite ends of one of
          the world's busiest stations. Treat them as two mini-clusters and
          pick a side, rather than zig-zagging through the station between
          every shop.
        </p>
      </div>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/d2000000-0000-0000-0000-000000000104">
            Ryusei no Arashi Shinjuku
          </ShopLink>{' '}
          is the west side's top-rated all-rounder on CardMapJP, a short walk
          from the west exit.
        </li>
        <li>
          On the east side,{' '}
          <ShopLink href="/shops/d2000000-0000-0000-0000-000000000107">
            Surugaya Shinjuku Marui Annex
          </ShopLink>{' '}
          and MINT Shinjuku share the same building (Marui Annex) on different
          floors — Surugaya for broad second-hand stock including vintage,
          MINT adding English-language cards.
        </li>
        <li>
          Yellow Submarine Shinjuku, on the west side, is the other Shinjuku
          shop stocking English-language cards; BOOKOFF PLUS by the west exit
          carries vintage second-hand stock across several floors.
        </li>
      </ul>

      <h2 className={h2Class}>Shibuya — the visitor-friendly stop</h2>
      <div className="space-y-4">
        <p className={pClass}>
          Shibuya is the easiest neighborhood to fold into a general Tokyo
          itinerary — you're probably going anyway — and it punches above its
          weight for international visitors: four of its ten shops have
          English-speaking staff, the highest share of any Tokyo area on
          CardMapJP.
        </p>
      </div>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/d3000000-0000-0000-0000-000000000101">
            Pokemon Center Shibuya
          </ShopLink>{' '}
          sits on the 6th floor of Shibuya PARCO, with English-speaking staff —
          and MINT Shibuya is in the same building's basement floor, carrying
          vintage and English-language cards.
        </li>
        <li>
          <ShopLink href="/shops/d3000000-0000-0000-0000-000000000109">
            Hareruya Shibuya
          </ShopLink>{' '}
          brings the Hareruya singles machine to Shibuya, with English-speaking
          staff and English-language cards.
        </li>
        <li>
          <ShopLink href="/shops/d3000000-0000-0000-0000-000000000106">
            Shogun City Stars Shibuya
          </ShopLink>{' '}
          ticks almost every box on CardMapJP — English-speaking staff,
          English-language cards, vintage stock and oripa.
        </li>
        <li>
          The Pokemon Card Lounge inside SHIBUYA TSUTAYA is a dedicated space
          for playing and buying, with English-speaking staff; Tournament
          Center Batoloco on Center-gai is the play-focused stop.
        </li>
      </ul>

      <h2 className={h2Class}>Kichijoji, Tachikawa and Machida — the local scenes</h2>
      <div className="space-y-4">
        <p className={pClass}>
          West of the center, the Chuo Line corridor has its own smaller
          scenes. Kichijoji — a neighborhood Tokyoites consistently rank among
          the most livable in the city — has two shops on CardMapJP (Full Comp
          and MINT). Further out, Tachikawa lists seven shops and Machida six,
          and they share a local flavor: on CardMapJP, nearly every Tachikawa
          and Machida shop carries the Beginner OK badge, and the oripa and
          second-hand chains are strong. These are shops that serve their
          neighborhoods rather than tourists, which is exactly why seasoned
          hunters check them: stock turns over differently than in the center.
        </p>
        <p className={pClass}>
          They're a longer ride from the center, so fold them into a day that
          already takes you west — Nakano and Kichijoji pair naturally with
          Tachikawa on the same line.
        </p>
      </div>

      <h2 className={h2Class}>Putting It Together</h2>
      <div className="space-y-4">
        <p className={pClass}>
          <strong>The one-day loop.</strong> Start in Akihabara in the morning,
          ride the Yamanote Line to Ikebukuro for midday, then Shinjuku and
          Shibuya into the evening. All four are on one loop line, so the
          travel is trivial; the walking inside the neighborhoods is the real
          time cost.
        </p>
        <p className={pClass}>
          <strong>The vintage day.</strong> Nakano Broadway deserves a slow
          half-day by itself. Pair it with Shinjuku, ten minutes away by train,
          and Kichijoji if you still have legs.
        </p>
        <p className={pClass}>
          <strong>Match the neighborhood to the hunt.</strong> Sealed new
          product and the official-store experience: the Pokemon Centers in
          Ikebukuro and Shibuya. English-language cards: LAMB in Ikebukuro,
          Hareruya and Shogun City Stars in Shibuya, MINT in Shinjuku —
          outside Akihabara, that's most of the map. Vintage: Nakano first,
          then Ikebukuro. Graded PSA slabs are the one category where
          Akihabara stays clearly ahead — eight of its shops carry them, and
          the other Tokyo areas list none.
        </p>
      </div>

      <h2 className={h2Class}>FAQ</h2>
      <div className="space-y-4">
        <div>
          <p className={`${pClass} font-bold`}>
            How many card shops are there in Tokyo?
          </p>
          <p className={pClass}>
            CardMapJP lists 183 shops across eight Tokyo areas: Akihabara
            (117), Ikebukuro (16), Shibuya (11), Shinjuku (8), Nakano (8),
            Tachikawa (12), Machida (7) and Kichijoji (4) — out of 527 shops
            listed across Japan.
          </p>
        </div>
        <div>
          <p className={`${pClass} font-bold`}>
            If I can only pick one neighborhood besides Akihabara, which one?
          </p>
          <p className={pClass}>
            Ikebukuro for all-round depth — it's the second hub and covers
            sealed, singles and vintage in one compact cluster. Nakano if
            vintage is specifically your thing.
          </p>
        </div>
        <div>
          <p className={`${pClass} font-bold`}>
            Where can I find English-language Pokemon cards in Tokyo?
          </p>
          <p className={pClass}>
            English product is scarce in Japan. Outside Akihabara, CardMapJP's
            English Cards badge appears at LAMB and MINT GAMES in Ikebukuro,
            Hareruya, Shogun City Stars and MINT in Shibuya, and Yellow
            Submarine and MINT in Shinjuku. Check each shop's page before you
            go, as stock changes.
          </p>
        </div>
        <div>
          <p className={`${pClass} font-bold`}>
            Are the non-Akihabara shops cheaper?
          </p>
          <p className={pClass}>
            Prices are set shop by shop everywhere in Tokyo, and the local
            scenes in Tachikawa and Machida see different stock than the
            tourist center. What we can say honestly: comparing across
            neighborhoods is the same discipline as comparing across
            Akihabara's blocks — the extra train stop occasionally finds the
            card the center was missing.
          </p>
        </div>
      </div>

      <div className="mt-10 border border-gray-200 rounded-lg p-4 bg-gray-50 space-y-2">
        <Link
          href="/en/guides/akihabara"
          className="block font-semibold text-[#E3350D] hover:underline"
        >
          Read the Akihabara guide →
        </Link>
        <Link
          href="/regions/ikebukuro"
          className="block font-semibold text-[#E3350D] hover:underline"
        >
          See all Ikebukuro shops on CardMapJP →
        </Link>
        <Link
          href="/regions/nakano"
          className="block font-semibold text-[#E3350D] hover:underline"
        >
          See all Nakano shops on CardMapJP →
        </Link>
      </div>

      <hr className="my-8 border-gray-200" />

      <div className="text-sm text-gray-500">
        <Link href="/" className="hover:text-[#E3350D]">
          CardMapJP home
        </Link>
        <span className="mx-2">/</span>
        <Link href="/en" className="hover:text-[#E3350D]">
          English guides
        </Link>
      </div>
    </article>
  );
}
