'use client';

import { useState } from 'react';

interface ShopPhotoProps {
  shopId: string;
  /** True when the shop has a google_place_id (a photo may exist). */
  hasPlace: boolean;
  alt: string;
  /** Above-the-fold images (e.g. first carousel cards) can opt out of lazy loading. */
  eager?: boolean;
}

/**
 * Google Places photo for a shop, served through /api/shop-photo/[shopId].
 * Renders nothing when the shop has no place id or the photo cannot be
 * loaded, leaving the parent's placeholder artwork visible. The parent must
 * be a positioned (relative) container; the photo fills it.
 *
 * A small "Google Maps" credit sits on the photo — Places photos must be
 * attributed to their source.
 */
export default function ShopPhoto({ shopId, hasPlace, alt, eager = false }: ShopPhotoProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  if (!hasPlace || failed) return null;

  return (
    <>
      {/* Plain img: the photo is a same-origin proxied Places image whose
          intrinsic size varies by source, so next/image gains nothing here. */}
      <img
        src={`/api/shop-photo/${shopId}`}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
      {loaded && (
        <span className="pointer-events-none absolute bottom-1.5 left-1.5 rounded bg-black/55 px-1.5 py-0.5 text-[8.5px] font-bold leading-none text-white">
          Google Maps
        </span>
      )}
    </>
  );
}
