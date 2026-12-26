import type { SkCanvas } from '@shopify/react-native-skia';
import { Skia } from '@shopify/react-native-skia';

import { photo, shade, soft, solid, TINTS, type Kit } from './draw';
import { fade, mix, spring, type Tint } from './theme';

type Item =
  | { kind: 'note'; text: string; color: Tint; y: number; side: 'left' | 'right'; inset: number; tail: 'left' | 'right' }
  | { kind: 'photo'; image: 'matcha' | 'wave'; y: number; x: number };

/** In the order they arrive; `y` is from the top of the first note. */
export const ITEMS: Item[] = [
  { kind: 'note', text: 'Need to try the matcha\nice cream here', color: 'crimson', y: 0, side: 'right', inset: 34, tail: 'left' },
  { kind: 'photo', image: 'matcha', x: 20, y: 69 },
  { kind: 'note', text: 'Must get a selfie here!', color: 'orange', y: 98.5, side: 'right', inset: 24, tail: 'right' },
  { kind: 'note', text: 'Pancakes look amazing', color: 'amber', y: 173, side: 'left', inset: 25, tail: 'left' },
  { kind: 'photo', image: 'wave', x: 285, y: 238 },
  { kind: 'note', text: 'Wren recommended\nthis place', color: 'green', y: 249, side: 'left', inset: 47, tail: 'left' },
  { kind: 'note', text: 'Open late on Fridays', color: 'sky', y: 350, side: 'left', inset: 58, tail: 'right' },
];
export const NOTES = ITEMS.filter((i) => i.kind === 'note');

const EVERY = 0.73;
const PHOTO = 88;
const PAD = 18;
/** Where the top of the pile stands once each item is in: it rises to keep itself centred. */
const TOPS = [278, 189, 189, 117, 117, 117, 112];

/** "Remember Why You Saved It": notes and photos land one at a time, and the pile moves up for them. */
export function drawNotes(canvas: SkCanvas, kit: Kit, t: number, width: number) {
  'worklet';
  let top = TOPS[0];
  for (let i = 1; i < TOPS.length; i++) top += (TOPS[i] - TOPS[i - 1]) * spring(t - i * EVERY, 0.46, 0.14);

  let note = 0;
  for (let i = 0; i < ITEMS.length; i++) {
    const item = ITEMS[i];
    const label = item.kind === 'note' ? kit.notes[note++] : null;
    const at = t - i * EVERY;
    if (at <= 0) continue;
    const home = spring(at, 0.42, 0.1);
    const y = top + item.y + 13 * (1 - home);
    const alpha = fade(at, 0, 0.28);
    const blur = 8 * (1 - fade(at, 0.03, 0.3));

    if (item.kind === 'photo') {
      soft(canvas, item.x, y, PHOTO, PHOTO, blur * 0.6, alpha, () => {
        'worklet';
        canvas.save();
        canvas.translate(item.x, y + 3);
        canvas.scale(PHOTO / 100, PHOTO / 100);
        canvas.drawPath(kit.squircle, shade(0.14, 6));
        canvas.restore();
        photo(canvas, kit, item.image === 'matcha' ? kit.matcha : kit.wave, item.x, y, PHOTO);
      });
      continue;
    }
    if (!label) continue;
    const w = label.width + PAD * 2;
    const h = label.height + 32;
    const x = item.side === 'left' ? item.inset : width - item.inset - w;
    const r = Math.min(26, h / 2);
    soft(canvas, x, y, w, h + 10, blur, alpha, () => {
      'worklet';
      canvas.save();
      const s = mix(0.94, 1, home);
      canvas.translate(x + w / 2, y + h / 2);
      canvas.scale(s, s);
      canvas.translate(-w / 2, -h / 2);
      const paint = solid(TINTS[item.color]);
      canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(0, 0, w, h), r, r), paint);
      canvas.save();
      if (item.tail === 'left') canvas.translate(17, h - 2);
      else {
        canvas.translate(w - 13, h - 2);
        canvas.scale(-1, 1);
      }
      canvas.drawPath(kit.tail, paint);
      canvas.restore();
      label.paragraph.paint(canvas, PAD, (h - label.height) / 2);
      canvas.restore();
    });
  }
}
