import { Skia } from '@shopify/react-native-skia';

/**
 * Holo foil on a trading card, as light added on top of the art.
 *
 * What makes foil read as foil and not as a glossy sticker:
 *  - it lifts the colours already printed on the card instead of laying
 *    white over them (the art is sampled and brightened, so the picture's own
 *    edges stay where they are);
 *  - the light it throws back is split into a spectrum that slides across
 *    the card as it tilts;
 *  - it has a fine structure: hairline grooves along the grain and a little
 *    speckle, so the band is never a clean gradient.
 *
 * All of it fades out a few points short of the card's edge, where a real
 * card has its unfoiled border, and the edge itself gets a thin catch-light
 * on the side turned to the light. The shader masks itself to the card's
 * rounded outline, so nothing depends on a parent view clipping it.
 *
 * The output is premultiplied with alpha = its own brightness, so the layer
 * only ever adds light to the card under it.
 */
const SOURCE = `
uniform shader art;
uniform vec2 uRes;
uniform float uRadius;
uniform vec2 uTilt;
uniform float uFoil;
uniform float uRainbow;
uniform float uGain;
uniform vec3 uTint;

float hash(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

vec3 hue(float h) {
  return clamp(abs(fract(h + vec3(0.0, 0.6667, 0.3333)) * 6.0 - 3.0) - 1.0, 0.0, 1.0);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
}

float bell(float d, float width) {
  return exp(-(d * d) / (2.0 * width * width));
}

// Distance to the edge of a rounded rectangle; negative inside.
float roundedBox(vec2 p, vec2 extent, float r) {
  vec2 q = abs(p) - extent + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

vec4 main(vec2 xy) {
  vec2 uv = xy / uRes;
  vec2 p = xy - uRes * 0.5;
  // How far in from the card's edge this pixel is, in points.
  float inside = -roundedBox(p, uRes * 0.5, uRadius);
  float mask = smoothstep(0.0, 1.0, inside);
  float border = smoothstep(1.0, 8.0, inside);

  vec3 base = art.eval(xy).rgb;
  float luma = dot(base, vec3(0.299, 0.587, 0.114));

  // Where this pixel sits along the foil's grain (a diagonal), bent a little
  // so the bands are not ruler-straight.
  float warp = noise(xy / 58.0) - 0.5;
  float across = dot(uv - 0.5, vec2(0.74, 0.5)) + warp * 0.07;
  // Where the light is along that same line.
  float light = uTilt.x * 0.8 - uTilt.y * 0.55;

  // The spectrum: it runs across the card and slides faster than the light does.
  vec3 spectrum = hue(across * 1.3 - light * 1.2 + warp * 0.12 + 0.52);
  vec3 tone = mix(mix(vec3(1.0), uTint, 0.15), spectrum, 0.42 + 0.22 * uRainbow);

  float band = bell(across - light, 0.2) + 0.34 * bell(across - light + 0.66, 0.27) + 0.3 * bell(across - light - 0.72, 0.29);

  // Fine structure: grooves along the grain, and speckle.
  float grooves = 0.8 + 0.2 * sin((xy.x * 0.74 + xy.y * 0.5) * 2.7 + warp * 4.0);
  float speckle = 0.78 + 0.44 * hash(floor(xy * 1.5));
  float strength = (0.2 + 0.12 * uFoil) * band * grooves * speckle;

  // Lift the art's own colour. Bright ink is held back so it never blows out,
  // and dark ink still gets a faint sheen of its own.
  vec3 lifted = base * (1.2 - 0.72 * luma) + 0.07;
  vec3 col = lifted * tone * strength + tone * 0.008 * uFoil;

  // The glare: a wide, soft spot on the side tilted towards the light.
  vec2 gp = uv - (vec2(0.5) - uTilt * vec2(0.55, 0.5));
  gp.y *= uRes.y / uRes.x;
  col += vec3(0.035) * exp(-dot(gp, gp) * 3.4);

  col *= border;

  // The cut edge of the card catching the light, brightest on the side turned towards it.
  vec2 n = normalize(p / (uRes * 0.5) + vec2(0.0001));
  float facing = clamp(dot(n, -uTilt) * 1.5 + 0.25, 0.0, 1.0);
  col += vec3(1.0, 0.98, 0.94) * smoothstep(2.2, 0.2, inside) * (0.04 + 0.13 * facing);

  col = min(col * uGain, vec3(1.0)) * mask;
  float alpha = max(col.r, max(col.g, col.b));
  return vec4(col, alpha);
}
`;

export const FOIL_EFFECT = Skia.RuntimeEffect.Make(SOURCE);

/** '#RRGGBB' → [r, g, b] in 0..1, the shape a shader uniform wants. */
export function rgb(hex: string): [number, number, number] {
  const n = parseInt(hex.slice(1), 16);
  return [((n >> 16) & 255) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255];
}
