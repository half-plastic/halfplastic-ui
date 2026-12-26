import type { SkCanvas } from '@shopify/react-native-skia';
import { Skia } from '@shopify/react-native-skia';

import { glyph, soft, solid, tile, TINTS, type Kit } from './draw';
import type { GlyphName } from './glyphs.generated';
import { clamp01, fade, mix, spring, type Tint } from './theme';

type Satellite = [dx: number, dy: number, size: number, rotate: number, icon: GlyphName];
type Category = { label: string; color: Tint; icon: GlyphName; row: number; order: number; tilt: number; around: Satellite[] };

/** Two to a row, left then right. `order` is when each flies in. */
export const CATEGORIES: Category[] = [
  { label: 'Attraction', color: 'crimson', icon: 'bank', row: 0, order: 4, tilt: -4, around: [[-34, -108, 68, -12, 'ferris'], [174, -78, 65, -8, 'fish'], [56, 89, 66, 4, 'elephant']] },
  { label: 'Food', color: 'orange', icon: 'fork', row: 0, order: 2, tilt: 3, around: [[-128, -84, 64, -10, 'pizza'], [22, -104, 68, 9, 'fish'], [-52, 92, 66, 7, 'leaf']] },
  { label: 'Culture', color: 'amber', icon: 'ticket', row: 1, order: 3, tilt: -2.5, around: [[-10, -104, 68, 8, 'bank'], [150, -72, 62, -9, 'sparkle'], [44, 96, 66, -6, 'ferris']] },
  { label: 'Outdoors', color: 'green', icon: 'tree', row: 1, order: 7, tilt: -2, around: [[-139, -115, 69, -6, 'umbrella'], [13, -99, 61, 14, 'leaf'], [-160, 68, 60, 8, 'tree'], [26, 95, 66, -8, 'ferry']] },
  { label: 'Sports', color: 'blue', icon: 'stadium', row: 2, order: 6, tilt: 0, around: [[-11, -126, 60, 12, 'bowling'], [112, -94, 56, -14, 'dumbbell'], [33, 114, 68, 14, 'stadium']] },
  { label: 'Stay', color: 'indigo', icon: 'bed', row: 2, order: 0, tilt: 2.5, around: [[-120, -96, 64, -9, 'tent'], [30, -110, 66, 8, 'bed'], [-88, 88, 60, 10, 'lotus']] },
  { label: 'Shopping', color: 'violet', icon: 'bag', row: 3, order: 1, tilt: -3, around: [[-16, -106, 66, -8, 'gift'], [142, -86, 62, 12, 'shirt'], [104, 76, 58, -10, 'cart']] },
  { label: 'Travel', color: 'steel', icon: 'car', row: 3, order: 5, tilt: 3, around: [[-132, -82, 64, 8, 'ferry'], [16, -108, 66, -12, 'waves'], [-116, 66, 58, 9, 'umbrella']] },
];

/** The ones the recording shows come first. */
const TURNS = [3, 4, 0, 1, 5, 2, 6, 7];

const PILL_H = 52.5;
const PILL_GAP = 25;
const ROW_PITCH = 79;
const FIRST_ROW = 226;
const LABEL_X = 57;

const FLY_GAP = 0.115;
const FOCUS_AT = 1.75;
const FOCUS_FOR = 1.42;

function pill(canvas: SkCanvas, kit: Kit, index: number, x: number, y: number, w: number, color: [number, number, number], ink: number) {
  'worklet';
  canvas.drawRRect(Skia.RRectXY(Skia.XYWHRect(x, y, w, PILL_H), PILL_H / 2, PILL_H / 2), solid(color));
  const label = kit.pills[index];
  soft(canvas, x, y, w, PILL_H, 0, ink, () => {
    'worklet';
    glyph(canvas, kit.glyphs[CATEGORIES[index].icon], x + 31, y + PILL_H / 2, 27);
    label.paragraph.paint(canvas, x + LABEL_X, y + (PILL_H - label.height) / 2);
  });
}

/** "Focus your map": the categories fly in, then one at a time takes the stage while the rest go grey. */
export function drawFocus(canvas: SkCanvas, kit: Kit, t: number, width: number) {
  'worklet';
  const widths = kit.pills.map((p) => p.width + LABEL_X + 22);
  const left: number[] = [];
  const top: number[] = [];
  for (let i = 0; i < 8; i += 2) {
    const start = (width - (widths[i] + PILL_GAP + widths[i + 1])) / 2;
    left.push(start, start + widths[i] + PILL_GAP);
    top.push(FIRST_ROW - PILL_H / 2 + (i / 2) * ROW_PITCH, FIRST_ROW - PILL_H / 2 + (i / 2) * ROW_PITCH);
  }

  const since = t - FOCUS_AT;
  const turn = Math.floor(since / FOCUS_FOR);
  const grey = clamp01(since / 0.24);

  // The rows, losing their colour for as long as something has the focus.
  for (let i = 0; i < 8; i++) {
    const c = CATEGORIES[i];
    const at = t - c.order * FLY_GAP;
    if (at <= 0) continue;
    const home = spring(at, 0.55, 0.12);
    const cx = left[i] + widths[i] / 2;
    const dx = (width / 2 - cx) * 0.16 * (1 - home);
    const dy = (FIRST_ROW + ROW_PITCH * 1.5 - (top[i] + PILL_H / 2)) * 0.16 * (1 - home);
    const from = TINTS[c.color];
    const color: [number, number, number] = [mix(from[0], 0.918, grey), mix(from[1], 0.918, grey), mix(from[2], 0.933, grey)];
    soft(canvas, left[i] + dx, top[i] + dy, widths[i], PILL_H, 11 * (1 - fade(at, 0.03, 0.34)), fade(at, 0, 0.3), () => {
      'worklet';
      pill(canvas, kit, i, left[i] + dx, top[i] + dy, widths[i], color, 1);
    });
  }
  if (since <= 0) return;

  // The one on its way out, then the one on its way in over it.
  for (let n = Math.max(0, turn - 1); n <= turn; n++) {
    const i = TURNS[n % TURNS.length];
    const c = CATEGORIES[i];
    const up = since - n * FOCUS_FOR;
    const down = up - FOCUS_FOR;
    const alpha = 1 - clamp01((down - 0.03) / 0.2);
    if (alpha <= 0) continue;
    const cx = left[i] + widths[i] / 2;
    const cy = top[i] + PILL_H / 2;
    const shrink = spring(down, 0.34);

    for (let k = 0; k < c.around.length; k++) {
      const [dx, dy, size, rotate, icon] = c.around[k];
      const at = up - 0.05 - k * 0.018;
      if (at <= 0) continue;
      const out = spring(at, 0.44, 0.24) * (1 - shrink * 0.75);
      tile(canvas, kit, {
        x: cx + dx * out,
        y: cy + dy * out,
        size: size * mix(0.2, 1, out),
        rotate: rotate * out,
        color: c.color,
        icon,
        alpha: fade(at, 0, 0.16) * alpha,
        rim: 0.045,
      });
    }

    const size = spring(up, 0.4, 0.16) * (1 - shrink);
    canvas.save();
    canvas.translate(cx, cy);
    canvas.rotate(c.tilt * size, 0, 0);
    canvas.scale(1 + 0.57 * size, 1 + 0.57 * size);
    soft(canvas, -widths[i] / 2, -PILL_H / 2, widths[i], PILL_H, 0, alpha, () => {
      'worklet';
      pill(canvas, kit, i, -widths[i] / 2, -PILL_H / 2, widths[i], TINTS[c.color], 1);
    });
    canvas.restore();
  }
}
