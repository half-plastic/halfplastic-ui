import {
  BlurStyle,
  ClipOp,
  Skia,
  TileMode,
  type SkCanvas,
  type SkImage,
  type SkParagraph,
  type SkPath,
  type SkRuntimeEffect,
} from '@shopify/react-native-skia';

import { GLYPHS, type GlyphName } from './glyphs.generated';
import { tint, type Tint } from './theme';

/** Everything the scenes draw with, made once on the JS side. */
export type Kit = {
  glyphs: Record<GlyphName, SkPath>;
  /** A 100-unit square with iOS's continuous corners. */
  squircle: SkPath;
  card: SkPath;
  tail: SkPath;
  apps: SkImage;
  matcha: SkImage;
  wave: SkImage;
  glow: SkRuntimeEffect;
  pills: { paragraph: SkParagraph; width: number; height: number }[];
  notes: { paragraph: SkParagraph; width: number; height: number }[];
};

/** Colours as plain numbers, so that worklets can fade and mix them. */
const rgb = (hex: string): [number, number, number] => [
  parseInt(hex.slice(1, 3), 16) / 255,
  parseInt(hex.slice(3, 5), 16) / 255,
  parseInt(hex.slice(5, 7), 16) / 255,
];
export const TINTS = Object.fromEntries(Object.entries(tint).map(([k, v]) => [k, rgb(v)])) as Record<Tint, [number, number, number]>;
export const WHITE: [number, number, number] = [1, 1, 1];

/** The outline iOS gives a rounded rectangle: the curve starts well before the corner. */
export function continuousRect(w: number, h: number, r: number) {
  const m = Math.min(r, Math.min(w, h) / 2 / 1.528665);
  const p = (x: number, y: number) => `${x.toFixed(3)} ${y.toFixed(3)}`;
  // One corner as offsets from it: along the edge it leaves, then along the one it joins.
  const corner = (f: (a: number, b: number) => string) =>
    `L${f(1.528665 * m, 0)}C${f(1.08849296 * m, 0)} ${f(0.86840694 * m, 0)} ${f(0.63149379 * m, 0.07491139 * m)}` +
    `C${f(0.37282383 * m, 0.16905956 * m)} ${f(0.16905956 * m, 0.37282383 * m)} ${f(0.07491139 * m, 0.63149379 * m)}` +
    `C${f(0, 0.86840694 * m)} ${f(0, 1.08849296 * m)} ${f(0, 1.528665 * m)}`;
  return (
    `M${p(w / 2, 0)}` +
    corner((a, b) => p(w - a, b)) +
    corner((a, b) => p(w - b, h - a)) +
    corner((a, b) => p(a, h - b)) +
    corner((a, b) => p(b, a)) +
    'Z'
  );
}

export function makePath(d: string) {
  const path = Skia.Path.MakeFromSVGString(d);
  if (!path) throw new Error('Bad path');
  return path;
}

export function makeGlyphs() {
  return Object.fromEntries(Object.entries(GLYPHS).map(([k, d]) => [k, makePath(d)])) as Record<GlyphName, SkPath>;
}

export function solid(c: [number, number, number], alpha = 1) {
  'worklet';
  const paint = Skia.Paint();
  paint.setAntiAlias(true);
  paint.setColor(Float32Array.of(c[0], c[1], c[2], alpha));
  return paint;
}

/** A soft drop shadow. A mask blur on a plain shape is close to free, unlike blurring a layer. */
export function shade(alpha: number, sigma: number) {
  'worklet';
  const paint = solid([0.08, 0.06, 0.16], alpha);
  paint.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, sigma, true));
  return paint;
}

/**
 * Draws something out of focus and see-through. The layer is only as big as
 * the thing itself, and there is no layer at all once it is sharp and solid,
 * so the cost is a handful of small blurs at any moment.
 */
export function soft(canvas: SkCanvas, x: number, y: number, w: number, h: number, sigma: number, alpha: number, draw: () => void) {
  'worklet';
  if (alpha <= 0.004) return;
  if (sigma < 0.25 && alpha > 0.996) {
    draw();
    return;
  }
  const paint = Skia.Paint();
  paint.setAlphaf(alpha);
  if (sigma >= 0.25) paint.setImageFilter(Skia.ImageFilter.MakeBlur(sigma, sigma, TileMode.Decal, null));
  const pad = 14;
  canvas.saveLayer(paint, Skia.XYWHRect(x - pad, y - pad, w + pad * 2, h + pad * 2));
  draw();
  canvas.restore();
}

export function glyph(canvas: SkCanvas, path: SkPath, x: number, y: number, size: number) {
  'worklet';
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(size / 24, size / 24);
  canvas.drawPath(path, solid(WHITE));
  canvas.restore();
}

export type TileLook = {
  x: number;
  y: number;
  size: number;
  /** Degrees. */
  rotate?: number;
  color: Tint;
  icon: GlyphName;
  alpha?: number;
  /** Blur, in points. */
  blur?: number;
  /** The white rim, as a fraction of the size; 0 for none. */
  rim?: number;
};

/** A category's tile: a coloured squircle with a white rim and a white icon. */
export function tile(canvas: SkCanvas, kit: Kit, look: TileLook) {
  'worklet';
  const { x, y, size, color, icon } = look;
  const rim = look.rim ?? 0.04;
  if (size < 1) return;
  canvas.save();
  canvas.translate(x, y);
  if (look.rotate) canvas.rotate(look.rotate, 0, 0);
  const s = size / 100;
  const half = size / 2;
  soft(canvas, -half, -half, size, size, look.blur ?? 0, look.alpha ?? 1, () => {
    'worklet';
    canvas.save();
    canvas.scale(s, s);
    canvas.translate(-50, -50);
    if (rim > 0) {
      canvas.save();
      canvas.translate(50, 50);
      canvas.scale(1 + rim * 2, 1 + rim * 2);
      canvas.translate(-50, -46.5);
      canvas.drawPath(kit.squircle, shade(0.16, 4.5));
      canvas.translate(0, -3.5);
      canvas.drawPath(kit.squircle, solid(WHITE));
      canvas.restore();
    }
    canvas.drawPath(kit.squircle, solid(TINTS[color]));
    canvas.restore();
    glyph(canvas, kit.glyphs[icon], 0, 0, size * 0.6);
  });
  canvas.restore();
}

/** A photo, filled into a continuous-cornered square. */
export function photo(canvas: SkCanvas, kit: Kit, image: SkImage, x: number, y: number, size: number) {
  'worklet';
  canvas.save();
  canvas.translate(x, y);
  canvas.scale(size / 100, size / 100);
  canvas.clipPath(kit.squircle, ClipOp.Intersect, true);
  canvas.drawImageRect(image, Skia.XYWHRect(0, 0, image.width(), image.height()), Skia.XYWHRect(0, 0, 100, 100), solid(WHITE));
  canvas.restore();
}
