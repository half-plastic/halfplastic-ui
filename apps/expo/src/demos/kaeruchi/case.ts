import {
  BlurStyle,
  ClipOp,
  PaintStyle,
  Skia,
  StrokeCap,
  StrokeJoin,
  TileMode,
  type SkCanvas,
  type SkPaint,
  type SkPath,
  type SkRRect,
} from '@shopify/react-native-skia';

import { BUTTONS, LCD_H, LCD_W } from './theme';
import { WORDMARK } from './wordmark';

/**
 * The still parts of the case, painted once into two pictures: the shell with
 * its circuits, and the jagged frame that sits over it. The light that moves
 * across them is added by the shader in `shaders.ts`.
 *
 * Distances are the layout units of `theme.ts`.
 */

export type Frame = {
  /** The size of the case, and how round its corners are. */
  w: number;
  h: number;
  corner: number;
  /** Where the LCD starts. The logo and the frame hang off this. */
  lcdTop: number;
};

type Stop = readonly [at: number, color: string];

function fill(color: string, blur = 0) {
  const p = Skia.Paint();
  p.setAntiAlias(true);
  p.setColor(Skia.Color(color));
  if (blur > 0) p.setMaskFilter(Skia.MaskFilter.MakeBlur(BlurStyle.Normal, blur, true));
  return p;
}

function line(color: string, width: number, blur = 0) {
  const p = fill(color, blur);
  p.setStyle(PaintStyle.Stroke);
  p.setStrokeWidth(width);
  p.setStrokeCap(StrokeCap.Round);
  p.setStrokeJoin(StrokeJoin.Round);
  return p;
}

/** Runs a paint through a top-to-bottom gradient whose stops are given as heights. */
function down(paint: SkPaint, stops: readonly Stop[]) {
  const from = stops[0][0];
  const to = stops[stops.length - 1][0];
  paint.setShader(
    Skia.Shader.MakeLinearGradient(
      { x: 0, y: from },
      { x: 0, y: to },
      stops.map((s) => Skia.Color(s[1])),
      stops.map((s) => (s[0] - from) / (to - from)),
      TileMode.Clamp,
    ),
  );
  return paint;
}

function round(x: number, y: number, w: number, h: number, r: number) {
  return Skia.RRectXY(Skia.XYWHRect(x, y, w, h), Math.max(0, r), Math.max(0, r));
}

function svg(d: string) {
  const path = Skia.Path.MakeFromSVGString(d);
  if (!path) throw new Error('Bad path in the Kaeruchi case');
  return path;
}

/** Everything except `path`, for casting a shadow or a shine inwards from its edge. */
function outside(path: SkPath) {
  const b = path.getBounds();
  // Wound the other way round from the path, so the two cancel out inside it.
  return svg(`M${b.x - 60} ${b.y - 60}v${b.height + 120}h${b.width + 120}v${-(b.height + 120)}Z${path.toSVGString()}`);
}

/** The frame's crooked outline, measured from the LCD's top middle. */
const JAGS = [
  [-163, -28.5], [-76, -37.5], [-22, -23.5], [58, -36.5], [162.8, -26.8], [181, -3.6], [170, 106.3], [186, 231], [172, 276],
  [184.3, 406.7], [179.2, 475.8], [154.8, 499.9], [67.7, 489.3], [7.7, 505.1], [-80.7, 491], [-158.3, 500.6], [-181.4, 470.3], [-170, 376.7],
  [-186, 335.8], [-172.6, 225.8], [-184.4, 116.3], [-169.2, 37], [-179.3, -1.7],
] as const;

/** The side grooves, down from the LCD's top. */
const GROOVES = [19.5, 105.5, 191.5, 277.5, 363, 449];

export function paintShell(canvas: SkCanvas, { w, h, corner, lcdTop }: Frame) {
  const mid = w / 2;
  const inset = (d: number) => round(d, d, w - d * 2, h - d * 2, corner - d);

  canvas.drawRect(
    Skia.XYWHRect(0, 0, w, h),
    down(fill('#fff'), [
      [0, '#FF7EC0'],
      [40, '#FF70B8'],
      [90, '#FF67B2'],
      [150, '#FF62AC'],
      [210, '#FB54A3'],
      [280, '#F94C9E'],
      [360, '#F74598'],
      [440, '#F44193'],
      [520, '#EE3C8E'],
      [600, '#E53287'],
      [710, '#DA2D7A'],
      [h, '#D22A75'],
    ]),
  );

  for (const y of GROOVES) {
    canvas.drawRect(Skia.XYWHRect(11, lcdTop + y - 1.2, w - 22, 2.4), fill('rgba(110,0,60,0.34)', 0.9));
  }

  // The recess everything sits in.
  const panel = svg(
    `M36 ${lcdTop - 12}V${lcdTop - 13}a33 33 0 0 1 33 -33H${w - 69}a33 33 0 0 1 33 33V${h - 54}a24 24 0 0 1 -24 24H60a24 24 0 0 1 -24 -24Z`,
  );
  canvas.drawPath(
    panel,
    down(fill('#fff'), [
      [lcdTop - 46, '#BE4585'],
      [lcdTop + 300, '#AE2A70'],
      [h - 176, '#AC2165'],
      [h - 100, '#AE1F67'],
      [h - 60, '#AC1D65'],
      [h - 30, '#A81A62'],
    ]),
  );
  canvas.save();
  canvas.clipPath(panel, ClipOp.Intersect, true);
  canvas.drawPath(outside(panel), fill('rgba(90,0,50,0.5)', 1.3));
  canvas.restore();

  paintCircuits(canvas, w, h);
  paintWells(canvas, w, h);

  // A fine line where the moulding turns in.
  canvas.drawRRect(inset(19.7), line('rgba(255,235,246,0.17)', 1.5, 0.45));

  for (const side of [-1, 1]) paintScrew(canvas, mid + side * 154.8, lcdTop - 70, false);
  for (const side of [-1, 1]) paintScrew(canvas, mid + side * 160.8, h - 36, true);
  paintWordmark(canvas, mid, lcdTop - 78);
}

function paintScrew(canvas: SkCanvas, x: number, y: number, low: boolean) {
  if (low) {
    canvas.drawCircle(x, y, 11.6, fill('#D8458E', 0.6));
    canvas.drawCircle(x, y, 6, fill('#7C0C46', 0.5));
    return;
  }
  canvas.drawCircle(x, y, 13.4, fill('rgba(255,255,255,0.13)'));
  canvas.drawCircle(x, y, 13.8, line('rgba(140,10,80,0.32)', 1.6, 0.6));
  canvas.drawCircle(x, y, 6, fill('#9B3C6F', 0.35));
}

function paintWordmark(canvas: SkCanvas, x: number, y: number) {
  const path = svg(WORDMARK);
  canvas.save();
  canvas.translate(x - 84, y - 22);
  canvas.scale(1.68, 1.68);
  for (const [dy, blur, color] of [[2.4, 3, 'rgba(110,0,100,0.34)'], [0.75, 0.5, 'rgba(80,0,60,0.62)']] as const) {
    canvas.save();
    canvas.translate(0, dy);
    canvas.drawPath(path, fill(color, blur));
    canvas.restore();
  }
  canvas.drawPath(path, fill('#FFFFFF'));
  canvas.restore();
}

/** The board showing through the shell. Heights are from the bottom of the case. */
function paintCircuits(canvas: SkCanvas, w: number, h: number) {
  const mid = w / 2;
  canvas.save();
  canvas.translate(mid, h);
  const copper = 'rgba(255,165,160,0.4)';
  const pad = 'rgba(255,170,160,0.5)';

  // The middle button's disc.
  canvas.drawCircle(0.2, -78.5, 72.4, fill('rgba(200,98,158,0.42)', 0.6));
  canvas.drawCircle(0.2, -78.5, 72.4, line('rgba(80,0,60,0.35)', 1.4, 0.8));
  canvas.drawCircle(0, -78.5, 59.5, line('rgba(255,170,215,0.2)', 1.6, 0.6));

  // Behind the frame's lower edge: a chip, a row of contacts and the traces that fan out of them.
  canvas.drawRRect(round(-53, -183, 105, 25, 10), fill('rgba(240,62,142,0.33)', 0.8));
  canvas.drawCircle(-83, -173.5, 16.6, fill('#650A3E', 0.6));
  for (let i = 0; i < 9; i++) canvas.drawRRect(round(-69 + i * 16, -181.5, 9.6, 16, 1.5), fill(pad, 0.5));
  for (let i = 0; i < 4; i++) canvas.drawPath(svg(`M-68 ${-182.8 + i * 5.2}H${-41 + i * 5.2}V-157.7`), line(copper, 1.7, 0.45));
  canvas.drawRRect(round(61, -182.5, 29, 9.5, 4), fill('rgba(205,95,175,0.75)', 0.8));
  for (let i = 0; i < 4; i++) canvas.drawRRect(round(95.5 + i * 12, -166, 6.5, 11.5, 1), fill('rgba(95,0,60,0.8)', 0.6));

  const wires = line(copper, 2, 0.5);
  for (const d of [
    'M-139.9 -186V-164.5',
    'M-83 -157.5L-103 -134.5',
    'M-93.3 -143V-103',
    'M-98.3 -138V-103',
    'M-93.3 -92.5L-79.5 -78.5H-46',
    'M0 -149.5V-125',
    'M45.5 -78.5H79L98.8 -98.5V-155',
    'M76.3 -173V-143.5L49 -128.5',
    'M138.5 -186V-173.5',
    'M146.5 -186V-173.5',
    'M114.5 -161V-151.5',
    'M139.7 -166V-159.5',
  ]) {
    canvas.drawPath(svg(d), wires);
  }
  for (const [x, y] of [[-93.3, -92.5], [0, -149.5], [48.7, -128.5]]) canvas.drawCircle(x, y, 3.2, fill('rgba(250,155,150,0.72)', 0.5));

  for (const b of BUTTONS) canvas.drawCircle(b.x, -b.up - 0.6, 45.3, line('rgba(250,160,150,0.4)', 2, 0.5));
  canvas.drawRRect(round(-24, -38.5, 47.5, 19.5, 3.5), fill('rgba(240,150,140,0.34)', 0.6));
  canvas.restore();
}

/** The three round holes the buttons sit in. */
function paintWells(canvas: SkCanvas, w: number, h: number) {
  for (const b of BUTTONS) {
    const x = w / 2 + b.x;
    const y = h - b.up;
    canvas.drawCircle(x, y, 40, down(fill('#fff'), [[y - 40, '#8E1A55'], [y - 28, '#9A205E'], [y, '#A62B6A'], [y + 40, '#B83A7A']]));
    canvas.save();
    canvas.clipRRect(round(x - 40, y - 40, 80, 80, 40), ClipOp.Intersect, true);
    const hole = svg(`M${x - 40} ${y}a40 40 0 1 1 80 0a40 40 0 1 1 -80 0Z`);
    canvas.translate(0, 3);
    canvas.drawPath(outside(hole), fill('rgba(70,0,40,0.5)', 2.2));
    canvas.restore();
    // Light catching the lower lip, the crease under it, and the button's own shade.
    canvas.drawCircle(x, y, 42.2, down(line('#fff', 1.6, 0.4), [[y + 8, 'rgba(80,0,45,0)'], [y + 36, 'rgba(80,0,45,0.4)']]));
    canvas.drawCircle(x, y, 39.8, down(line('#fff', 1.1, 0.25), [[y + 6, 'rgba(255,215,240,0)'], [y + 39, 'rgba(255,215,240,0.6)']]));
    canvas.drawCircle(x, y + 2, 32.5, fill('rgba(70,0,40,0.35)', 1.6));
  }
}

export function framePath(mid: number, lcdTop: number) {
  return svg(`M${JAGS.map(([x, y]) => `${mid + x} ${lcdTop + y}`).join('L')}Z`);
}

export function paintFrame(canvas: SkCanvas, { w, lcdTop }: Frame) {
  const mid = w / 2;
  const path = framePath(mid, lcdTop);
  const left = mid - LCD_W / 2;
  const slot: SkRRect = round(left - 6, lcdTop - 6, LCD_W + 12, LCD_H + 10.5, 14.5);

  canvas.save();
  canvas.translate(0, 3.5);
  canvas.drawPath(path, fill('rgba(100,0,55,0.5)', 3.4));
  canvas.restore();

  canvas.drawPath(
    path,
    down(fill('#fff'), [
      [lcdTop - 18, '#FFCCE8'],
      [lcdTop + 15, '#FEC1E1'],
      [lcdTop + 55, '#FEBBE0'],
      [lcdTop + 135, '#FEAEDA'],
      [lcdTop + 215, '#FEA1D3'],
      [lcdTop + 335, '#FE93CB'],
      [lcdTop + 415, '#FE89C6'],
      [lcdTop + 485, '#FE81C1'],
    ]),
  );

  canvas.save();
  canvas.clipPath(path, ClipOp.Intersect, true);
  const around = outside(path);
  canvas.save();
  canvas.translate(0, -3.5);
  canvas.drawPath(around, fill('rgba(200,20,110,0.46)', 4.2));
  canvas.restore();
  canvas.save();
  canvas.translate(0, 2.4);
  canvas.drawPath(around, down(fill('#fff', 1.6), [[lcdTop - 40, 'rgba(255,255,255,1)'], [lcdTop + 60, 'rgba(255,255,255,0.4)'], [lcdTop + 200, 'rgba(255,255,255,0.1)']]));
  canvas.restore();
  canvas.drawPath(path, line('rgba(255,235,248,0.34)', 2.2, 0.35));
  canvas.restore();

  // The slot round the glass, and the lit lip under it.
  canvas.drawRRect(
    round(left - 7, lcdTop - 6, LCD_W + 14, LCD_H + 12, 15.5),
    down(fill('#fff', 0.35), [[lcdTop + 380, 'rgba(255,190,230,0)'], [lcdTop + LCD_H, 'rgba(255,190,230,0.75)']]),
  );
  canvas.drawRRect(slot, down(fill('#fff'), [[lcdTop - 6, '#9A2467'], [lcdTop + 60, '#A52D70'], [lcdTop + 200, '#C13E8A'], [lcdTop + 350, '#D84F9B'], [lcdTop + LCD_H, '#EF61AD']]));
  canvas.save();
  canvas.clipRRect(slot, ClipOp.Intersect, true);
  canvas.translate(0, 1.6);
  canvas.drawPath(outside(svg(rrectSvg(left - 6, lcdTop - 6, LCD_W + 12, LCD_H + 10.5, 14.5))), fill('rgba(70,0,45,0.55)', 1.5));
  canvas.restore();
}

function rrectSvg(x: number, y: number, w: number, h: number, r: number) {
  return `M${x + r} ${y}H${x + w - r}a${r} ${r} 0 0 1 ${r} ${r}V${y + h - r}a${r} ${r} 0 0 1 ${-r} ${r}H${x + r}a${r} ${r} 0 0 1 ${-r} ${-r}V${y + r}a${r} ${r} 0 0 1 ${r} ${-r}Z`;
}
