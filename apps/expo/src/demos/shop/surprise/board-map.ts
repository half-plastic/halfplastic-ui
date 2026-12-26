import { card, tile, TILE_DROP } from './theme';

/** The pattern of collections: eight by eight, and each repeat to the right starts three rows further on. */
export const SIDE = 8;
const SHIFT = 3;

/** How far a column hangs below the row it starts on. The shader has the same list. */
export const DROP = [10, -47, 30, -26, 56, 0, -58, -36];

export type Cell = { c: number; r: number };

const mod = (a: number, n: number) => {
  'worklet';
  return ((a % n) + n) % n;
};

export function columnDrop(c: number) {
  'worklet';
  return DROP[mod(c, SIDE)];
}

/** Which collection lies in column `c`, row `r` of the endless board. */
export function collectionAt(c: number, r: number) {
  'worklet';
  return mod(c, SIDE) + SIDE * mod(r + Math.floor(c / SIDE) * SHIFT, SIDE);
}

export function cellCentre(c: number, r: number) {
  'worklet';
  return { x: c * card.pitchX, y: r * card.pitchY + columnDrop(c) };
}

export function cellNear(x: number, y: number): Cell {
  'worklet';
  const c = Math.round(x / card.pitchX);
  return { c, r: Math.round((y - columnDrop(c)) / card.pitchY) };
}

/** The card under a point of the board, or null between them. */
export function cellUnder(x: number, y: number): Cell | null {
  'worklet';
  const cell = cellNear(x, y);
  const at = cellCentre(cell.c, cell.r);
  return Math.abs(x - at.x) <= card.w / 2 && Math.abs(y - at.y) <= card.h / 2 ? cell : null;
}

/** The nearest place this collection turns up, at least a few cards away. */
export function findCollection(index: number, from: Cell): Cell {
  let best: Cell | null = null;
  let bestScore = Infinity;
  for (let c = from.c - 6; c <= from.c + 6; c++) {
    for (let r = from.r - 6; r <= from.r + 6; r++) {
      if (collectionAt(c, r) !== index) continue;
      const d = Math.hypot((c - from.c) * 1.3, r - from.r);
      const score = d < 3 ? 100 - d : d;
      if (score < bestScore) {
        best = { c, r };
        bestScore = score;
      }
    }
  }
  return best ?? from;
}

/** Products lie in four columns; the board opens on the third one's third. */
export const COLUMNS = 4;
const START = { c: 2, r: 2 };

export function tileCentre(i: number) {
  'worklet';
  const c = i % COLUMNS;
  const r = Math.floor(i / COLUMNS);
  return { x: (c - START.c) * tile.pitch, y: (r - START.r) * tile.pitch + TILE_DROP[c] };
}

/** Which product is in the middle at first. */
export const FIRST_TILE = START.r * COLUMNS + START.c;

/** As far as the products can be dragged before they start to pull back. */
export function tileBounds(count: number) {
  const rows = Math.ceil(count / COLUMNS);
  return {
    minX: -START.c * tile.pitch,
    maxX: (COLUMNS - 1 - START.c) * tile.pitch,
    minY: -START.r * tile.pitch,
    maxY: (rows - 1 - START.r) * tile.pitch,
  };
}
