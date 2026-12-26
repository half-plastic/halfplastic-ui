import { useMemo, useState } from 'react';

import type { Product } from './data';
import { FREE_FROM } from './theme';

export type Line = { product: Product; count: number };

/** What is in the cart. Prices are counted in cents so the sums come out even. */
export function useCart() {
  const [lines, setLines] = useState<Line[]>([]);
  return useMemo(() => {
    const cents = lines.reduce((sum, l) => sum + Math.round(l.product.price * 100) * l.count, 0);
    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.count, 0),
      total: cents / 100,
      /** Still to spend before shipping is free. */
      missing: Math.max(0, FREE_FROM - cents / 100),
      progress: Math.min(1, cents / 100 / FREE_FROM),
      /** The one added last, shown beside the total. */
      last: lines.at(-1)?.product,
      add: (product: Product, count = 1) =>
        setLines((all) => {
          const before = all.find((l) => l.product.id === product.id)?.count ?? 0;
          return [...all.filter((l) => l.product.id !== product.id), { product, count: before + count }];
        }),
      empty: () => setLines([]),
    };
  }, [lines]);
}

export type Cart = ReturnType<typeof useCart>;
