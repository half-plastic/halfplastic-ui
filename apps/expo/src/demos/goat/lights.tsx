import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet } from 'react-native';

const make = (source: string) => {
  const effect = Skia.RuntimeEffect.Make(source);
  if (!effect) throw new Error('A GOAT shader did not compile');
  return effect;
};

/**
 * The sky behind the grid: night at the top, daylight at the bottom, the
 * colours read off the recording. Two noises push the ramp up and down, one
 * much taller than it is wide, which is what draws the falling streaks. Their
 * offsets were searched for, so that light and dark fall where they do there.
 */
const SKY = make(`
uniform float2 uSize;
float hash(float2 p) {
  float3 q = fract(float3(p.x, p.y, p.x) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float noise(float2 p) {
  float2 i = floor(p), f = fract(p);
  f = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(mix(hash(i), hash(i + float2(1, 0)), f.x), mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x), f.y);
}
float3 ramp(float t) {
  float3 c = float3(0, 0, 5);
  c = mix(c, float3(1, 4, 32), smoothstep(0.0, 0.13, t));
  c = mix(c, float3(2, 26, 88), smoothstep(0.11, 0.27, t));
  c = mix(c, float3(8, 62, 166), smoothstep(0.24, 0.44, t));
  c = mix(c, float3(30, 106, 204), smoothstep(0.42, 0.58, t));
  c = mix(c, float3(84, 160, 230), smoothstep(0.58, 0.77, t));
  c = mix(c, float3(186, 216, 241), smoothstep(0.73, 0.865, t));
  c = mix(c, float3(226, 241, 250), smoothstep(0.88, 1.02, t));
  return c / 255.0;
}
half4 main(float2 xy) {
  float2 p = xy / uSize;
  float streaks = noise(float2(p.x * 8.0 + 15.68, p.y * 4.2 + 48.37)) * 0.5
    + noise(float2(p.x * 17.0 + 28.04, p.y * 5.6 + 2.32)) * 0.3
    + noise(float2(p.x * 31.0 + 0.3, p.y * 6.4 + 39.2)) * 0.2;
  float clouds = noise(float2(p.x * 2.6 + 27.5, p.y * 5.2 + 42.74));
  float t = p.y + smoothstep(0.14, 0.46, p.y) * ((streaks - 0.5) * 0.124 + (clouds - 0.5) * 0.173 - 0.004);
  float grain = fract(52.9829189 * fract(dot(xy, float2(0.06711056, 0.00583715))));
  return half4(half3(ramp(t) + (grain - 0.5) / 160.0), 1.0);
}`);

/** The two soft lights on the black page, as three leaning ovals fitted to the recording. They stay put while the shoes go by. */
const GLOW = make(`
uniform float2 uSize;
float oval(float2 p, float2 c, float2 r, float a) {
  float2 d = p - c;
  float2 q = float2(d.x * cos(a) + d.y * sin(a), d.y * cos(a) - d.x * sin(a)) / r;
  return exp(-dot(q, q));
}
half4 main(float2 xy) {
  float2 p = xy / uSize;
  p.y *= 2.174;
  float l = 34.3 * oval(p, float2(0.2, 0.59), float2(0.33, 0.52), -0.08)
    + 22.7 * oval(p, float2(0.695, 1.616), float2(0.3, 0.47), -0.5)
    + 34.8 * oval(p, float2(0.875, 1.242), float2(0.59, 0.3), 1.376);
  l = max(0.0, l - 2.0);
  float3 tint = mix(float3(0.93, 1.02, 1.07), float3(0.86, 1.02, 1.12), smoothstep(0.6, 1.4, p.y));
  float grain = fract(52.9829189 * fract(dot(xy, float2(0.06711056, 0.00583715))));
  return half4(half3(l * tint / 255.0 + (grain - 0.5) / 255.0), 1.0);
}`);

type Props = { width: number; height: number };

/** Nothing in either of these moves, so each is drawn once. */
export const Sky = memo(function Sky({ width, height }: Props) {
  return (
    <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb" pointerEvents="none">
      <Fill>
        <Shader source={SKY} uniforms={{ uSize: [width, height] }} />
      </Fill>
    </Canvas>
  );
});

export const Glow = memo(function Glow({ width, height }: Props) {
  return (
    <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb" pointerEvents="none">
      <Fill>
        <Shader source={GLOW} uniforms={{ uSize: [width, height] }} />
      </Fill>
    </Canvas>
  );
});
