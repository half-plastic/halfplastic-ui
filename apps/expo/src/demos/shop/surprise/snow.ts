import { FilterMode, MipmapMode, Skia, TileMode, type SkCanvas, type SkImage, type SkRect, type SkRSXform } from '@shopify/react-native-skia';

/** Sprites on one strip, each in a square of this many pixels: a hard speck, a soft one, and one far out of focus. */
const CELL = 32;
const SPECK = 0;
const SOFT = 1;
const BLUR = 2;

const FALLING = 260;
const FAR = 16;
const FLUNG = 430;
export const FLAKES = FALLING + FAR + FLUNG;

export type Flake = {
  sprite: number;
  /** Diameter in points. */
  size: number;
  /** For falling ones a place on the screen, from 0 to 1. For flung ones an angle from straight up, and how far they get. */
  a: number;
  b: number;
  speed: number;
  sway: number;
  spin: number;
};

export type Snow = { sprites: SkImage; flakes: Flake[]; rects: SkRect[]; forms: SkRSXform[] };

function drawSprites() {
  const surface = Skia.Surface.Make(CELL * 3, CELL);
  if (!surface) return null;
  const canvas = surface.getCanvas();
  const dot = (cell: number, radius: number, stops: number[], alphas: number[], flat = 1) => {
    const paint = Skia.Paint();
    const x = cell * CELL + CELL / 2;
    paint.setShader(
      Skia.Shader.MakeRadialGradient(
        { x, y: CELL / 2 },
        radius,
        alphas.map((a) => Float32Array.of(1, 0.97, 1, a)),
        stops,
        TileMode.Clamp,
      ),
    );
    // A speck is longer than it is wide, so that its turning shows.
    canvas.save();
    canvas.translate(0, (CELL / 2) * (1 - flat));
    canvas.scale(1, flat);
    canvas.drawRect(Skia.XYWHRect(cell * CELL, 0, CELL, CELL), paint);
    canvas.restore();
  };
  dot(SPECK, 14, [0, 0.78, 1], [1, 0.95, 0], 0.62);
  dot(SOFT, 15, [0, 0.35, 1], [0.9, 0.6, 0]);
  dot(BLUR, 15.5, [0, 0.55, 1], [0.2, 0.15, 0]);
  surface.flush();
  return surface.makeImageSnapshot().makeNonTextureImage();
}

/** All flakes with their fixed properties, and the buffers they are drawn from. */
export function makeSnow(): Snow | null {
  const sprites = drawSprites();
  if (!sprites) return null;
  const r = Math.random;
  const flakes: Flake[] = [];
  for (let i = 0; i < FALLING; i++) {
    const soft = r() < 0.4;
    flakes.push({ sprite: soft ? SOFT : SPECK, size: soft ? 3 + r() * 4 : 1.7 + r() * 2.6, a: r(), b: r(), speed: 0.018 + r() * 0.035, sway: r() * 6.3, spin: r() * 6 });
  }
  for (let i = 0; i < FAR; i++) {
    flakes.push({ sprite: BLUR, size: 20 + r() * 34, a: r(), b: r(), speed: 0.02 + r() * 0.03, sway: r() * 6.3, spin: 0 });
  }
  for (let i = 0; i < FLUNG; i++) {
    // Most of them go up, few go sideways.
    const angle = (r() + r() + r() - 1.5) * 1.25;
    const soft = r() < 0.24;
    flakes.push({ sprite: soft ? SOFT : SPECK, size: soft ? 3.4 + r() * 4.4 : 1.8 + r() * 2.7, a: angle, b: Math.pow(r(), 0.8), speed: 0.7 + r() * 0.7, sway: r() * 6.3, spin: (r() - 0.5) * 14 });
  }
  return {
    sprites,
    flakes,
    rects: flakes.map((f) => Skia.XYWHRect(f.sprite * CELL, 0, CELL, CELL)),
    forms: flakes.map(() => Skia.RSXform(0, 0, 0, 0)),
  };
}

type Weather = {
  /** Seconds. */
  time: number;
  /** Seconds since the globe was shaken; negative before. */
  since: number;
  width: number;
  height: number;
  /** Middle of the globe and the radius of its glass. */
  x: number;
  y: number;
  radius: number;
  /** How much closer than usual the camera is. */
  near: number;
  alpha: number;
};

/** Snow falling over the whole scene, and what the shake throws up. Every flake's place follows from the time alone. */
export function drawSnow(canvas: SkCanvas, snow: Snow, w: Weather) {
  'worklet';
  const { flakes, forms, rects, sprites } = snow;
  const midX = w.width / 2;
  const midY = w.height / 2;
  for (let i = 0; i < flakes.length; i++) {
    const f = flakes[i];
    let x: number;
    let y: number;
    let size = f.size;
    if (i < FALLING + FAR) {
      const fall = f.b + w.time * f.speed;
      y = ((fall % 1) * 1.06 - 0.03) * w.height * 0.9;
      x = f.a * w.width + Math.sin(w.time * 0.6 + f.sway) * 9;
      // Thins out over the snow, where white on white hardly shows.
      size *= y > w.height * 0.5 ? (i % 3 ? 0 : 0.7) : 1;
      x = midX + (x - midX) * w.near;
      y = midY + (y - midY) * w.near;
    } else if (w.since > 0) {
      const t = w.since * f.speed;
      const out = 1 - Math.exp(-3.1 * t);
      const reach = w.radius * (0.93 + (0.1 + 1.05 * f.b) * out * (1.12 - 0.42 * Math.abs(f.a)));
      x = w.x + Math.sin(f.a) * reach + Math.sin(w.since * 2 + f.sway) * 3 * out;
      y = w.y - Math.cos(f.a) * reach + w.radius * 0.09 * w.since * w.since;
      size *= Math.min(1, w.since * 9) * w.near;
    } else {
      x = -99;
      y = -99;
      size = 0;
    }
    const s = size / CELL;
    const turn = f.spin * (w.since > 0 ? w.since : 0) + f.sway;
    const cos = Math.cos(turn) * s;
    const sin = Math.sin(turn) * s;
    forms[i].set(cos, sin, x - (cos - sin) * (CELL / 2), y - (sin + cos) * (CELL / 2));
  }
  const paint = Skia.Paint();
  paint.setAlphaf(w.alpha);
  canvas.drawAtlas(sprites, rects, forms, paint, undefined, undefined, { filter: FilterMode.Linear, mipmap: MipmapMode.None });
}
