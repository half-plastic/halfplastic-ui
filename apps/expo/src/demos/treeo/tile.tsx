import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { interpolate, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { rounded } from './theme';

const make = (source: string) => {
  const effect = Skia.RuntimeEffect.Make(source);
  if (!effect) throw new Error('A Treeo shader did not compile');
  return effect;
};

/** Lime, with green rays bent round the middle: broad ones to the left, a fan of them at the top right. */
const RAYS = make(`
uniform float2 uSize;
float lobe(float a, float at, float wide) {
  float d = abs(mod(a - at + 3.14159, 6.28318) - 3.14159);
  return 1.0 - smoothstep(wide * 0.86, wide, d);
}
half4 main(float2 xy) {
  float2 p = (xy - uSize * float2(0.5, 0.56)) / uSize.y;
  float r = length(p);
  float a = atan(p.y, p.x) + r * 0.62;
  float green = 0.8 * lobe(a, 3.86, 0.24) + 0.3 * lobe(a, 3.42, 0.17) + 0.16 * lobe(a, 2.7, 0.22)
    + 0.5 * lobe(a, -1.34, 0.17) + 0.86 * lobe(a, -0.84, 0.31) + 1.0 * lobe(a, -0.22, 0.21)
    + 0.66 * lobe(a, 0.19, 0.12) + 0.4 * lobe(a, 0.45, 0.1) + 0.2 * lobe(a, 0.78, 0.13) + 0.14 * lobe(a, 1.5, 0.2);
  green *= smoothstep(0.1, 0.62, r);
  float3 lime = mix(float3(0.84, 0.97, 0.05), float3(0.64, 0.90, 0.04), smoothstep(0.2, 0.9, r));
  float3 deep = mix(float3(0.10, 0.80, 0.05), float3(0.04, 0.60, 0.06), smoothstep(0.5, 1.0, r) * step(0.0, p.x));
  return half4(half3(mix(lime, deep, clamp(green, 0.0, 1.0))), 1.0);
}`);

/** Purple running to pink in broad bands that lean further the lower they are. */
const BANDS = make(`
uniform float2 uSize;
half4 main(float2 xy) {
  float2 p = xy / uSize;
  float n = 6.0;
  float y = (p.y - (p.x - 0.5) * 0.16 * p.y) * n + 0.25;
  float t = (floor(y) + 0.3 + 0.4 * fract(y)) / n;
  float3 c = mix(float3(0.42, 0.05, 0.62), float3(0.68, 0.06, 0.80), smoothstep(0.02, 0.24, t));
  c = mix(c, float3(0.90, 0.10, 0.84), smoothstep(0.18, 0.46, t));
  c = mix(c, float3(0.99, 0.28, 0.76), smoothstep(0.42, 0.66, t));
  c = mix(c, float3(0.99, 0.29, 0.50), smoothstep(0.72, 1.04, t));
  float2 q = (p - float2(0.5, 0.42)) * float2(1.64, 1.0);
  c += float3(0.12, 0.15, 0.15) * exp(-dot(q, q) * 9.0);
  return half4(half3(c), 1.0);
}`);

const Paper = memo(function Paper({ kind, width }: { kind: 'votes' | 'treeos'; width: number }) {
  return (
    <Canvas style={{ width, height: TILE }} colorSpace="srgb" pointerEvents="none">
      <Fill>
        <Shader source={kind === 'votes' ? RAYS : BANDS} uniforms={{ uSize: [width, TILE] }} />
      </Fill>
    </Canvas>
  );
});

export const TILE = 104;
const INK = { votes: { number: '#1F6D12', edge: '#24521B' }, treeos: { number: '#691487', edge: '#66194F' } } as const;
const AROUND = [[-1.4, 0], [1.4, 0], [0, -1.4], [-1, -1], [1, -1], [-1.2, 1.4], [1.2, 1.4], [0, 2.2]] as const;

/** White capitals with a dark edge: the word drawn behind itself, a point or so to every side. */
function Edged({ children, color }: { children: string; color: string }) {
  return (
    <View>
      {AROUND.map(([x, y]) => (
        <Text key={`${x},${y}`} style={[styles.word, styles.behind, { color, transform: [{ translateX: x }, { translateY: y }] }]} accessibilityElementsHidden importantForAccessibility="no">
          {children}
        </Text>
      ))}
      <Text style={styles.word}>{children}</Text>
    </View>
  );
}

/** A number that isn't there yet: a dash shrinks to nothing and the figure swells out of it, struck through for its first moments. */
export function Tile({ kind, value, width, clock }: { kind: 'votes' | 'treeos'; value: number; width: number; clock: SharedValue<number> }) {
  const ink = INK[kind];
  const dash = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(clock.value, [0.5, 0.64], [1, 0], 'clamp') }], opacity: clock.value < 0.64 ? 0.27 : 0 }));
  const figure = useAnimatedStyle(() => ({
    opacity: clock.value > 0.655 ? 1 : 0,
    transform: [{ scale: interpolate(clock.value, [0.655, 0.7, 0.733, 0.767, 0.8, 0.833, 0.883, 0.933, 1.0, 1.1], [0.06, 0.18, 0.35, 0.5, 0.7, 0.86, 1, 1.05, 1.03, 1], 'clamp') }],
  }));
  const strike = useAnimatedStyle(() => ({ opacity: interpolate(clock.value, [0.77, 0.87], [0.8, 0], 'clamp') }));
  return (
    <View style={[styles.tile, { width }]} accessible accessibilityLabel={`${value} ${kind}`}>
      <Paper kind={kind} width={width} />
      <Animated.View style={[styles.number, dash]}>
        <View style={[styles.dash, { backgroundColor: ink.number }]} />
      </Animated.View>
      <Animated.View style={[styles.number, figure]}>
        <Text style={[styles.figure, { color: ink.number }]}>{value}</Text>
        <Animated.View style={[styles.dash, styles.strike, { backgroundColor: ink.number }, strike]} />
      </Animated.View>
      <View style={styles.label}>
        <Edged color={ink.edge}>{kind.toUpperCase()}</Edged>
      </View>
      <View style={[StyleSheet.absoluteFill, styles.rim]} pointerEvents="none" />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { height: TILE, borderRadius: 20, borderCurve: 'continuous', overflow: 'hidden' },
  rim: { borderRadius: 20, borderCurve: 'continuous', borderWidth: 1.3, borderColor: 'rgba(255,255,255,0.28)' },
  number: { position: 'absolute', left: 0, right: 0, top: 12, height: 50, alignItems: 'center', justifyContent: 'center' },
  figure: { fontFamily: rounded, fontSize: 41, lineHeight: 49, fontWeight: '900' },
  dash: { width: 43, height: 7, borderRadius: 3.5 },
  strike: { position: 'absolute', top: 22, width: 36 },
  label: { position: 'absolute', left: 0, right: 0, top: 59, alignItems: 'center' },
  word: { fontFamily: rounded, fontSize: 23.7, lineHeight: 30, fontWeight: '900', letterSpacing: 0.2, color: '#FFFFFF' },
  behind: { position: 'absolute', left: 0, top: 0 },
});
