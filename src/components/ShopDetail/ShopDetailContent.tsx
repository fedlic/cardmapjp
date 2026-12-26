import HeroSection from './HeroSection';
import AISummary from './AISummary';
import InventoryGrid from './InventoryGrid';
import InfoSection, { OfficialLinks } from './InfoSection';
import ReviewList from './ReviewList';
import AccessMap from './AccessMap';
import SectionHeading from './SectionHeading';
import PhotoSection from './PhotoSection';
import { getShopPhotos } from '@/data/shop-photos';
import ShopDetailAds from '@/components/ShopDetailAds';
import { NativeBottomSpacer } from '@/components/NativeAdBanner';
import type { Shop, ShopInventory, Review, GoogleReview } from '@/types';

interface ShopDetailContentProps {
  shop: Shop;
  inventory: ShopInventory[];
  reviews: Review[];
  googleReviews: GoogleReview[];
}

function formatDate(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  return d.toISOString().slice(0, 10);
}

export default function ShopDetailContent({ shop, inventory, reviews, googleReviews }: ShopDetailContentProps) {
  const directionsUrl = `https://www.google.com/maps/dir/?api=1&destination=${shop.location.lat},${shop.location.lng}&travelmode=walking`;
  const updatedAt = formatDate(shop.updated_at);
  const aiUpdatedAt = shop.ai_summary ? formatDate(shop.ai_summary_updated_at) : null;

  return (
    <div className="mx-auto max-w-2xl pb-8">
      {shop.is_closed && (
        <div className="mx-4 mb-3 rounded-[24px] border border-red-200 bg-red-50 px-4 py-3 text-center">
          <span className="text-sm font-bold text-red-700">This shop is permanently closed</span>
        </div>
      )}

      {/* Header + shop hero / rating */}
      <HeroSection shop={shop} />

      <div className="space-y-9 px-4 pt-8">
        {/* Shop-provided photos (only shown when the shop has photos) */}
        <PhotoSection shopName={shop.name_en} photos={getShopPhotos(shop.id)} />

        {/* Hours / address */}
        <InfoSection shop={shop} />

        {/* Official links */}
        <OfficialLinks shop={shop} />

        {/* Access map */}
        <section aria-labelledby="shop-access-heading">
          <SectionHeading id="shop-access-heading" title="アクセス" label="ACCESS" />
          <AccessMap shop={shop} />
          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 flex min-h-12 w-full items-center justify-center rounded-full bg-[#101014] px-5 text-[15px] font-extrabold text-white transition-colors hover:bg-[#2A2A32]"
          >
            Get Directions
          </a>
        </section>

        <AISummary summary={shop.ai_summary} tips={shop.visitor_tips} />
        {inventory.length > 0 && <InventoryGrid inventory={inventory} />}

        <ReviewList reviews={reviews} shopId={shop.id} googleReviews={googleReviews} />

        {/* Web: AdSense. Native app: AdSense is hidden, AdMob banner instead. */}
        <ShopDetailAds slot={process.env.NEXT_PUBLIC_ADSENSE_SLOT_DETAIL || "2671398626"} />

        {/* Sources / update info (existing fields only) */}
        <section aria-labelledby="shop-source-heading" className="border-t border-[#E6E6E0] pt-5">
          <h2 id="shop-source-heading" className="text-[9px] font-extrabold tracking-[0.2em] text-[#B5B5BC]">
            SOURCES &amp; UPDATES
          </h2>
          <ul className="mt-2 space-y-1 text-[12px] font-semibold text-[#8B8B93]">
            {updatedAt && <li>Shop info last updated: {updatedAt}</li>}
            {aiUpdatedAt && <li>AI summary generated: {aiUpdatedAt}</li>}
            {(shop.google_rating || googleReviews.length > 0) && <li>Ratings &amp; reviews: Google</li>}
            <li>Map data: &copy; OpenStreetMap contributors</li>
          </ul>
          <p className="mt-3 text-[12px] font-semibold text-[#8B8B93]">
            Hours and other details may change. Please check the official information before visiting.
          </p>
        </section>
      </div>

      {/* Native only: keep the page end clear of the overlay banner (no-op on web) */}
      <NativeBottomSpacer />
    </div>
  );
}
