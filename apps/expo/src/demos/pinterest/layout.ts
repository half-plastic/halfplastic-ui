import type { Pin } from './data';
import { MARGIN } from './theme';

export type Rect = { x: number; y: number; width: number; height: number };

export type Placed = {
  pin: Pin;
  /** The whole card, in the grid's own coordinates. */
  card: Rect;
  /** Just the picture, which is what flies. */
  image: Rect;
};

/** Height of an ad's bordered strip ("Install", "Shop now"). */
export const CTA_H = 36;
/** Between a collection's big picture and the two under it. */
export const COLLECTION_GAP = 6;

/** What sits under the picture, gap to the next pin included. */
function footerHeight(pin: Pin, width: number) {
  let h = 0;
  if (pin.collection) h += COLLECTION_GAP + Math.round((width - COLLECTION_GAP) / 2);
  if (pin.ad?.cta) h += CTA_H;
  if (pin.ad) return h + (pin.ad.logo ? 66 : 67);
  if (pin.dots) h += 13;
  return h + (pin.caption ? 32 : 30);
}

/** Two columns, each pin going to the shorter one. A wide pin spans both. */
export function masonry(pins: Pin[], width: number): { placed: Placed[]; height: number } {
  const col = (width - MARGIN * 3) / 2;
  const tops = [0, 0];
  const placed = pins.map((pin): Placed => {
    const w = pin.wide ? width - MARGIN * 2 : col;
    const c = pin.wide || tops[0] <= tops[1] ? 0 : 1;
    const x = MARGIN + c * (col + MARGIN);
    const y = pin.wide ? Math.max(...tops) : tops[c];
    const image = { x, y, width: w, height: Math.round(w * pin.ratio) };
    const height = image.height + footerHeight(pin, w);
    if (pin.wide) tops[0] = tops[1] = y + height;
    else tops[c] = y + height;
    return { pin, card: { ...image, height }, image };
  });
  return { placed, height: Math.max(...tops) };
}
