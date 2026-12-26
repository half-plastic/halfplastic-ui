import { Skia } from '@shopify/react-native-skia';

/**
 * The sky inside the orb, on a disc of radius 100.
 *
 * It is one height field cut into four colours: pale sky, a warm white cloud
 * bank, a thin run of cyan where the cloud thins out, and deep blue. The
 * field is mostly "how far down and to the right" with soft noise on top,
 * and the noise is looked up through more noise (domain warping), which is
 * what pulls the boundary into billows and wisps instead of a wavy line. The
 * lookups drift at different speeds, so the clouds change shape as they move
 * rather than sliding past.
 */
const SOURCE = `
uniform float uTime;

float hash(float2 p) {
  float3 q = fract(float3(p.xyx) * float3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  float2 u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
  return mix(
    mix(hash(i), hash(i + float2(1.0, 0.0)), u.x),
    mix(hash(i + float2(0.0, 1.0)), hash(i + float2(1.0, 1.0)), u.x),
    u.y);
}

// Turned a little at every octave so the lattice never shows.
float fbm(float2 p) {
  float v = 0.0;
  float a = 0.68;
  for (int i = 0; i < 3; i++) {
    v += a * noise(p);
    p = float2(0.80 * p.x - 0.60 * p.y, 0.60 * p.x + 0.80 * p.y) * 2.03 + 17.1;
    a *= 0.34;
  }
  return v;
}

half4 main(float2 xy) {
  float2 p = xy / 100.0;
  float t = uTime;

  float2 warp = float2(
    fbm(p * 0.85 + float2(0.11 * t, 3.7 - 0.05 * t)),
    fbm(p * 0.85 + float2(8.3 - 0.07 * t, 0.09 * t))) - 0.5;
  float cloud = fbm(p * float2(1.25, 0.98) + warp * 1.05 + float2(-0.06 * t, 20.0 + 0.08 * t)) - 0.5;

  // The bank tips from side to side over half a minute or so.
  float tilt = 0.40 + 0.20 * sin(t * 0.21);
  float h = p.y * 0.90 + p.x * tilt + cloud * 1.38 + warp.x * 0.45 + 0.13;
  // Always some open sky at the top, so the rim shows against a white page.
  h -= 0.34 * smoothstep(0.35, 1.0, -p.y);

  // How far the cloud's edge is smeared: clear in places, misty in others,
  // and always mistier on the left, away from the deep blue.
  float mist = smoothstep(0.25, 0.75, noise(p * 1.1 + float2(40.0 + 0.10 * t, 0.06 * t))) * 0.7 - p.x * 0.3;
  mist = clamp(mist, 0.0, 1.0);

  half3 sky   = half3(0.765, 0.895, 0.950);
  half3 white = half3(1.000, 0.985, 0.935);
  half3 cyan  = half3(0.440, 0.775, 0.930);
  half3 azure = half3(0.200, 0.560, 0.940);
  half3 deep  = half3(0.000, 0.405, 0.985);

  half3 c = mix(sky, white, half(smoothstep(-0.72, -0.18, h)));
  c = mix(c, cyan, half(smoothstep(-0.16, 0.26 + mist * 0.12, h)));
  c = mix(c, azure, half(smoothstep(0.04, 0.46 + mist * 0.40, h)));
  c = mix(c, deep, half(smoothstep(0.14, 0.70 + mist * 0.72, h)));
  return half4(c, 1.0);
}
`;

const effect = Skia.RuntimeEffect.Make(SOURCE);
if (!effect) throw new Error('The orb shader did not compile');
export const SKY = effect;
