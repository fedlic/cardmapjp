/**
 * Shop photos provided by the shops themselves, served from /public/shop-photos.
 * Files are re-encoded with all metadata (EXIF / GPS / ICC) removed.
 *
 * Shops that are not listed here show no photo section (unchanged layout).
 */
export interface ShopPhoto {
  src: string;
  width: number;
  height: number;
  alt: string;
}

const dir = (id: string, n: number) => `/shop-photos/${id}/${n}.webp`;

export const SHOP_PHOTOS: Record<string, ShopPhoto[]> = {
  // トレカラウンジ本館 (Multiple Inc., 2026-12-11)
  'e5000000-0000-0000-0000-000000000289': [
    { src: dir('e5000000-0000-0000-0000-000000000289', 1), width: 510, height: 510, alt: 'Building exterior' },
    { src: dir('e5000000-0000-0000-0000-000000000289', 2), width: 510, height: 510, alt: 'Inside the shop' },
  ],
  // トレカラウンジ別館買取センター (Multiple Inc., 2026-12-11)
  'e5000000-0000-0000-0000-000000000290': [
    { src: dir('e5000000-0000-0000-0000-000000000290', 1), width: 680, height: 510, alt: 'Building exterior' },
    { src: dir('e5000000-0000-0000-0000-000000000290', 2), width: 680, height: 510, alt: 'Inside the shop' },
  ],
  // ポケタウン (Multiple Inc., 2026-12-11)
  'e5000000-0000-0000-0000-000000000291': [
    { src: dir('e5000000-0000-0000-0000-000000000291', 1), width: 1200, height: 1600, alt: 'Shop entrance' },
    { src: dir('e5000000-0000-0000-0000-000000000291', 2), width: 1600, height: 1200, alt: 'Inside the shop' },
  ],
  // トレカショップLAMB 池袋本店 (photo by FEDLIC TOKYO, 2026-12-23)
  'd1000000-0000-0000-0000-000000000103': [
    { src: dir('d1000000-0000-0000-0000-000000000103', 1), width: 442, height: 331, alt: 'Storefront at night' },
  ],
  // ホビーラウンジ (Multiple Inc., 2026-12-11)
  'e5000000-0000-0000-0000-000000000292': [
    { src: dir('e5000000-0000-0000-0000-000000000292', 1), width: 680, height: 510, alt: 'Building exterior' },
    { src: dir('e5000000-0000-0000-0000-000000000292', 2), width: 680, height: 510, alt: 'Inside the shop' },
  ],
};

export function getShopPhotos(shopId: string): ShopPhoto[] {
  return SHOP_PHOTOS[shopId] ?? [];
}
