import { REGION_CONFIGS, type RegionConfig } from '@/lib/regions';

export interface CitySeoConfig {
  slug: string;
  name: string;
  title: string;
  description: string;
  h1: string;
  subtitle: string;
  intro: string[];
  regionSlugs: string[];
  tips: string[];
}

export const CITY_SEO_CONFIGS: Record<string, CitySeoConfig> = {
  japan: {
    slug: 'japan',
    name: 'Japan',
    title: 'Pokemon Card Shops in Japan | CardMapJP',
    description:
      'Find Pokemon card shops across Japan, including Tokyo, Osaka, Kyoto, Nagoya, Fukuoka, Sapporo, Sendai, and Yokohama. Maps, English support, ratings, and visitor tips.',
    h1: 'Pokemon Card Shops in Japan',
    subtitle: 'The English map for card hunting across Japan',
    intro: [
      'Japan is one of the best countries in the world for Pokemon card shopping, with dense shop districts in Tokyo, Osaka, Nagoya, Fukuoka, and other major cities.',
      'Use this hub to choose a city, compare major areas, and open the interactive map before you visit.',
    ],
    regionSlugs: Object.keys(REGION_CONFIGS),
    tips: [
      'Bring your passport for tax-free purchases at eligible shops.',
      'Carry cash for smaller stores, especially outside major tourist areas.',
      'Weekday mornings are usually quieter than weekends.',
      'Use shop detail pages to check English staff, ratings, and product categories before going.',
    ],
  },
  tokyo: {
    slug: 'tokyo',
    name: 'Tokyo',
    title: 'Pokemon Card Shops in Tokyo | Akihabara, Ikebukuro, Shibuya | CardMapJP',
    description:
      'Find Pokemon card shops in Tokyo, including Akihabara, Ikebukuro, Shibuya, Shinjuku, Nakano, Tachikawa, and Machida. English map, ratings, and visitor tips.',
    h1: 'Pokemon Card Shops in Tokyo',
    subtitle: 'Akihabara and beyond: the strongest card shopping city in Japan',
    intro: [
      'Tokyo has the highest concentration of Pokemon card shops in Japan, from Akihabara mega-runs to quieter collector areas like Nakano and Ikebukuro.',
      'Start with Akihabara if this is your first card shopping trip, then use nearby area guides to plan a second route based on what you collect.',
    ],
    regionSlugs: ['akihabara', 'ikebukuro', 'shibuya', 'shinjuku', 'nakano', 'tachikawa', 'machida'],
    tips: [
      'Akihabara is best for density and comparison shopping.',
      'Nakano is strong for vintage and collector items.',
      'Shinjuku and Shibuya are convenient if you are staying near major hotels.',
      'Weekends can be crowded, especially around Akihabara and Ikebukuro.',
    ],
  },
  osaka: {
    slug: 'osaka',
    name: 'Osaka',
    title: 'Pokemon Card Shops in Osaka | Nipponbashi and Namba Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Osaka, centered around Nipponbashi and Namba. English map, shop ratings, product categories, and visitor tips.',
    h1: 'Pokemon Card Shops in Osaka',
    subtitle: "Nipponbashi and Den Den Town for Kansai's best card hunting",
    intro: [
      'Osaka card shopping is centered around Nipponbashi, also known as Den Den Town, a compact district near Namba with strong singles and sealed product options.',
      'It is the best Kansai base for Pokemon card shopping and easy to combine with food, sightseeing, and Kyoto day trips.',
    ],
    regionSlugs: ['nipponbashi'],
    tips: [
      'Start near Ebisucho Station and walk north toward Namba.',
      'Compare prices across several stores before buying high-value singles.',
      'Bring your passport for tax-free purchases at larger chains.',
    ],
  },
  kyoto: {
    slug: 'kyoto',
    name: 'Kyoto',
    title: 'Pokemon Card Shops in Kyoto | Teramachi and Kawaramachi Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Kyoto near Teramachi and Kawaramachi. English map, ratings, shop categories, and visitor tips for collectors.',
    h1: 'Pokemon Card Shops in Kyoto',
    subtitle: 'Card shops in the center of Kyoto sightseeing routes',
    intro: [
      'Kyoto card shops are clustered around Teramachi and Kawaramachi, making them easy to add between temples, shopping streets, and food stops.',
      'The area is compact, walkable, and useful for travelers who want a lighter card hunting route than Tokyo or Osaka.',
    ],
    regionSlugs: ['kyoto'],
    tips: [
      'Kawaramachi Station is the easiest starting point.',
      'Use covered shopping streets on rainy days.',
      'Plan a shorter route so it fits between sightseeing stops.',
    ],
  },
  nagoya: {
    slug: 'nagoya',
    name: 'Nagoya',
    title: 'Pokemon Card Shops in Nagoya | Osu Shopping Street Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Nagoya around Osu Shopping Street. English map, ratings, inventory categories, and visitor tips.',
    h1: 'Pokemon Card Shops in Nagoya',
    subtitle: "Osu Shopping Street: Central Japan's card collecting hub",
    intro: [
      'Nagoya card shopping is centered around Osu, a covered shopping district with hobby shops, food, and compact walking routes.',
      'Osu is a good stop between Tokyo and Osaka, especially for collectors looking for inventory outside the biggest markets.',
    ],
    regionSlugs: ['osu'],
    tips: [
      'Start from Kamimaezu or Osu Kannon Station.',
      'The covered arcade makes this a strong rainy-day option.',
      'Check several stores because inventory can differ from Tokyo and Osaka.',
    ],
  },
  fukuoka: {
    slug: 'fukuoka',
    name: 'Fukuoka',
    title: 'Pokemon Card Shops in Fukuoka | Tenjin and Hakata Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Fukuoka around Tenjin and Hakata. English map, ratings, product categories, and visitor tips.',
    h1: 'Pokemon Card Shops in Fukuoka',
    subtitle: "Kyushu's easiest card shopping city for international travelers",
    intro: [
      'Fukuoka has a growing card shop scene around Tenjin and Hakata, with one of Japan\'s most convenient airport connections.',
      'It is a practical first or last stop for travelers coming from Korea, Taiwan, Southeast Asia, or other parts of Japan.',
    ],
    regionSlugs: ['tenjin-hakata'],
    tips: [
      'Hakata is only about five minutes from Fukuoka Airport by subway.',
      'Tenjin has strong shopping access and food options.',
      'Leave extra time if you plan to visit both Hakata and Tenjin shops.',
    ],
  },
  sapporo: {
    slug: 'sapporo',
    name: 'Sapporo',
    title: 'Pokemon Card Shops in Sapporo | Hokkaido Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Sapporo, Hokkaido. English map, ratings, product categories, and visitor tips for card collectors.',
    h1: 'Pokemon Card Shops in Sapporo',
    subtitle: "Hokkaido's main card shopping base",
    intro: [
      'Sapporo is the main Pokemon card shopping city in Hokkaido, with shops concentrated around central shopping and transit areas.',
      'It is the best base for collectors visiting Hokkaido and a useful stop during winter or summer travel routes.',
    ],
    regionSlugs: ['sapporo'],
    tips: [
      'Check opening hours carefully during heavy snow or holiday periods.',
      'Central Sapporo is easiest to navigate by subway.',
      'Bring cash backup for smaller stores.',
    ],
  },
  sendai: {
    slug: 'sendai',
    name: 'Sendai',
    title: 'Pokemon Card Shops in Sendai | Tohoku Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Sendai, Tohoku. English map, ratings, shop categories, and visitor tips for collectors.',
    h1: 'Pokemon Card Shops in Sendai',
    subtitle: "Tohoku's strongest card shopping hub",
    intro: [
      'Sendai is the main card shopping city in Tohoku, with several shops around the station and central shopping arcades.',
      'It is a useful stop for collectors traveling north from Tokyo or exploring the Tohoku region.',
    ],
    regionSlugs: ['sendai'],
    tips: [
      'Start near Sendai Station for the easiest route.',
      'Covered arcades are helpful in rainy or snowy weather.',
      'Compare central shops before heading farther out.',
    ],
  },
  yokohama: {
    slug: 'yokohama',
    name: 'Yokohama',
    title: 'Pokemon Card Shops in Yokohama | Kanagawa Guide | CardMapJP',
    description:
      'Find Pokemon card shops in Yokohama near Yokohama Station. English map, ratings, product categories, and visitor tips.',
    h1: 'Pokemon Card Shops in Yokohama',
    subtitle: 'A strong card shopping route just south of Tokyo',
    intro: [
      'Yokohama is a convenient Pokemon card shopping option for travelers staying south of Tokyo or using Haneda Airport.',
      'The shop scene is easier to navigate than central Tokyo and pairs well with Minato Mirai, Chinatown, and waterfront sightseeing.',
    ],
    regionSlugs: ['yokohama'],
    tips: [
      'Most routes start around Yokohama Station.',
      'Use Yokohama as a less crowded alternative to central Tokyo.',
      'Combine card shopping with Minato Mirai or Chinatown.',
    ],
  },
};

export const ALL_CITY_SEO_SLUGS = Object.keys(CITY_SEO_CONFIGS);

export function getCitySeoConfig(slug: string): CitySeoConfig | undefined {
  return CITY_SEO_CONFIGS[slug];
}

export function getCityRegions(config: CitySeoConfig): RegionConfig[] {
  return config.regionSlugs
    .map((slug) => REGION_CONFIGS[slug])
    .filter((region): region is RegionConfig => Boolean(region));
}

export function getCityForRegion(regionSlug: string): CitySeoConfig | undefined {
  return Object.values(CITY_SEO_CONFIGS)
    .filter((city) => city.slug !== 'japan')
    .find((city) => city.regionSlugs.includes(regionSlug));
}
