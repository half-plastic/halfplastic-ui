import type { SkCanvas } from '@shopify/react-native-skia';
import { Skia } from '@shopify/react-native-skia';

import { glyph, shade, soft, solid, TINTS, WHITE, type Kit } from './draw';
import type { GlyphName } from './glyphs.generated';
import { clamp01, fade, mix, spring, type Tint } from './theme';

type Cell = { col: number; row: number; color: Tint; icon: GlyphName; order: number };
type Group = {
  cells: [Cell, Cell, Cell, Cell];
  /** Where the four first meet, near the middle, and where they end up. */
  meet: [number, number];
  home: [number, number];
  size: number;
  rotate: number;
};

const cell = (col: number, row: number, color: Tint, icon: GlyphName, order: number): Cell => ({ col, row, color, icon, order });

/** Cells are listed top left, top right, bottom left, bottom right, as they sit in the group. */
const GROUPS: Group[] = [
  {
    cells: [cell(2, 3, 'royal', 'gift', 4), cell(2, 0, 'azure', 'shirt', 10), cell(3, 3, 'sky', 'stadium', 14), cell(1, 3, 'slate', 'car', 11)],
    meet: [164, 300],
    home: [91.7, 283.6],
    size: 119,
    rotate: -7,
  },
  {
    cells: [cell(2, 1, 'orange', 'fork', 0), cell(1, 0, 'violet', 'ferris', 8), cell(0, 0, 'magenta', 'elephant', 12), cell(1, 1, 'crimson', 'bank', 1)],
    meet: [150, 330],
    home: [104.4, 448],
    size: 146,
    rotate: -10,
  },
  {
    cells: [cell(3, 1, 'magenta', 'sparkle', 7), cell(3, 0, 'rose', 'pizza', 13), cell(3, 2, 'iris', 'lotus', 9), cell(0, 2, 'plum', 'fork', 5)],
    meet: [236, 262],
    home: [281.9, 220],
    size: 168,
    rotate: 8,
  },
  {
    cells: [cell(2, 2, 'green', 'tree', 3), cell(1, 2, 'yellow', 'tent', 2), cell(0, 1, 'lime', 'leaf', 6), cell(0, 3, 'amber', 'shirt', 15)],
    meet: [200, 388],
    home: [272.5, 417.7],
    size: 117,
    rotate: 6,
  },
];

const TILE = 58;
const RADIUS = 16;
const PITCH = 89;
const GRID_X = 196.5 - PITCH * 1.5;
const GRID_Y = 190;
const RIM = 3;

const POP = 0.047;
const GATHER_AT = 1.85;

/** "Group Places Your Way": sixteen tiles pop in from the middle, run together, and fly apart as four lists. */
export function drawGroups(canvas: SkCanvas, kit: Kit, t: number) {
  'worklet';
  // First they run in; before they have quite met, the groups take off.
  const run = t - GATHER_AT;
  const fly = spring(run - 0.17, 0.5, 0.26);
  const joined = clamp01((run - 0.14) / 0.12);

  for (let g = 0; g < GROUPS.length; g++) {
    const group = GROUPS[g];
    const cx = mix(group.meet[0], group.home[0], fly);
    const cy = mix(group.meet[1], group.home[1], fly);
    const side = mix(TILE * 2 + RIM, group.size, fly);
    const size = (side - RIM * 2 - 4) / 2;
    const turn = group.rotate * fly;
    const cos = Math.cos((turn * Math.PI) / 180);
    const sin = Math.sin((turn * Math.PI) / 180);

    if (joined > 0) {
      canvas.save();
      canvas.translate(cx, cy);
      canvas.rotate(turn, 0, 0);
      const r = (RADIUS / TILE) * size + RIM;
      const box = (dy: number) => {
        'worklet';
        return Skia.RRectXY(Skia.XYWHRect(-side / 2, -side / 2 + dy, side, side), r, r);
      };
      canvas.drawRRect(box(3), shade(0.15 * joined, 5));
      canvas.drawRRect(box(0), solid(WHITE, joined));
      canvas.restore();
    }

    for (let k = 0; k < 4; k++) {
      const c = group.cells[k];
      const at = t - c.order * POP;
      if (at <= 0) continue;
      const pop = spring(at, 0.4, 0.2);
      const come = spring(run - (c.order % 4) * 0.012, 0.3, 0.06);
      const sx = (k % 2 === 0 ? -1 : 1) * (size / 2 + 2);
      const sy = (k < 2 ? -1 : 1) * (size / 2 + 2);
      const x = mix(GRID_X + c.col * PITCH, cx + sx * cos - sy * sin, come);
      const y = mix(GRID_Y + c.row * PITCH, cy + sx * sin + sy * cos, come);
      const s = mix(TILE, size, clamp01(fly > 0 ? 1 : come)) * mix(0.72, 1, pop);
      // Knocked about on the way in, level by the time they meet.
      const tumble = Math.sin(Math.PI * clamp01(come)) * (k % 2 === 0 ? -9 : 9);

      canvas.save();
      canvas.translate(x, y);
      canvas.rotate(tumble + turn, 0, 0);
      soft(canvas, -s / 2, -s / 2, s, s, 7 * (1 - fade(at, 0.02, 0.26)), fade(at, 0, 0.24), () => {
        'worklet';
        const outer = (RADIUS / TILE) * s;
        const inner = outer * (1 - clamp01(fly * 1.6));
        const rect = Skia.XYWHRect(-s / 2, -s / 2, s, s);
        if (joined < 1) {
          const rim = Skia.XYWHRect(-s / 2 - RIM, -s / 2 - RIM, s + RIM * 2, s + RIM * 2);
          const low = Skia.XYWHRect(-s / 2 - RIM, -s / 2 - RIM + 3, s + RIM * 2, s + RIM * 2);
          canvas.drawRRect(Skia.RRectXY(low, outer + RIM, outer + RIM), shade(0.13 * (1 - joined), 4));
          canvas.drawRRect(Skia.RRectXY(rim, outer + RIM, outer + RIM), solid(WHITE, 1 - joined));
        }
        // Only the corner on the outside of the group stays round.
        const at4 = (corner: number) => {
          'worklet';
          const r = corner === k ? outer : inner;
          return { x: r, y: r };
        };
        canvas.drawRRect({ rect, topLeft: at4(0), topRight: at4(1), bottomLeft: at4(2), bottomRight: at4(3) }, solid(TINTS[c.color]));
        glyph(canvas, kit.glyphs[c.icon], 0, 0, s * 0.62);
      });
      canvas.restore();
    }
  }
}
