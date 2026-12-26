import type { Item } from './data';
import { GAP } from './theme';

export type Rect = { x: number; y: number; width: number; height: number };
export type Placed = { item: Item; rect: Rect };

/** Two columns, each picture going to the shorter one. */
export function masonry(items: Item[], width: number): { placed: Placed[]; height: number } {
  const col = (width - GAP * 3) / 2;
  const tops = [0, 0];
  const placed = items.map((item): Placed => {
    const c = tops[0] <= tops[1] ? 0 : 1;
    const rect = { x: GAP + c * (col + GAP), y: tops[c], width: col, height: Math.round(col * item.ratio) };
    tops[c] += rect.height + GAP;
    return { item, rect };
  });
  return { placed, height: Math.max(...tops) };
}
