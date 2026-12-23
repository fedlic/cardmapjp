import type { OpenHours, Shop } from '@/types';

type SearchableShop = Pick<Shop, 'name_jp' | 'name_en' | 'address_jp'>;

const WEEKDAYS = [
  'sunday',
  'monday',
  'tuesday',
  'wednesday',
  'thursday',
  'friday',
  'saturday',
] as const;

export function normalizeShopSearch(value: string): string {
  return value.toLowerCase().replace(/[\s\u3000]+/g, '');
}

export function shopMatchesSearch(shop: SearchableShop, query: string): boolean {
  const normalizedQuery = normalizeShopSearch(query);
  if (!normalizedQuery) return true;

  return [shop.name_jp, shop.name_en, shop.address_jp].some((value) =>
    value ? normalizeShopSearch(value).includes(normalizedQuery) : false,
  );
}

function getTokyoDayAndTime(at: Date): { dayIndex: number; time: string } {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Tokyo',
    weekday: 'long',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(at);

  const weekday = parts.find((part) => part.type === 'weekday')?.value.toLowerCase();
  const hour = parts.find((part) => part.type === 'hour')?.value;
  const minute = parts.find((part) => part.type === 'minute')?.value;

  if (!weekday || !hour || !minute) {
    throw new Error('Failed to format Japan time');
  }

  const dayIndex = WEEKDAYS.indexOf(weekday as (typeof WEEKDAYS)[number]);
  if (dayIndex === -1) {
    throw new Error('Failed to resolve the Japan weekday');
  }

  return { dayIndex, time: `${hour}:${minute}` };
}

export function isShopOpenAt(
  hours: OpenHours | null,
  at: Date = new Date(),
): boolean | undefined {
  if (!hours) return undefined;

  const { dayIndex, time } = getTokyoDayAndTime(at);
  const slot = hours[WEEKDAYS[dayIndex]];

  if (slot?.open && slot.close) {
    if (slot.close < slot.open) {
      if (time >= slot.open) return true;
    } else if (time >= slot.open && time <= slot.close) {
      return true;
    }
  }

  // Overnight hours are stored on the day the shop opens, so the period after
  // midnight belongs to yesterday's slot.
  const previousSlot = hours[WEEKDAYS[(dayIndex + 6) % 7]];
  return Boolean(
    previousSlot?.open &&
      previousSlot.close &&
      previousSlot.close < previousSlot.open &&
      time <= previousSlot.close,
  );
}

export function isShopOpenNow(hours: OpenHours | null): boolean | undefined {
  return isShopOpenAt(hours);
}

/** Shops rendered per "Show more shops" page in the home list. */
export const SHOP_LIST_PAGE_SIZE = 20;

/** Visible count after one "Show more" click, capped at the list length. */
export function nextVisibleCount(
  current: number,
  total: number,
  pageSize: number = SHOP_LIST_PAGE_SIZE,
): number {
  return Math.max(0, Math.min(current + pageSize, total));
}

/** How many shops are still hidden behind the "Show more" button. */
export function remainingShopCount(visible: number, total: number): number {
  return Math.max(0, total - visible);
}
