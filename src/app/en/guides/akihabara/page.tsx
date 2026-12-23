import type { Metadata } from 'next';
import Link from 'next/link';
import type { ReactNode } from 'react';

const TITLE =
  'Akihabara Pokemon Card Shops: The Complete Guide for Visiting Collectors';
const DESCRIPTION =
  'Akihabara packs 117 card shops into a few walkable blocks. Where to find Pokemon singles, vintage cards, PSA slabs and booster boxes — and how to shop like a local.';
const PAGE_URL = 'https://cardmapjp.vercel.app/en/guides/akihabara';

export const metadata: Metadata = {
  title: `${TITLE} | CardMapJP`,
  description: DESCRIPTION,
  alternates: {
    canonical: '/en/guides/akihabara',
    languages: {
      en: '/en/guides/akihabara',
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
const h3Class = 'text-lg font-semibold text-gray-900 mt-8 mb-3';
const pClass = 'text-gray-800 text-base leading-relaxed';
const ulClass = 'list-disc pl-6 space-y-2 text-gray-800 text-base leading-relaxed';

function ShopLink({ href, children }: { href: string; children: ReactNode }) {
  return (
    <Link href={href} className="text-[#E3350D] underline">
      {children}
    </Link>
  );
}

export default function AkihabaraGuidePage() {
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
          {"If you collect Pokemon cards and you're coming to Japan, Akihabara is the one neighborhood you cannot skip. This is the densest concentration of trading card shops on Earth: 117 card shops within a short walk of Akihabara Station, stacked into arcades, basements, and the upper floors of buildings you'd otherwise walk straight past."}
        </p>
        <p className={pClass}>
          {"The real advantage of Akihabara isn't any single famous store. It's comparison. The same card can sit in five different display cases within three blocks of each other — and Japanese shops price independently, so walking one extra street can save you real money on a big purchase. Add the deepest second-hand singles inventory in the world — out-of-print sets, old promos, vintage holos, graded slabs — and you have a place where collectors routinely find cards they have been hunting for years."}
        </p>
        <p className={pClass}>
          {"This guide explains how the area is laid out, what kinds of shops you'll run into, and how to shop efficiently once you're there."}
        </p>
      </div>

      <h2 className={h2Class}>How to Walk Akihabara</h2>
      <div className="space-y-4">
        <p className={pClass}>
          Start at JR Akihabara Station, Electric Town Exit (電気街口). Almost
          everything in this guide is in the grid of streets between the station
          and Suehirocho, roughly ten minutes end to end on foot.
        </p>
        <p className={pClass}>
          Chuo-dori (中央通り) is the main avenue running north from the station.
          The big multi-floor shops cluster along it and on the first side
          streets to the west. On Sunday afternoons the avenue closes to traffic
          and becomes a pedestrian zone, which makes shop-hopping noticeably
          easier.
        </p>
        <p className={pClass}>
          {"Akihabara Radio Kaikan, the ten-story building right next to the station, is the single best landmark for a first visit. It holds card shops on multiple floors — including Card Shop Kaisoku-oh on the 2nd floor and Furuichi Trading Card Park on the 7th — and it's where many collectors start their day."}
        </p>
        <p className={pClass}>
          {'Moving north along Chuo-dori, the streets toward Suehirocho hold a second, denser cluster: smaller specialist shops, vintage dealers, and the famous "Junk Street" area, where you\'ll find shops like Card Shop Spiral and the Minna de Toreka!! stores. This end of the neighborhood rewards slow browsing — several of the best vintage shops are tiny and easy to miss.'}
        </p>
        <p className={pClass}>
          {"One rule matters more than any route: look up. A huge share of Akihabara's card shops are not on street level. They're on the 2nd through 9th floors of ordinary buildings, or in basements, announced by a small signboard and an elevator. Yuyu-Tei, for example, is an upper-floor shop; so are many of the best singles specialists. If you only check storefronts, you'll miss half the neighborhood."}
        </p>
        <p className={pClass}>
          A realistic plan: give yourself at least half a day. Pick two or three
          anchor shops (below), then let the map fill in the gaps between them.
          Weekday mornings are the calmest time; weekends get crowded, and
          popular singles can sell early in the day, so serious hunting is best
          done near opening time.
        </p>
      </div>

      <h2 className={h2Class}>The Shops, by Type</h2>
      <p className={pClass}>
        {"Akihabara's 117 shops aren't 117 versions of the same store. They fall into recognizable types, and knowing which type you're walking into saves a lot of time."}
      </p>

      <h3 className={h3Class}>The mega specialists</h3>
      <p className={`${pClass} mb-4`}>
        These are the destination stores — huge floors, enormous singles binders
        and display cases, and stock organized by set and card number.
      </p>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/10000000-0000-0000-0000-000000000011">
            Hareruya 2
          </ShopLink>{' '}
          {"is one of Japan's largest Pokemon Card specialty stores: multiple floors dedicated entirely to Pokemon, with a massive singles selection, a PSA graded showcase, vintage cards, English-language cards (rare in Japan), and a large play space."}
        </li>
        <li>
          <ShopLink href="/shops/10000000-0000-0000-0000-000000000003">
            Hareruya Tokyo
          </ShopLink>
          , its sibling store, is the pick for raw singles depth across TCGs,
          searchable by set and number — and it stocks both Japanese and English
          Pokemon cards, with staff used to international visitors.
        </li>
        <li>
          CARDWINGS, right in front of the station, is one of the biggest TCG
          shops in the neighborhood — a whole building of cards with a large
          duel space.
        </li>
        <li>
          <ShopLink href="/shops/10000000-0000-0000-0000-000000000007">
            Mandarake Complex
          </ShopLink>
          , the landmark building on Chuo-dori, keeps its TCG section on the 5th
          floor, leaning toward rare and vintage material, including sealed
          boxes that are hard to find elsewhere.
        </li>
      </ul>

      <h3 className={h3Class}>The singles barns and chains</h3>
      <p className={`${pClass} mb-4`}>
        Most of your price-comparison shopping happens here: big used-singles
        operations with strict, visible condition grading.
      </p>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/10000000-0000-0000-0000-000000000004">
            Yuyu-Tei
          </ShopLink>{' '}
          is a nationwide chain known for grading every card A/B/C with clear
          pricing synced to its online store — you can check their prices
          before you visit.
        </li>
        <li>
          Card Shop Kaisoku-oh (Radio Kaikan 2F, plus a second location in AKIBA
          Cultures ZONE) and Dragon Star (two Akihabara locations) are reliable
          all-rounders for Pokemon, Yu-Gi-Oh!, and One Piece singles and boxes.
        </li>
        <li>
          Toreka Mall Akihabara, in the LAOX basement, is a mall of small TCG
          dealers under one roof — handy for comparing several sellers without
          leaving the building.
        </li>
      </ul>

      <h3 className={h3Class}>Buyback-focused shops</h3>
      <p className={pClass}>
        Many Akihabara shops are as serious about buying cards as selling them,
        and that matters to you as a buyer: strong buyback counters are why the
        used inventory stays so deep. Shops like Minna de Toreka!!, Toreka
        Circuit, and Otachu run prominent buyback programs, and their shelves
        are a good place to hunt for cards that rarely surface elsewhere.
      </p>

      <h3 className={h3Class}>Vintage and retro specialists</h3>
      <p className={`${pClass} mb-4`}>
        For early-era cards, this is the best hunting ground in the world.
      </p>
      <ul className={ulClass}>
        <li>
          <ShopLink href="/shops/10000000-0000-0000-0000-000000000034">
            Eldorado
          </ShopLink>{' '}
          sells vintage and retro collection cards only — first-era Pokemon,
          Yu-Gi-Oh!, and Duel Masters.
        </li>
        <li>Otachu (2nd and 5th stores) specializes in vintage and retro stock.</li>
        <li>
          <ShopLink href="/shops/10000000-0000-0000-0000-000000000030">
            Pocket Center
          </ShopLink>
          , near Suehirocho, focuses on vintage Pokemon, sealed packs, and
          English supplies.
        </li>
        <li>
          {'Kabe no Mise ("the wall shop") is an old-school stall inside the historic Akihabara Radio Center, with cards displayed on walls and glass panels — as much an experience as a shop.'}
        </li>
      </ul>

      <h3 className={h3Class}>Graded cards (PSA slabs)</h3>
      <p className={pClass}>
        Dedicated graded stock is concentrated in a handful of shops — eight
        Akihabara shops on CardMapJP carry PSA graded cards. Hareruya 2 has a
        major showcase; SNKRDUNK Trading Cards, Toreka Sunrise and{' '}
        <ShopLink href="/shops/10000000-0000-0000-0000-000000000024">
          Torecal Akihabara Ekimae
        </ShopLink>{' '}
        also carry graded inventory.
      </p>

      <h3 className={h3Class}>Oripa (lottery packs)</h3>
      <p className={pClass}>
        {"Eight Akihabara shops sell oripa — sealed lottery-style packs with a chance at a high-value card. They're fun and very Japanese, but treat them as entertainment, not value: odds and contents are set by the shop. Akiba Senryuu is an oripa specialist, and you'll also find them at Toreka Circuit and Fukufuku Toreka."}
      </p>

      <h2 className={h2Class}>Practical Shopping Notes</h2>
      <div className="space-y-4">
        <p className={pClass}>
          <strong>Condition grading is strict — in your favor.</strong>{' '}
          {"Japanese shops grade harshly. A card sold as Near Mint in Akihabara is frequently cleaner than NM from Western marketplaces, and anything with real damage is downgraded and priced accordingly. Check the grade letter/condition note on each case card; prices are per-card and final — haggling is not part of the culture."}
        </p>
        <p className={pClass}>
          <strong>{"Don't skip the bargain boxes."}</strong>{' '}
          {'Beyond the glass cases, most shops keep "storage" boxes of bulk singles priced at a few tens of yen per card. Japanese players dump playable and collectible cards into these constantly, and patient digging turns up genuinely underpriced finds.'}
        </p>
        <p className={pClass}>
          <strong>Tax-free shopping.</strong>{' '}
          {"Some larger Akihabara shops offer tax-free purchases to international visitors. Conditions vary by shop and change over time, so check the shop's page on CardMapJP or ask in-store before you buy."}
        </p>
        <p className={pClass}>
          <strong>Payment.</strong> Larger stores generally accept credit cards,
          but this is still not universal in Akihabara. Smaller shops may be
          cash-only, and mobile payment acceptance varies — carry some yen,
          especially for the small specialists. An IC card (Suica/Pasmo) is
          essential for trains regardless.
        </p>
        <p className={pClass}>
          <strong>English support.</strong> A small number of shops stock
          English-language cards at all — on CardMapJP, four Akihabara shops
          carry the English Cards badge (Hareruya Tokyo, Hareruya 2, Yellow
          Submarine, Pocket Center). Several more have English-speaking staff,
          including Hareruya 2 and TokyoMTG. If English product is your goal,
          start with those four; if you collect Japanese cards — most visitors
          do — language is rarely a barrier to buying, since prices and grades
          are displayed on every card.
        </p>
        <p className={pClass}>
          <strong>Play spaces.</strong>{' '}
          {"Many of the bigger shops have dedicated duel spaces, and shop-run events are held somewhere in the neighborhood on most days. If you want to play, ask the staff about the day's schedule."}
        </p>
      </div>

      <h2 className={h2Class}>FAQ</h2>
      <div className="space-y-4">
        <div>
          <p className={`${pClass} font-bold`}>
            How many card shops are there in Akihabara?
          </p>
          <p className={pClass}>
            CardMapJP lists 117 shops in the Akihabara area, and 527 across
            Japan. Nearly all of the Akihabara shops sit within a ten-minute walk
            of Akihabara Station.
          </p>
        </div>
        <div>
          <p className={`${pClass} font-bold`}>
            Are Japanese Pokemon cards cheaper than English ones?
          </p>
          <p className={pClass}>
            {"Often, yes — print volumes and local demand mean many Japanese singles and sealed boxes sell below international market prices, which is a big reason collectors shop here. Availability also differs: some Japanese-exclusive promos and art treatments simply don't exist in English."}
          </p>
        </div>
        <div>
          <p className={`${pClass} font-bold`}>
            {"What's the best time to visit?"}
          </p>
          <p className={pClass}>
            Weekday mornings are quietest. Weekends — especially Sunday
            afternoons when Chuo-dori is closed to cars — are fun but crowded,
            and sought-after singles move fast.
          </p>
        </div>
        <div>
          <p className={`${pClass} font-bold`}>
            I only have two hours. Which shops should I prioritize?
          </p>
          <p className={pClass}>
            {"Start at Radio Kaikan (Kaisoku-oh on 2F, Furuichi on 7F), cross to Hareruya 2 for Pokemon depth, and finish at Mandarake Complex for vintage. That triangle covers most of what Akihabara does best — then use the map for anything specific you're hunting."}
          </p>
        </div>
      </div>

      <div className="mt-10 border border-gray-200 rounded-lg p-4 bg-gray-50">
        <Link
          href="/regions/akihabara"
          className="font-semibold text-[#E3350D] hover:underline"
        >
          See all 117 Akihabara shops on CardMapJP →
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
