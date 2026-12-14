import Image from 'next/image';
import SectionHeading from './SectionHeading';
import type { ShopPhoto } from '@/data/shop-photos';

interface PhotoSectionProps {
  shopName: string;
  photos: ShopPhoto[];
}

/**
 * Shop photos. On phones the photos sit in a horizontal swipe row (one photo
 * mostly in view, the next peeking in); from `sm` up they show side by side.
 * Tapping a photo opens it full size. Renders nothing when there are no photos.
 */
export default function PhotoSection({ shopName, photos }: PhotoSectionProps) {
  if (photos.length === 0) return null;

  return (
    <section aria-labelledby="shop-photos-heading">
      <SectionHeading id="shop-photos-heading" title="写真" label="PHOTOS" />
      <ul className="-mx-4 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:grid sm:grid-cols-2 sm:overflow-visible sm:px-0">
        {photos.map((photo, i) => (
          <li key={photo.src} className="w-[85%] shrink-0 snap-center sm:w-auto">
            <a
              href={photo.src}
              target="_blank"
              rel="noopener"
              className="block overflow-hidden rounded-[20px] border border-[#EEEEE8] bg-[#F4F4F0]"
            >
              <Image
                src={photo.src}
                width={photo.width}
                height={photo.height}
                alt={`${shopName}: ${photo.alt}`}
                sizes="(min-width: 640px) 336px, 85vw"
                priority={i === 0}
                className="aspect-[4/3] h-auto w-full object-cover"
              />
            </a>
          </li>
        ))}
      </ul>
      <p className="mt-2 text-[11px] font-semibold text-[#8B8B93]">Photos provided by the shop</p>
    </section>
  );
}
