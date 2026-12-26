import type { SkCanvas } from '@shopify/react-native-skia';
import { Skia } from '@shopify/react-native-skia';

import { shade, soft, solid, tile, WHITE, type Kit } from './draw';
import type { GlyphName } from './glyphs.generated';
import { clamp01, fade, mix, spring, type Tint } from './theme';

/** What each app's places turn into, in the order the apps are taken (and sit in the sprite sheet). */
const CATCH: [Tint, GlyphName][] = [
  ['crimson', 'tent'],
  ['orange', 'gift'],
  ['amber', 'pizza'],
  ['plum', 'shirt'],
  ['sky', 'ferris'],
  ['green', 'cart'],
  ['teal', 'stadium'],
  ['royal', 'car'],
  ['slate', 'lotus'],
];
const N = CATCH.length;

const CX = 196.5;
const CY = 331;
export const CARD = 176;
const RING = 156;
const ICON = 48;
const TILE = 35;
const PITCH = 43.4;

/** Degrees a second. */
const SPEED = 30;
const FIRST = 2.1;
const EVERY = 1.15;
const HOLD = 3;
const LAP = FIRST + EVERY * (N - 1) + HOLD;

/**
 * The halo: each channel is one sine round the circle (measured off the
 * recording), which keeps the hues soft and the ring seamless, and it dies away smoothly with the
 * distance from the card's edge. A little noise keeps the tail from banding.
 */
export const GLOW = `
uniform float2 centre;
uniform float reach;
uniform float turn;
uniform float strength;

half4 main(float2 p) {
  float2 d = p - centre;
  float r = length(d);
  float a = atan(d.y, d.x) + turn;
  float3 colour = float3(0.69, 0.67, 0.73) + float3(0.29, 0.27, 0.27) * cos(a - float3(4.712, 0.524, 2.443));
  float edge = max(0.0, r - 74.0) / reach;
  float alpha = strength * exp(-edge * edge * 2.1) * (1.0 - smoothstep(1.2, 2.0, edge));
  float noise = fract(sin(dot(p, float2(12.9898, 78.233))) * 43758.5453) - 0.5;
  alpha = clamp(alpha + noise * 0.012 * step(0.01, alpha), 0.0, 1.0);
  return half4(half3(colour) * half(alpha), half(alpha));
}`;

/** "Save From Anywhere": apps circle a card, and one after another drop into it as a category. */
export function drawOrbit(canvas: SkCanvas, kit: Kit, clock: number, height: number, width: number) {
  'worklet';
  if (clock <= 0) return;
  const lap = Math.floor(clock / LAP);
  const t = clock - lap * LAP;
  const begun = lap > 0 ? 1 : fade(clock, 0.12, 0.8);
  const front = 24 + SPEED * (t - FIRST);

  // The halo breathes in and out about every six seconds, and turns with the ring.
  const breath = 0.5 + 0.5 * Math.cos(((clock - 2.1) * 2 * Math.PI) / 5.8);
  const glow = Skia.Paint();
  glow.setShader(
    kit.glow.makeShader([CX, CY, mix(56, 104, breath) * mix(0.6, 1, begun), (-clock * SPEED * Math.PI) / 180, begun * mix(0.5, 0.74, breath)]),
  );
  canvas.drawRect(Skia.XYWHRect(-40, 0, width + 80, height), glow);

  const ring = mix(236, RING, spring(t, 0.95));
  const shown = fade(t, 0, 0.5);
  for (let k = N - 1; k >= 0; k--) {
    // Each time one leaves, the rest close up behind it to stay evenly spaced.
    let gap = (k * 360) / N;
    for (let j = 0; j < k; j++) {
      const now = ((k - j) * 360) / (N - j);
      const next = ((k - j - 1) * 360) / (N - j - 1);
      gap += (next - now) * spring(t - (FIRST + EVERY * j), 0.46, 0.08);
    }
    const taken = clamp01((t - (FIRST + EVERY * k)) / 0.15);
    if (taken >= 1) continue;
    const angle = ((front - gap) * Math.PI) / 180;
    const r = ring * (1 - Math.pow(taken, 1.4));
    const x = CX + Math.sin(angle) * r;
    const y = CY - Math.cos(angle) * r;
    soft(canvas, x - ICON / 2, y - ICON / 2, ICON, ICON, 0, shown, () => {
      'worklet';
      canvas.drawCircle(x, y + 3, ICON / 2, shade(0.2, 4));
      canvas.drawCircle(x, y, ICON / 2, solid(WHITE));
      const h = kit.apps.height();
      canvas.drawImageRect(kit.apps, Skia.XYWHRect(k * h, 0, h, h), Skia.XYWHRect(x - ICON / 2, y - ICON / 2, ICON, ICON), solid(WHITE));
    });
  }

  // The card is drawn over the ring, so a caught app slips in behind it.
  canvas.save();
  canvas.translate(CX - CARD / 2, CY - CARD / 2);
  const cardIn = lap > 0 ? 1 : fade(clock, 0.35, 0.75);
  canvas.drawPath(kit.card, solid(WHITE, cardIn));
  canvas.restore();

  const clear = 1 - clamp01((t - (LAP - 0.45)) / 0.35);
  for (let k = 0; k < N; k++) {
    const at = t - (FIRST + EVERY * k) - 0.05;
    if (at <= 0) break;
    const pop = spring(at, 0.4, 0.15);
    const [color, icon] = CATCH[k];
    tile(canvas, kit, {
      x: CX + ((k % 3) - 1) * PITCH,
      y: CY + (Math.floor(k / 3) - 1) * PITCH,
      size: TILE * mix(0.86, 1, pop),
      color,
      icon,
      alpha: fade(at, 0, 0.28) * clear,
      blur: 6 * (1 - fade(at, 0.03, 0.3)) + 5 * (1 - clear),
      rim: 0,
    });
  }
}
