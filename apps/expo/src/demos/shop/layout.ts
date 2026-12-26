import { metrics } from './theme';

export type Rect = { x: number; y: number; width: number; height: number };

/** Side of a tile in a store's card. */
export const tileSize = (W: number) => (W - metrics.gutter * 4 - metrics.gap) / 2;

/** Height of a store's card with this many rows of tiles. */
export const cardHeight = (W: number, rows: number) => metrics.tilesTop + rows * tileSize(W) + (rows - 1) * metrics.gap + metrics.cardFoot;

/** Where tile `i` lies in its card. Known without measuring, so a page can open without its tile. */
export function tileInCard(i: number, W: number): Rect {
  const side = tileSize(W);
  return {
    x: metrics.gutter + (i % 2) * (side + metrics.gap),
    y: metrics.tilesTop + Math.floor(i / 2) * (side + metrics.gap),
    width: side,
    height: side,
  };
}

/** The same tile on the screen, in a card whose top is at `top`. */
export function tileOnScreen(i: number, W: number, top: number): Rect {
  const r = tileInCard(i, W);
  return { ...r, x: r.x + metrics.gutter, y: r.y + top };
}
