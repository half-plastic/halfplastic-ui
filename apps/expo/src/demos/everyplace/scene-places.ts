import type { SkCanvas } from '@shopify/react-native-skia';

import { tile, type Kit } from './draw';
import type { GlyphName } from './glyphs.generated';
import { fade, mix, spring, type Tint } from './theme';

type Spot = [x: number, y: number, size: number, rotate: number, color: Tint, icon: GlyphName];

/** The first one is the big one in the middle; the rest burst out from behind it in this order. */
const SPOTS: Spot[] = [
  [204, 306, 126, 20, 'crimson', 'bank'],
  [10, 111, 104, 3, 'azure', 'waves'],
  [211, 62, 98, 2, 'royal', 'gift'],
  [377, 80, 100, -12, 'slate', 'car'],
  [102, 165, 58, -4, 'magenta', 'pizza'],
  [316, 204, 60, 6, 'sky', 'stadium'],
  [22, 291, 100, -22, 'orange', 'fork'],
  [382, 307, 95, -12, 'amber', 'shirt'],
  [101, 396, 56, -12, 'yellow', 'leaf'],
  [24, 506, 95, 2, 'green', 'tree'],
  [200, 518, 94, 16, 'violet', 'ferris'],
  [301, 428, 60, 3, 'lime', 'cart'],
  [380, 501, 92, -12, 'teal', 'ticket'],
];

/** "Remember Every Place Worth Saving": tiles thrown out from the middle, a little too far, and back. */
export function drawPlaces(canvas: SkCanvas, kit: Kit, t: number) {
  'worklet';
  const [cx, cy] = SPOTS[0];
  for (let i = SPOTS.length - 1; i >= 0; i--) {
    const [x, y, size, rotate, color, icon] = SPOTS[i];
    const at = t - (i === 0 ? 0 : 0.05 + i * 0.038);
    if (at <= 0) continue;
    const out = spring(at, 0.72, i === 0 ? 0.42 : 0.5);
    // They come out on the side they are heading for, not from dead centre.
    const fromX = mix(cx, x, 0.12);
    const fromY = mix(cy, y, 0.12);
    tile(canvas, kit, {
      x: mix(fromX, x, out),
      y: mix(fromY, y, out),
      size: size * mix(0.22, 1, out),
      rotate: rotate * mix(2.2, 1, out),
      color,
      icon,
      alpha: fade(at, 0, 0.24),
      blur: 9 * (1 - fade(at, 0.02, 0.34)),
      rim: 0.035,
    });
  }
}
