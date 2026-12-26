import { Canvas, Fill, Shader, Skia, useClock } from '@shopify/react-native-skia';
import { useEffect } from 'react';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { Easing, useDerivedValue, useSharedValue, withTiming } from 'react-native-reanimated';

import { mix } from './theme';

/** x, y and radius as fractions of the width (y from the top), then r, g, b and strength. */
type Blob = readonly [x: number, y: number, r: number, red: number, green: number, blue: number, a: number];
const COUNT = 6;

const PINK = [1, 0.62, 0.8] as const;
const PEACH = [1, 0.72, 0.56] as const;
const TAN = [0.98, 0.83, 0.55] as const;
const LILAC = [0.77, 0.66, 0.98] as const;
const SKY = [0.62, 0.79, 1] as const;
const MINT = [0.62, 0.9, 0.76] as const;
const TEAL = [0.58, 0.86, 0.85] as const;
const CORAL = [1, 0.62, 0.46] as const;

/** Where the colours sit on each screen. Same six blobs throughout, so a new scene is a slow drift. */
export const scenes = {
  limit: [
    [0.62, 0.1, 0.3, ...PINK, 0.72],
    [0.12, 1.3, 0.36, ...TAN, 0.85],
    [0.42, 1.12, 0.2, ...PEACH, 0.6],
    [1.08, 0.8, 0.24, ...LILAC, 0.22],
    [0.9, 1.9, 0.3, ...SKY, 0.16],
    [-0.1, 2.0, 0.2, ...PINK, 0.1],
  ],
  bed: [
    [0.3, 0.06, 0.34, ...SKY, 0.6],
    [0.72, 0.62, 0.3, ...LILAC, 0.2],
    [0.56, 0.86, 0.22, ...TAN, 0.42],
    [0.04, 1.5, 0.3, ...TEAL, 0.62],
    [0.1, 1.74, 0.26, ...SKY, 0.4],
    [1.05, 1.9, 0.26, ...PEACH, 0.2],
  ],
  health: [
    [0.16, 0.14, 0.4, ...TAN, 0.55],
    [0.22, 0.82, 0.2, ...PEACH, 0.62],
    [0.52, 0.92, 0.28, ...LILAC, 0.78],
    [0.6, 1.72, 0.27, ...SKY, 0.68],
    [-0.12, 1.5, 0.26, ...MINT, 0.3],
    [1.12, 1.1, 0.24, ...PINK, 0.24],
  ],
  theme: [
    [0.34, 0.52, 0.34, ...SKY, 0.42],
    [-0.06, 0.24, 0.24, ...PEACH, 0.5],
    [1.0, 1.9, 0.34, ...SKY, 0.3],
    [0.5, 1.3, 0.26, ...LILAC, 0.1],
    [1.1, 0.6, 0.2, ...PINK, 0.16],
    [0.0, 2.1, 0.26, ...TAN, 0.18],
  ],
  wired: [
    [0.16, 0.38, 0.34, ...LILAC, 0.72],
    [0.48, 0.74, 0.3, ...MINT, 0.85],
    [0.36, 1.78, 0.36, ...TAN, 0.7],
    [1.0, 1.7, 0.2, ...PEACH, 0.24],
    [1.1, 0.3, 0.2, ...SKY, 0.16],
    [0.9, 1.1, 0.2, ...PINK, 0.1],
  ],
  club: [
    [0.34, 0.06, 0.28, ...MINT, 0.72],
    [-0.04, 0.5, 0.24, ...LILAC, 0.66],
    [-0.06, 1.42, 0.3, ...SKY, 0.8],
    [0.72, 1.64, 0.3, ...CORAL, 0.5],
    [0.18, 1.9, 0.19, ...PINK, 0.76],
    [0.56, 0.72, 0.22, ...MINT, 0.36],
  ],
  home: [
    [0.28, 0.5, 0.3, ...PINK, 0.42],
    [0.52, 0.42, 0.26, ...SKY, 0.44],
    [0.62, 1.2, 0.22, ...PEACH, 0.52],
    [0.02, 1.62, 0.28, ...SKY, 0.55],
    [0.44, 1.72, 0.27, ...PINK, 0.62],
    [0.92, 1.42, 0.24, ...SKY, 0.4],
  ],
  homeLogged: [
    [0.02, 0.86, 0.34, ...PINK, 0.4],
    [0.68, 0.62, 0.3, ...LILAC, 0.3],
    [0.5, 1.26, 0.28, ...CORAL, 0.44],
    [0.66, 1.52, 0.3, ...LILAC, 0.46],
    [0.24, 1.96, 0.26, ...LILAC, 0.34],
    [1.02, 1.1, 0.26, ...PEACH, 0.36],
  ],
  drinks: [
    [0.52, 0.2, 0.3, ...MINT, 0.26],
    [1.02, 0.62, 0.3, ...LILAC, 0.24],
    [-0.02, 0.9, 0.32, ...TEAL, 0.24],
    [0.66, 1.3, 0.34, ...SKY, 0.26],
    [0.2, 1.4, 0.26, ...PINK, 0.16],
    [1, 0.1, 0.2, ...TAN, 0.16],
  ],
} satisfies Record<string, Blob[]>;

export type Scene = keyof typeof scenes;

// Each blob keeps a flat heart and gives way over its outer half, and a grain
// of noise breaks up the bands an 8-bit screen makes of a fade this pale.
const effect = Skia.RuntimeEffect.Make(`
uniform float uWidth;
uniform float4 uBlob[${COUNT}];
uniform float4 uTint[${COUNT}];

half4 main(float2 xy) {
  float2 p = xy / uWidth;
  float3 c = float3(0.984, 0.984, 0.992);
  for (int i = 0; i < ${COUNT}; i++) {
    float d = length(p - uBlob[i].xy) / uBlob[i].z;
    float a = 1.0 - smoothstep(0.16, 1.24, d);
    c = mix(c, uTint[i].rgb, a * uTint[i].a * 0.88);
  }
  float n = fract(52.9829189 * fract(dot(xy, float2(0.06711056, 0.00583715))));
  return half4(half3(c + (n - 0.5) / 170.0), 1.0);
}
`);
if (!effect) throw new Error('The blob shader did not compile');
const BLOBS = effect;

type Props = { scene: Scene; width: number; style?: StyleProp<ViewStyle> };

/** The pastel lights behind every screen: always drifting a little, and gliding to new places when the scene changes. */
export function Blobs({ scene, width, style }: Props) {
  const clock = useClock();
  const from = useSharedValue<number[]>(scenes[scene].flat());
  const to = useSharedValue<number[]>(scenes[scene].flat());
  const t = useSharedValue(1);

  useEffect(() => {
    const next = scenes[scene].flat();
    // Set off from wherever they have got to.
    const k = t.get();
    from.set(from.get().map((v, i) => v + (to.get()[i] - v) * k));
    to.set(next);
    t.set(0);
    t.set(withTiming(1, { duration: 1500, easing: Easing.bezier(0.3, 0, 0.1, 1) }));
  }, [from, scene, t, to]);

  const uniforms = useDerivedValue(() => {
    const a = from.get();
    const b = to.get();
    const k = t.get();
    const s = clock.get() / 1000;
    const blob: number[] = [];
    const tint: number[] = [];
    for (let i = 0; i < COUNT; i++) {
      const o = i * 7;
      const at = (n: number) => mix(a[o + n], b[o + n], k);
      blob.push(
        at(0) + 0.045 * Math.sin(s * 0.33 + i * 1.7),
        at(1) + 0.05 * Math.cos(s * 0.27 + i * 2.3),
        at(2) * (1 + 0.05 * Math.sin(s * 0.41 + i)),
        0,
      );
      tint.push(at(3), at(4), at(5), at(6));
    }
    return { uWidth: width, uBlob: blob, uTint: tint };
  });

  return (
    <Canvas style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <Fill>
        <Shader source={BLOBS} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}
