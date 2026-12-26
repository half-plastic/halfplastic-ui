import { Canvas, Fill, ImageShader, Shader, Skia, useImage, type SkImage } from '@shopify/react-native-skia';
import { StyleSheet } from 'react-native';
import { useDerivedValue } from 'react-native-reanimated';

import type { Book } from './book';
import type { Fit } from './fit';
import { SHEET, TEAR_COVER, TEAR_FOOT, TEAR_H } from './theme';

/**
 * The part of a sheet that has been turned over. For a point left of the fold
 * it looks up the mirror point on the other side: if the sheet reaches that
 * far, its back lies here. `tears` holds the ragged edges, so the back ends
 * where the front does.
 *
 * Two kinds of paper, as in the app: whole sheets curl (dark along the fold,
 * lighter over 160 points, a long shadow on the page below), the cover's two
 * halves fold flat, their print showing through, with a soft shadow all round.
 */
const effect = Skia.RuntimeEffect.Make(`
uniform shader tears;
uniform shader print;
uniform float2 size;
uniform float fold;
uniform float lean;
uniform float3 back;
uniform float curl;
uniform float hasPrint;
// Where the tear is: its top, its height, which strip of the picture, and which side the paper is on.
uniform float4 tear;

float torn(float2 p) {
  if (tear.w == 0.0) return 1.0;
  float v = (p.y - tear.x) / tear.y;
  float below = v < 0.0 ? 0.0 : v > 1.0 ? 1.0 : tears.eval(float2(clamp(p.x / size.x, 0.0, 1.0) * 1206.0, (tear.z + clamp(v, 0.003, 0.997)) * 216.0)).a;
  // Strip 0 has the paper below the tear, the others above it.
  if (tear.z > 0.0) return v < 0.0 ? 1.0 : v > 1.0 ? 0.0 : below;
  return tear.w > 0.0 ? below : 1.0 - below;
}

float paper(float2 p) {
  float2 e = min(p, size - p);
  return clamp(min(e.x, e.y) * 3.0 + 0.5, 0.0, 1.0) * torn(p);
}

half4 main(float2 xy) {
  if (fold <= 0.0) return half4(0.0);
  float2 n = float2(cos(lean), -sin(lean));
  float d = dot(xy - float2(size.x, 0.0), n) + fold;
  float2 q = xy - 2.0 * d * n;

  // On the page below, right of the fold.
  float reach = curl > 0.5 ? 72.0 : 26.0;
  float under = 0.0;
  if (d > 0.0 && d < reach) {
    float s = 1.0 - d / reach;
    // It runs on past the screen's edges, but on the cover it ends with the paper.
    float here = 1.0;
    if (curl < 0.5) {
      here = 0.0;
      for (int i = 0; i < 5; i++) here += torn(xy - d * n - n * 3.0 + float2(n.y, -n.x) * (float(i) - 2.0) * 7.0) * 0.2;
    }
    under = (curl > 0.5 ? 0.325 * s : 0.34 * s * s) * here;
  }
  if (d > 0.5) return half4(0.0, 0.0, 0.0, under);

  float on = clamp(0.5 - d * 3.0, 0.0, 1.0) * paper(q);
  float shade = curl > 0.5 ? 0.785 + 0.215 * clamp(-d / 160.0, 0.0, 1.0) : 1.0;
  float3 c = back * shade;
  if (hasPrint > 0.5) {
    half4 ink = print.eval(q);
    c = c * (1.0 - ink.a) + float3(ink.rgb);
  }

  // Cast on what the flap lies on, off its loose edges.
  float thrown = 0.0;
  if (curl < 0.5 && on < 1.0) {
    for (int i = 0; i < 12; i++) {
      float a = float(i) * 0.5236;
      float2 o = float2(cos(a), sin(a));
      thrown += paper(q + o * 6.0) + paper(q + o * 15.0) + paper(q + o * 25.0);
    }
    thrown *= 0.19 / 36.0;
  }
  float shadow = max(under, thrown);
  return half4(half3(c * on), on + shadow * (1.0 - on));
}
`)!;

const PAPER = [217 / 255, 215 / 255, 207 / 255];
const CORAL = [197 / 255, 89 / 255, 65 / 255];
const LIME = [174 / 255, 189 / 255, 52 / 255];

export function Flap({ book, fit, print }: { book: Book; fit: Fit; print: SkImage | null }) {
  const { top, fold, lean } = book;
  const tears = useImage(require('@/assets/granola-crunched/tears.webp'));
  const { width: W, height: H, k } = fit;
  const coverY = fit.y(TEAR_COVER);
  const printed = print ? 1 : 0;

  const uniforms = useDerivedValue(() => {
    const t = top.get();
    const cover = t === SHEET.upper || t === SHEET.lower;
    const foot = H - TEAR_FOOT * k;
    return {
      size: [W, H],
      fold: Math.max(0, fold.get()),
      lean: lean.get(),
      back: t === SHEET.coral ? CORAL : t === SHEET.lime ? LIME : PAPER,
      curl: cover ? 0 : 1,
      hasPrint: t === SHEET.lower ? printed : 0,
      tear: cover
        ? [coverY, TEAR_H * k, 0, t === SHEET.lower ? 1 : -1]
        : t === SHEET.numbers
          ? [foot, TEAR_H * k, 1, 1]
          : t === SHEET.quote
            ? [foot, TEAR_H * k, 2, 1]
            : [0, 1, 0, 0],
    };
  });

  if (!tears) return null;
  return (
    <Canvas style={StyleSheet.absoluteFill} pointerEvents="none">
      <Fill>
        <Shader source={effect} uniforms={uniforms}>
          <ImageShader image={tears} fit="fill" tx="clamp" ty="clamp" rect={{ x: 0, y: 0, width: 1206, height: 648 }} />
          <ImageShader image={print ?? tears} fit="fill" tx="decal" ty="decal" rect={{ x: 0, y: 0, width: W, height: H }} />
        </Shader>
      </Fill>
    </Canvas>
  );
}
