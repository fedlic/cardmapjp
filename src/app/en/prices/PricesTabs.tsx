'use client';

import { useState } from 'react';

export type PriceItem = {
  name: string;
  priceJpy: number;
  change: string;
};

export type PriceTab = {
  sheetUpdated: string;
  items: PriceItem[];
};

const TABS = [
  { key: 'pokemon', label: 'Pokémon' },
  { key: 'onepiece', label: 'ONE PIECE' },
] as const;

type TabKey = (typeof TABS)[number]['key'];

function ChangeBadge({ change }: { change: string }) {
  if (change === 'UP') {
    return (
      <span className="inline-block rounded bg-red-50 text-[#E3350D] text-xs font-semibold px-2 py-0.5">
        ▲ UP
      </span>
    );
  }
  if (change === 'DOWN') {
    return (
      <span className="inline-block rounded bg-sky-50 text-sky-600 text-xs font-semibold px-2 py-0.5">
        ▼ DOWN
      </span>
    );
  }
  if (change === 'RESTOCKED') {
    return (
      <span className="inline-block rounded bg-emerald-50 text-emerald-600 text-xs font-semibold px-2 py-0.5">
        RESTOCKED
      </span>
    );
  }
  return <span className="text-gray-300 text-xs">—</span>;
}

export default function PricesTabs({
  tabs,
  usdRate,
}: {
  tabs: Record<TabKey, PriceTab>;
  usdRate: number;
}) {
  const [active, setActive] = useState<TabKey>('pokemon');
  const tab = tabs[active];

  return (
    <div>
      <div
        role="tablist"
        aria-label="Card game"
        className="flex gap-2 mb-4"
      >
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={active === t.key}
            onClick={() => setActive(t.key)}
            className={
              active === t.key
                ? 'rounded-full bg-gray-900 text-white text-sm font-semibold px-4 py-2'
                : 'rounded-full border border-gray-300 bg-white text-gray-700 text-sm font-semibold px-4 py-2 hover:border-gray-500'
            }
          >
            {t.label}
          </button>
        ))}
      </div>

      <p className="text-xs text-gray-500 mb-3">
        Price list {tab.sheetUpdated.replace('UPDATED at', 'updated at')} ·{' '}
        {tab.items.length} boxes
      </p>

      <div className="overflow-x-auto border border-gray-200 rounded-lg bg-white">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-gray-200 text-left text-gray-500">
              <th scope="col" className="px-4 py-3 font-medium">
                Product
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-right">
                Price (JPY)
              </th>
              <th
                scope="col"
                className="px-4 py-3 font-medium text-right hidden sm:table-cell"
              >
                USD est.
              </th>
              <th scope="col" className="px-4 py-3 font-medium text-center">
                Move
              </th>
            </tr>
          </thead>
          <tbody>
            {tab.items.map((item) => (
              <tr
                key={item.name}
                className="border-b border-gray-100 last:border-0"
              >
                <td className="px-4 py-3 text-gray-900">{item.name}</td>
                <td className="px-4 py-3 text-right font-semibold text-gray-900 whitespace-nowrap">
                  ¥{item.priceJpy.toLocaleString('en-US')}
                </td>
                <td className="px-4 py-3 text-right text-gray-500 whitespace-nowrap hidden sm:table-cell">
                  ${Math.round(item.priceJpy * usdRate).toLocaleString('en-US')}
                </td>
                <td className="px-4 py-3 text-center">
                  <ChangeBadge change={item.change} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
