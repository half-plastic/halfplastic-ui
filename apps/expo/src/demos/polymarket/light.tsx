import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { memo } from 'react';
import { StyleSheet } from 'react-native';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

const LIGHT = Skia.RuntimeEffect.Make(`
uniform float2 uSize;
uniform float uPage;
float spot(float2 p, float2 c, float2 r) {
  float2 d = (p - c) / r;
  return exp(-dot(d, d));
}
half4 main(float2 xy) {
  float2 p = xy / uSize.x;
  p.y += 0.139 * uPage;
  float3 dark = float3(5.5, 18.6, 13.8) * spot(p, float2(0.279, 0.142), float2(0.304, 0.303))
    + float3(0.7, 17.2, 20.8) * spot(p, float2(0.723, 0.145), float2(0.362, 0.333))
    + float3(10.4, 18.3, 25.7) * spot(p, float2(0.41, -0.2), float2(0.7, 0.15))
    + float3(0.6, 2.8, 3.1) * spot(p, float2(0.068, 0.438), float2(0.151, 0.569));
  float grain = fract(52.9829189 * fract(dot(xy, float2(0.06711056, 0.00583715))));
  return half4(half3((float3(255.0) - dark + (grain - 0.5)) / 255.0), 1.0);
}`)!;

/** The blush behind the header: four soft spots fitted to the recording. On the Chat page it is 56 points higher up. */
export const Light = memo(function Light({ width, height, page }: { width: number; height: number; page: SharedValue<number> }) {
  const uniforms = useDerivedValue(() => ({ uSize: [width, height], uPage: page.get() }));
  return (
    <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb" pointerEvents="none">
      <Fill>
        <Shader source={LIGHT} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
});
