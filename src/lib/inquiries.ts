/**
 * Shops that have contacted CardMapJP themselves (listing requests and
 * listing-correction requests). These shops get the GOLD ribbon and are
 * boosted to the top of the default "recommended" sort order
 * (see sortByRecommended in lib/rating.ts).
 *
 * This list is the current source of truth. A matching DB column is
 * prepared in supabase/migrations/007_add_has_inquired.sql, but production
 * DB writes go through a human-operated Supabase session, so until that
 * migration is applied by hand the flag is derived here in code. Every
 * entry below is backed by a recorded inquiry — do not add shops without
 * evidence of contact.
 */
export const INQUIRED_SHOP_IDS: ReadonlySet<string> = new Set([
  // Cardon Akihabara Main Store (カードン 秋葉原本店) —
  // listing-correction request by email.
  '10000000-0000-0000-0000-000000000061',
  // T.C.G LOVE&Figure, Kyoto (TSUMIKI Co.) — listing inquiry.
  'e5000000-0000-0000-0000-000000000288',
  // Multiple Co. — four Akihabara shops listed at the company's
  // request: TCG LOUNGE (トレカラウンジ本館), TCG LOUNGE Annex
  // Buyback Center (別館買取センター), Poketown (ポケタウン), Hobby Lounge
  // (ホビーラウンジ).
  'e5000000-0000-0000-0000-000000000289',
  'e5000000-0000-0000-0000-000000000290',
  'e5000000-0000-0000-0000-000000000291',
  'e5000000-0000-0000-0000-000000000292',
  // TORECA OCTOPUS, Kyoto (Yamashiro Shoten) — new-listing request.
  'e5000000-0000-0000-0000-000000000293',
  // Trading Card Shop LAMB Ikebukuro (Moinpros) —
  // listing-correction request (hours / regular closing day).
  'd1000000-0000-0000-0000-000000000103',
  // OneTies JAPAN — new-listing request for the Akihabara store and a
  // correction request for the Kanazawa store.
  'e5000000-0000-0000-0000-000000000294',
  'e5000000-0000-0000-0000-000000000165',
]);

export function hasInquired(shopId: string): boolean {
  return INQUIRED_SHOP_IDS.has(shopId);
}
