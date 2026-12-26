import {
  ARROW,
  BIG_PIP,
  BIRD,
  BOX,
  CLOUD,
  FACES,
  FONT,
  HEART,
  HEART_EMPTY,
  HEART_FULL,
  KITCHEN,
  KITCHEN_TOP,
  NOTE,
  PIP,
  POINTER,
  STEAM,
  TICK_MARK,
  WEIGHT,
  type Face,
} from './sprites';
import { COLS, ROWS, TICK } from './theme';

/**
 * The LCD as the original has it: a grid of 100 by 156 pixels redrawn thirty
 * times a second, where a pixel takes a few of those to darken and several to
 * clear. Nothing in here fades or trails on purpose; the ghosts behind Pip,
 * the smear of the wipe and the soft hand-over of the highlight are all just
 * pixels being slow.
 *
 * All of it runs on the UI thread. React only says which row is chosen and
 * what is ticked.
 */

export const TASKS = ['EAT BREAKFAST', 'COOK AT HOME', 'NO SUGAR', '5 VEGGIES', 'DRINK WATER'];
export const TRAVEL = TASKS.length;
export const SOUND = TASKS.length + 1;
export const ITEMS = TASKS.length + 2;
/** How many rows of the list fit. */
export const VISIBLE = 5;

export type Panel = {
  selected: number;
  /** The first row in view. */
  top: number;
  done: boolean[];
  sound: boolean;
};

export type Banner = '' | 'KITCHEN' | 'LEVEL 2!';

/** What is playing, as the moments it started. Far in the past means over. */
export type Cues = {
  hop: number;
  wipe: number;
  banner: number;
  label: Banner;
  /** When Pip finishes celebrating the fifth task and turns up bigger. */
  grown: number;
};

export type Lcd = {
  /** What every pixel should be, and how dark it has got (0 to 255). */
  want: Uint8Array;
  shown: Uint8Array;
};

export const NEVER = -1000;

const SCENE_TOP = 12;
const SCENE_END = 72;
const FLOOR = 64;
const ROW_TOP = 86;
const ROW_STEP = 14;

const POSE = 2 * TICK;
/** How high Pip is, pose by pose: up, down, a squash on landing, a breath. */
const HOP = [2, 5, 7, 8, 7, 5, 2, 0, -1, 0, 0];
/** Two hops and the start of a third that never comes. */
const HOP_POSES = 23;
export const HOP_TIME = HOP_POSES * POSE;
/** One bounce with its landing, and how often the grown Pip feels like it. */
const BOUNCE = 9 * POSE;
const REST = 5.6;
/** The row each thrown heart is on, tick by tick. They ride the hops and drift upwards. */
const LEFT_HEART = [
  41, 41, 37, 37, 34, 33, 31, 31, 32, 32, 35, 35, 38, 39, 41, 41, 41, 40, 40, 40, 39, 39, 36, 35, 31, 31, 28, 27, 25, 25, 27, 27, 29, 29, 33,
  33, 35, 35,
];
const RIGHT_FROM = 12;
const RIGHT_HEART = [
  41, 42, 44, 44, 43, 43, 43, 43, 42, 42, 39, 38, 34, 34, 31, 30, 28, 28, 30, 30, 32, 32, 36, 36, 38, 38, 37, 37, 37, 37, 36, 36, 33, 33,
];

const WIPE_HALF = 0.3;
export const WIPE_TIME = WIPE_HALF * 2;
export const BANNER_TIME = 1.58;

const SWING = [2, 1, 0, -1, -2, -1, 0, 1];

export function makeLcd(): Lcd {
  'worklet';
  return { want: new Uint8Array(COLS * ROWS), shown: new Uint8Array(COLS * ROWS) };
}

function put(p: Uint8Array, x: number, y: number, on: number) {
  'worklet';
  if (x >= 0 && x < COLS && y >= 0 && y < ROWS) p[y * COLS + x] = on;
}

function box(p: Uint8Array, x: number, y: number, w: number, h: number, on: number) {
  'worklet';
  for (let r = y; r < y + h; r++) for (let c = x; c < x + w; c++) put(p, c, r, on);
}

/** Draws a picture's dark pixels, if asked only inside columns `from` to `to` and above row `end`. */
function stamp(p: Uint8Array, rows: string[], x: number, y: number, on = 1, from = 0, to = 1000, end = 1000) {
  'worklet';
  for (let r = 0; r < rows.length; r++) {
    const row = rows[r];
    for (let c = 0; c < row.length; c++) {
      if (row[c] === '#' && x + c >= from && x + c < to && y + r < end) put(p, x + c, y + r, on);
    }
  }
}

function widthOf(text: string) {
  'worklet';
  let w = 0;
  for (let i = 0; i < text.length; i++) w += FONT[text[i]][0].length + (text[i] === ' ' ? 0 : 1);
  return w - 1;
}

function write(p: Uint8Array, text: string, x: number, y: number, on = 1) {
  'worklet';
  let at = x;
  for (let i = 0; i < text.length; i++) {
    const glyph = FONT[text[i]];
    stamp(p, glyph, at, y, on);
    at += glyph[0].length + (text[i] === ' ' ? 0 : 1);
  }
}

/** Pip hides what is behind, so each row is cleared between its first and last pixel. */
function drawPip(p: Uint8Array, body: string[], face: Face, x: number, feet: number, squat: boolean, blink: boolean, cheeks: boolean) {
  'worklet';
  const skip = squat ? body.length >> 1 : -1;
  const rows = squat ? body.length - 1 : body.length;
  const y = feet - rows;
  for (let r = 0; r < rows; r++) {
    const row = body[skip >= 0 && r >= skip ? r + 1 : r];
    if (r > 0) box(p, x + row.indexOf('#'), y + r, row.lastIndexOf('#') - row.indexOf('#') + 1, 1, 0);
    stamp(p, [row], x, y + r);
  }
  const eyes = face.rows.length > 4 ? 3 : 2;
  for (let r = 0; r < face.rows.length; r++) {
    if (blink && r < eyes - 1) continue;
    stamp(p, [face.rows[r]], x, y + face.top + r);
  }
  if (cheeks) {
    put(p, x + 2, y + 7, 1);
    put(p, x + 17, y + 7, 1);
  }
}

function count(done: boolean[]) {
  'worklet';
  let n = 0;
  for (let i = 0; i < done.length; i++) if (done[i]) n++;
  return n;
}

function drawPanel(p: Uint8Array, panel: Panel) {
  'worklet';
  const n = count(panel.done);

  write(p, 'PIP', 2, 2);
  write(p, 'LV', 24, 2);
  write(p, n === TASKS.length ? '2' : '1', 38, 2);
  for (let i = 0; i < TASKS.length; i++) stamp(p, i < n ? HEART_FULL : HEART_EMPTY, 55 + i * 9, 2);
  for (let x = 0; x < COLS; x += 2) put(p, x, 11, 1);

  write(p, 'TODAY', 2, 76);
  box(p, 36, 77, 46, 5, 1);
  box(p, 37, 78, 44, 3, 0);
  box(p, 38, 79, Math.floor((42 * n) / TASKS.length), 1, 1);
  const tally = `${n}/${TASKS.length}`;
  write(p, tally, 98 - widthOf(tally), 76);

  for (let i = 0; i < VISIBLE; i++) {
    const item = panel.top + i;
    const y = ROW_TOP + i * ROW_STEP;
    const chosen = item === panel.selected;
    const ink = chosen ? 0 : 1;
    if (chosen) {
      box(p, 0, y, COLS, 13, 1);
      stamp(p, POINTER, 93, y + 4, 0);
    }
    if (item < TASKS.length) {
      stamp(p, BOX, 2, y + 2, ink);
      if (panel.done[item]) stamp(p, TICK_MARK, 4, y + 4, ink);
      write(p, TASKS[item], 15, y + 3, ink);
    } else if (item === TRAVEL) {
      stamp(p, ARROW, 2, y + 3, ink);
      write(p, 'GO TO MEADOW', 15, y + 3, ink);
    } else {
      stamp(p, NOTE, 2, y + 3, ink);
      write(p, panel.sound ? 'SOUND ON' : 'SOUND OFF', 15, y + 3, ink);
    }
  }
}

function mod(a: number, b: number) {
  'worklet';
  return ((a % b) + b) % b;
}

/** Which of two halves of a cycle we are in. */
function beat(time: number, start: number, half: number) {
  'worklet';
  return mod(Math.floor((time - start) / half), 2) === 0;
}

function drawKitchen(p: Uint8Array, time: number, panel: Panel, cues: Cues) {
  'worklet';
  stamp(p, KITCHEN, 0, KITCHEN_TOP);
  // Skirting, two rows of checked tiles, and the edge of the step.
  box(p, 0, FLOOR, COLS, 1, 1);
  for (let y = 66; y < 72; y++) {
    for (let x = 0; x < COLS; x++) {
      if ((x + y) % 2 === 0 && (Math.floor(x / 7) + (y < 69 ? 0 : 1)) % 2 === 0) put(p, x, y, 1);
    }
  }
  for (let x = 0; x < COLS; x += 2) put(p, x, SCENE_END, 1);

  // Outside: a cloud moving a pixel every three seconds, and a bird crossing in front of it.
  stamp(p, CLOUD, mod(7 + Math.floor((time - 2) / 3) + 9, 43) - 9, 32, 1, 5, 34);
  const birdX = Math.round(14.2 + 6 * Math.cos((2 * Math.PI * (time - 0.02)) / 2.7));
  const birdY = Math.round(37.2 - 3.5 * Math.cos((2 * Math.PI * (time - 0.42)) / 1.98));
  stamp(p, BIRD, birdX - 1, birdY, 1, 5, 34, 39);

  // The clock's pendulum: a rod that bends a pixel at a time.
  const swing = SWING[mod(Math.floor(time / 0.25), SWING.length)];
  for (let r = 0; r < 6; r++) put(p, 50 + Math.round((swing * r) / 5), 28 + r, 1);
  stamp(p, WEIGHT, 49 + swing, 34);

  // Steam, a puff every three rows.
  const climbed = Math.floor((time + 0.08) / 0.15);
  for (let i = 0; i < STEAM.length; i++) {
    const at = mod(climbed - i * 3, 12);
    if (at < 10) put(p, STEAM[i][at], 37 - at, 1);
  }

  const n = count(panel.done);
  const big = n === TASKS.length && time >= cues.grown;
  const blink = mod(time - 3.27, 3.73) < 0.17;
  let since = time - cues.hop;
  let hopping = since >= 0 && since < HOP_TIME;
  if (big) {
    // Grown up and pleased with itself: two bounces every few seconds.
    since = mod(time - cues.grown, REST);
    hopping = since < HOP.length * POSE * 2;
    since %= HOP.length * POSE;
    hopping = hopping && since < BOUNCE;
  }

  let up = 0;
  let squat = !beat(time, 0.19, 0.8);
  if (hopping) {
    up = HOP[Math.floor(since / POSE + 1e-6) % HOP.length];
    squat = up < 0;
    up = Math.max(0, up);
  }

  if (big) {
    drawPip(p, BIG_PIP, hopping ? FACES.bigJoy : FACES.bigSmile, 32, FLOOR - up, squat, blink && !hopping, false);
  } else {
    const face = hopping ? FACES.joy : n < 2 ? FACES.sad : n < 4 ? FACES.plain : FACES.smile;
    drawPip(p, PIP, face, 39, FLOOR - up, squat, blink && !hopping, n > 2);
    // One tear, on the way down and gone again.
    if (n < 2 && !hopping && beat(time, 0.2, 0.6)) put(p, 44, FLOOR - (squat ? 12 : 13) + 7, 1);
    if (hopping) {
      const tick = Math.floor(since / TICK + 1e-6);
      if (tick < LEFT_HEART.length) stamp(p, HEART, 38, LEFT_HEART[tick]);
      if (tick >= RIGHT_FROM && tick < RIGHT_FROM + RIGHT_HEART.length) stamp(p, HEART, 54, RIGHT_HEART[tick - RIGHT_FROM]);
    }
  }
}

/** Paints the whole LCD as it should be at `time`. */
export function compose(p: Uint8Array, time: number, panel: Panel, cues: Cues) {
  'worklet';
  p.fill(0);
  drawKitchen(p, time, panel, cues);
  drawPanel(p, panel);

  const bannerFor = time - cues.banner;
  if (cues.label !== '' && bannerFor >= 0 && bannerFor < BANNER_TIME) {
    const w = widthOf(cues.label) + 8;
    const x = Math.floor((COLS - w) / 2);
    box(p, x, 14, w, 11, 1);
    write(p, cues.label, x + 4, 16, 0);
  }

  // The wipe: columns go dark from the left until they all are, then clear the same way.
  const wiped = (time - cues.wipe) / WIPE_HALF;
  if (wiped >= 0 && wiped < 2) {
    const edge = Math.min(COLS, Math.round((wiped % 1) * COLS + 8));
    const from = wiped < 1 ? 0 : edge;
    const to = wiped < 1 ? edge : COLS;
    box(p, from, SCENE_TOP, to - from, SCENE_END - SCENE_TOP, 1);
  }
}

/** One tick of the glass: every pixel moves a step towards what it should be. */
export function settle(lcd: Lcd) {
  'worklet';
  const { want, shown } = lcd;
  let moved = false;
  for (let i = 0; i < want.length; i++) {
    const v = shown[i];
    if (want[i] === 1) {
      if (v === 255) continue;
      shown[i] = v < 100 ? 143 : 255;
    } else {
      if (v === 0) continue;
      shown[i] = v > 158 ? 158 : v > 82 ? 82 : v > 28 ? 28 : v > 18 ? 18 : 0;
    }
    moved = true;
  }
  return moved;
}
