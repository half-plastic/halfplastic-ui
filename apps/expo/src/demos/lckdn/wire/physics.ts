/**
 * The strand as a string stretched between two points off screen: a row of
 * nodes that each know how far they are from where they rest. A bend travels
 * along it as a wave, is reflected at the ends and dies down. The numbers were
 * fitted to the recording, whose free wobble this follows to half a point.
 *
 * Sideways it doesn't stretch at all. One node is the pivot, and every other
 * node's x follows from it by keeping the links their length, so pulling the
 * wire along drags all of its barbs with it.
 */
export const NODES = 49;
/** How far past each edge of the screen the ends are held. */
export const PAST_LEFT = 68;
export const PAST_RIGHT = 50;
/** The simulation always moves in steps of this many seconds, whatever the display does. */
const STEP = 1 / 480;

/** How fast a bend runs along the wire, points a second. */
const SPEED = 1280;
/** Pull back to the resting shape, drag from the air, and the wire's own resistance to being bent. */
const HOME = 38;
const AIR = 3.3;
const STIFF = 2500;
/** Being wire and not string, it won't fold: this rounds the bend off over about a dozen points. */
const BEND = 16000;
/** In a hand it is damped more, so a fast shake doesn't build up. */
const AIR_HELD = 5.5;
/** The spring that slides it back along its length after a sideways pull. */
const SLIDE = 16;
/** How much of the page's changes in speed the wire feels, and the page speed beyond which it feels no more. */
const SHOVE = 0.2;
const PAGE_MAX = 600;
const PAGE_LAG = 0.08;
/** The finger takes hold over this long rather than all at once. */
const GRIP = 0.03;
/** Freely follows the finger this far, then resists, giving at most this much more (less close to an end). */
const LOOSE = 60;
const REACH = 80;
const ROOM = 220;

const STILL_OFFSET = 0.04;
const STILL_SPEED = 1;

export type Strand = {
  /** Resting shape: x of every node, y, and the length of a link along x. */
  restX: number[];
  restY: number[];
  link: number;
  /** Where each node is now, in the canvas. */
  x: number[];
  y: number[];
  /** Offsets from rest, and their speeds. */
  dy: number[];
  vy: number[];
  /** Scratch: how sharply the strand is bent at each node. */
  bend: number[];
  /** The node whose x is known, how far it has slid along, and how fast. */
  pivot: number;
  slide: number;
  slideV: number;
  /** The finger: whether it has hold, and where it wants the pivot, as an offset from rest. */
  held: boolean;
  toX: number;
  toY: number;
  /** Smoothed page speed and what of it the wire has already felt. */
  page: number;
  felt: number;
  owed: number;
  awake: boolean;
};

/** The recording's strand at rest, x on a 402-point screen against y. The ends carry the curve on out of sight. */
const SHAPE: [number, number][] = [
  [-68, 288],
  [-34, 299],
  [4, 305.4],
  [25, 307.8],
  [50, 309.8],
  [75, 310.6],
  [100, 310.6],
  [140, 309.4],
  [190, 306],
  [235, 301.7],
  [285, 295.8],
  [335, 287.8],
  [380, 278.9],
  [402, 273.8],
  [452, 260],
];
/** The y the shape is measured from, which is the canvas's middle. */
export const SHAPE_MID = 296;

/** Smooth curve through SHAPE (Catmull-Rom), so the slope has no corners for a barb to jump at. */
function shapeAt(x: number) {
  'worklet';
  const last = SHAPE.length - 1;
  let i = 0;
  while (i < last - 1 && x > SHAPE[i + 1][0]) i++;
  const [x1, y1] = SHAPE[i];
  const [x2, y2] = SHAPE[i + 1];
  const slope = (k: number) => {
    const a = SHAPE[Math.max(0, k - 1)];
    const b = SHAPE[Math.min(last, k + 1)];
    return (b[1] - a[1]) / (b[0] - a[0]);
  };
  const w = x2 - x1;
  const t = (x - x1) / w;
  const t2 = t * t;
  const t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * y1 + (t3 - 2 * t2 + t) * w * slope(i) + (3 * t2 - 2 * t3) * y2 + (t3 - t2) * w * slope(i + 1);
}

/** A strand at rest across a screen `width` wide, its middle at `mid`. Wider screens stretch the shape. */
export function makeStrand(width: number, mid: number): Strand {
  'worklet';
  const span = width + PAST_LEFT + PAST_RIGHT;
  const link = span / (NODES - 1);
  const k = 402 / width;
  const restX = Array.from({ length: NODES }, (_, i) => i * link - PAST_LEFT);
  const restY = restX.map((x) => {
    const at = x < 0 ? x : x > width ? 402 + (x - width) : x * k;
    return shapeAt(at) - SHAPE_MID + mid;
  });
  return {
    restX,
    restY,
    link,
    x: [...restX],
    y: [...restY],
    dy: restX.map(() => 0),
    vy: restX.map(() => 0),
    bend: restX.map(() => 0),
    pivot: 0,
    slide: 0,
    slideV: 0,
    held: false,
    toX: 0,
    toY: 0,
    page: 0,
    felt: 0,
    owed: 0,
    awake: false,
  };
}

/** Length along x of one link: what is left of its true length once it slopes by `drop`. */
function reach(link: number, restDrop: number, drop: number) {
  'worklet';
  const full = link * link + restDrop * restDrop;
  return Math.sqrt(Math.max(full - drop * drop, link * link * 0.09));
}

/** Works out where every node is from the pivot outwards. */
function place(s: Strand) {
  'worklet';
  const { x, y, restX, restY, dy, link, pivot } = s;
  for (let i = 0; i < x.length; i++) y[i] = restY[i] + dy[i];
  x[pivot] = restX[pivot] + s.slide;
  for (let i = pivot + 1; i < x.length; i++) x[i] = x[i - 1] + reach(link, restY[i] - restY[i - 1], y[i] - y[i - 1]);
  for (let i = pivot - 1; i >= 0; i--) x[i] = x[i + 1] - reach(link, restY[i + 1] - restY[i], y[i + 1] - y[i]);
}

/**
 * The spot on the strand that rests `at` points along the screen. Past the
 * simulated ends it runs straight on, for when the wire is pulled sideways far
 * enough to bring them into view.
 */
export function spot(s: Strand, at: number): [number, number] {
  'worklet';
  const { x, y, restX, restY, link } = s;
  const last = x.length - 1;
  const f = (at - restX[0]) / link;
  if (f <= 0) return [x[0] + f * link, y[0] + f * (restY[1] - restY[0])];
  if (f >= last) return [x[last] + (f - last) * link, y[last] + (f - last) * (restY[last] - restY[last - 1])];
  const i = Math.floor(f);
  const t = f - i;
  return [x[i] + (x[i + 1] - x[i]) * t, y[i] + (y[i + 1] - y[i]) * t];
}

/** How far the finger may take the wire: all the way at first, then less and less. */
function soften(x: number, y: number, room: number) {
  'worklet';
  const d = Math.sqrt(x * x + y * y);
  if (d <= LOOSE) return 1;
  const more = REACH * Math.min(1, room / ROOM);
  return (LOOSE + more * (1 - Math.exp((LOOSE - d) / more))) / d;
}

/** The node nearest a point and how far away the strand is there. */
export function nearest(s: Strand, px: number, py: number) {
  'worklet';
  let node = 1;
  let best = Infinity;
  // The last node at each end is nailed down.
  for (let i = 1; i < s.x.length - 1; i++) {
    const d = (s.x[i] - px) ** 2 + (s.y[i] - py) ** 2;
    if (d < best) {
      best = d;
      node = i;
    }
  }
  return { node, distance: Math.sqrt(best) };
}

/** Takes hold of a node. The strand doesn't move: only which node its x is measured from changes. */
export function grab(s: Strand, node: number) {
  'worklet';
  s.slide = s.x[node] - s.restX[node];
  s.pivot = node;
  s.held = true;
  s.awake = true;
}

export function pull(s: Strand, px: number, py: number) {
  'worklet';
  const x = px - s.restX[s.pivot];
  const y = py - s.restY[s.pivot];
  const k = soften(x, y, Math.min(s.pivot, s.x.length - 1 - s.pivot) * s.link);
  s.toX = x * k;
  s.toY = y * k;
}

/** Tells the strand how fast the page under it is moving, in points a second. */
export function shake(s: Strand, speed: number, dt: number) {
  'worklet';
  s.page += (speed - s.page) * (1 - Math.exp(-dt / PAGE_LAG));
  const now = PAGE_MAX * Math.tanh(s.page / PAGE_MAX);
  const change = SHOVE * (now - s.felt);
  if (Math.abs(change) < 0.02 && Math.abs(now) < 0.5) return;
  s.felt = now;
  for (let i = 1; i < s.vy.length - 1; i++) s.vy[i] -= change;
  s.awake = true;
}

/** A knock at one spot, as from a hammer: `speed` where it lands, fading over `spread` points to either side. */
export function knock(s: Strand, at: number, speed: number, spread: number) {
  'worklet';
  for (let i = 1; i < s.vy.length - 1; i++) {
    const d = (s.x[i] - at) / spread;
    s.vy[i] += speed * Math.exp(-d * d);
  }
  s.awake = true;
}

/** Moves the strand on by `dt` seconds. Returns whether anything is still moving. */
export function advance(s: Strand, dt: number) {
  'worklet';
  const { dy, vy, bend, link, pivot } = s;
  const last = dy.length - 1;
  const wave = (SPEED * SPEED) / (link * link);
  const stiff = STIFF / (link * link);
  const curl = (BEND * BEND) / link ** 4;
  const air = s.held ? AIR_HELD : AIR;
  const grip = 1 - Math.exp(-STEP / GRIP);
  s.owed = Math.min(s.owed + dt, 0.05);
  while (s.owed >= STEP) {
    s.owed -= STEP;
    // Speeds first, from the bends as they were; `before` keeps the neighbour's old speed.
    let before = 0;
    for (let i = 1; i < last; i++) bend[i] = dy[i + 1] - 2 * dy[i] + dy[i - 1];
    for (let i = 1; i < last; i++) {
      const v = vy[i];
      vy[i] =
        v +
        STEP *
          (wave * bend[i] -
            curl * (bend[i + 1] - 2 * bend[i] + bend[i - 1]) +
            stiff * (vy[i + 1] - 2 * v + before) -
            HOME * dy[i] -
            air * v);
      before = v;
    }
    for (let i = 1; i < last; i++) dy[i] += STEP * vy[i];
    if (s.held) {
      const mx = (s.toX - s.slide) * grip;
      s.slide += mx;
      s.slideV = mx / STEP;
      const from = dy[pivot] - STEP * vy[pivot];
      const to = from + (s.toY - from) * grip;
      vy[pivot] = (to - from) / STEP;
      dy[pivot] = to;
    } else {
      s.slideV += STEP * (-SLIDE * SLIDE * s.slide - 2 * SLIDE * s.slideV);
      s.slide += STEP * s.slideV;
    }
  }

  let moving = s.held || Math.abs(s.slide) > STILL_OFFSET || Math.abs(s.slideV) > STILL_SPEED || Math.abs(s.page) > 0.5;
  for (let i = 1; i < last && !moving; i++) moving = Math.abs(dy[i]) > STILL_OFFSET || Math.abs(vy[i]) > STILL_SPEED;
  if (!moving) {
    for (let i = 0; i <= last; i++) {
      dy[i] = 0;
      vy[i] = 0;
    }
    s.slide = 0;
    s.slideV = 0;
    s.page = 0;
    s.felt = 0;
    s.owed = 0;
    s.awake = false;
  }
  place(s);
  return moving;
}
