import { Globe } from 'lucide-react';
import type { Shop, OpenHours } from '@/types';
import SectionHeading, { CARD_CLASS } from './SectionHeading';
import TrackedLink from '@/components/TrackedLink';

interface InfoSectionProps {
  shop: Shop;
}

const DAY_ORDER = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
const DAY_LABELS: Record<string, string> = {
  monday: 'Mon', tuesday: 'Tue', wednesday: 'Wed', thursday: 'Thu',
  friday: 'Fri', saturday: 'Sat', sunday: 'Sun',
};

const PAYMENT_LABELS: Record<string, string> = {
  cash: 'Cash', visa: 'Visa', mastercard: 'Mastercard', ic: 'IC Card',
};

function Label({ children }: { children: React.ReactNode }) {
  return <h3 className="mb-1.5 text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#9A9AA2]">{children}</h3>;
}

function OpenHoursDisplay({ hours }: { hours: OpenHours }) {
  const entries = DAY_ORDER.filter((d) => d in hours);
  if (entries.length === 0) return null;

  return (
    <div className="border-b border-[#F0F0EA] p-5">
      <Label>Hours</Label>
      <div className="grid grid-cols-[auto_1fr] gap-x-5 gap-y-1.5 text-[14px]">
        {entries.map((day) => {
          const slot = hours[day];
          return (
            <div key={day} className="contents">
              <span className="font-extrabold text-[#101014]">{DAY_LABELS[day]}</span>
              <span className={`font-semibold tabular-nums ${slot ? 'text-[#55555E]' : 'text-[#B5B5BC]'}`}>
                {slot ? `${slot.open} - ${slot.close}` : 'Closed'}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function InfoSection({ shop }: InfoSectionProps) {
  return (
    <section aria-labelledby="shop-info-heading">
      <SectionHeading id="shop-info-heading" title="営業時間・住所" label="HOURS & ADDRESS" />

      <div className={CARD_CLASS}>
        {/* Hours */}
        {shop.open_hours && <OpenHoursDisplay hours={shop.open_hours} />}

        {/* Address */}
        <div className="border-b border-[#F0F0EA] p-5">
          <Label>Address</Label>
          <p className="text-[14px] font-semibold text-[#101014]">{shop.address_en}</p>
          {shop.address_jp && <p className="mt-1 text-[12px] font-semibold text-[#8B8B93]">{shop.address_jp}</p>}
          {shop.floor_label && <p className="text-[12px] font-semibold text-[#8B8B93]">Floor: {shop.floor_label}</p>}
        </div>

        {/* Payment */}
        <div className="border-b border-[#F0F0EA] p-5">
          <Label>Payment</Label>
          <div className="flex flex-wrap gap-1.5">
            {shop.payment_methods.map((m) => (
              <span key={m} className="rounded-[8px] bg-[#F4F4F0] px-2.5 py-1 text-[12px] font-bold text-[#55555E]">
                {PAYMENT_LABELS[m] || m}
              </span>
            ))}
          </div>
        </div>

        {/* ATM */}
        {shop.atm_nearby && shop.atm_note && (
          <div className="border-b border-[#F0F0EA] p-5">
            <Label>Nearest ATM</Label>
            <p className="text-[14px] text-[#55555E]">{shop.atm_note}</p>
          </div>
        )}

        {/* English Support */}
        <div className="p-5">
          <Label>English Support</Label>
          <p className="text-[14px] font-semibold text-[#55555E]">
            {shop.english_staff
              ? `Yes${shop.english_staff_days ? ` - ${shop.english_staff_days}` : ''}`
              : 'Limited / None'}
          </p>
        </div>
      </div>
    </section>
  );
}

/** Official links (same links as before, now shown as their own section). */
export function OfficialLinks({ shop }: InfoSectionProps) {
  if (!shop.website_url && !shop.twitter_handle) return null;

  // DB stores twitter_handle with a leading "@"; normalize so the label
  // shows a single "@" and the href has none.
  const twitterHandle = shop.twitter_handle?.replace(/^@+/, '');

  const pill =
    'flex min-h-12 items-center justify-center gap-2 rounded-full border-[1.5px] border-[#E6E6E0] bg-white px-5 text-[14px] font-bold text-[#101014] transition-colors hover:border-[#101014]/30';

  return (
    <section aria-labelledby="shop-links-heading">
      <SectionHeading id="shop-links-heading" title="公式リンク" label="OFFICIAL LINKS" />
      <div className="flex flex-wrap gap-2">
        {shop.website_url && (
          <TrackedLink
            href={shop.website_url}
            event="shop_outbound_click"
            params={{ shop_id: shop.id, shop_name: shop.name_en, link_kind: 'website' }}
            target="_blank"
            rel="noopener noreferrer"
            className={pill}
          >
            <Globe className="size-4 text-[#E3350D]" aria-hidden="true" />
            Website
          </TrackedLink>
        )}
        {twitterHandle && (
          <TrackedLink
            href={`https://x.com/${twitterHandle}`}
            event="shop_outbound_click"
            params={{ shop_id: shop.id, shop_name: shop.name_en, link_kind: 'x' }}
            target="_blank"
            rel="noopener noreferrer"
            className={pill}
          >
            @{twitterHandle}
          </TrackedLink>
        )}
      </div>
    </section>
  );
}
