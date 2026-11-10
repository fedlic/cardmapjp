import type { ShopInventory } from '@/types';
import {
  CATEGORY_LABELS,
  CATEGORY_ICONS,
  AVAILABILITY_COLORS,
  AVAILABILITY_LABELS,
} from '@/types';
import SectionHeading, { CARD_CLASS } from './SectionHeading';

interface InventoryGridProps {
  inventory: ShopInventory[];
}

function formatPrice(min: number | null, max: number | null): string {
  if (!min && !max) return '';
  if (min && max) return `¥${min.toLocaleString()} - ¥${max.toLocaleString()}`;
  if (min) return `from ¥${min.toLocaleString()}`;
  return `up to ¥${max!.toLocaleString()}`;
}

export default function InventoryGrid({ inventory }: InventoryGridProps) {
  if (inventory.length === 0) return null;

  return (
    <section aria-labelledby="shop-stock-heading">
      <SectionHeading id="shop-stock-heading" title="取扱商品" label="IN STOCK" />
      <div className="grid grid-cols-2 gap-3">
        {inventory.map((item) => (
          <div key={item.id} className={`${CARD_CLASS} p-4`}>
            <div className="mb-2 flex size-10 items-center justify-center rounded-[12px] bg-[#F4F4F0] text-xl" aria-hidden="true">
              {CATEGORY_ICONS[item.category]}
            </div>
            <h3 className="text-[14px] font-extrabold text-[#101014]">{CATEGORY_LABELS[item.category]}</h3>
            <span className={`mt-1.5 inline-block rounded-full px-2 py-0.5 text-[10.5px] font-bold ${AVAILABILITY_COLORS[item.availability]}`}>
              {AVAILABILITY_LABELS[item.availability]}
            </span>
            {(item.price_range_min || item.price_range_max) && (
              <p className="mt-1.5 text-[12px] font-semibold text-[#8B8B93]">{formatPrice(item.price_range_min, item.price_range_max)}</p>
            )}
            {item.notes_en && (
              <p className="mt-1 line-clamp-2 text-[12px] text-[#8B8B93]">{item.notes_en}</p>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
