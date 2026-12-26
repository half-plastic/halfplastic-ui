import { Skia } from '@shopify/react-native-skia';

import { COLS, ROWS, WELL_R } from './theme';

/**
 * The light. It leans from side to side once every nine seconds (`uLean`, -1
 * to 1) and shows up in four places: a slanted band sliding across the shell,
 * a glow along the top, two glints running the other way over the frame, and
 * a glare on the glass.
 */
const CASE = `
uniform shader uShell;
uniform shader uFrame;
uniform float uLean;
uniform float uScale;
uniform float2 uSize;
uniform float uCorner;
uniform float4 uSlot;

// Distance to a rounded box about the origin, negative inside.
float box(float2 p, float2 half_, float r) {
  float2 d = abs(p) - half_ + r;
  return length(max(d, 0.0)) + min(max(d.x, d.y), 0.0) - r;
}

half4 main(float2 xy) {
  // Measured on a screen 402 by 871.5 units; other shapes shift it with their middle.
  float2 p = xy / uScale;
  float2 q = float2(p.x - uSize.x * 0.5 + 201.0, p.y * 871.5 / uSize.y);

  float3 c = uShell.eval(xy).rgb;
  float above = length((q - float2(207.1 - 58.4 * uLean, 23.9 + 13.3 * uLean)) / float2(219.0, 105.8));
  c = mix(c, float3(1.0), 0.61 * max(0.0, 1.0 - above));
  float inset = -box(p - uSize * 0.5, uSize * 0.5, uCorner);
  // This one comes from behind the glass, so only the walls of the case show it.
  float behind = length((q - float2(147.4 - 133.6 * uLean, 364.6 + 22.6 * uLean)) / float2(289.0, 241.0));
  c = mix(c, float3(1.0), 0.526 * max(0.0, 1.0 - behind) * (1.0 - smoothstep(22.0, 42.0, inset)));
  // The rounded wall of the case is in shade, darkest just before it turns in.
  float wall = 1.0 - smoothstep(9.8, 15.8, inset);
  float3 shade = mix(float3(1.0), float3(0.80, 0.675, 0.785), wall);
  shade *= 1.0 - 0.13 * exp(-pow((inset - 10.4) / 1.7, 2.0));
  c *= shade;
  // The outermost edge catches the light, most of all along the top.
  float edge = mix(0.98, 0.3, smoothstep(10.0, 170.0, q.y)) + 0.12 * smoothstep(800.0, 870.0, q.y);
  c = mix(c, float3(1.0), edge * exp(-pow((inset - 2.3) / 1.1, 2.0)));
  float band = q.x + 0.444 * q.y - 396.8 + 170.6 * uLean;
  c = min(c + float3(0.228, 0.179, 0.214) * max(0.0, 1.0 - abs(band) / 103.3), 1.0);

  half4 f = uFrame.eval(xy);
  float g = q.x + 0.446 * q.y - 395.4 - 163.5 * uLean;
  float glint = 0.71 * max(0.0, 1.0 - abs(g) / 60.8) + 0.33 * max(0.0, 1.0 - abs(g - 89.3) / 24.7);
  // Not on the frame's own shadow, nor in the slot round the glass.
  glint *= smoothstep(0.8, 1.0, f.a) * smoothstep(0.5, 1.0, box(p - uSlot.xy, uSlot.zw, 14.5));
  float3 lit = mix(f.rgb, float3(f.a), glint);
  return half4(half3(lit + c * (1.0 - f.a)), 1.0);
}
`;

/**
 * The glass. `uDots` holds one texel per LCD pixel: how dark it is right now.
 * Each is drawn as a square with a hair of paper left round it, over its own
 * faint shadow on the back of the panel.
 */
const GLASS = `
uniform shader uDots;
uniform float uLean;
uniform float uDot;

const float2 GRID = float2(${COLS}.0, ${ROWS}.0);

float dots(float2 cell, float soft) {
  float2 at = floor(cell);
  if (at.x < 0.0 || at.y < 0.0 || at.x >= GRID.x || at.y >= GRID.y) return 0.0;
  float2 f = cell - at;
  float2 square = smoothstep(0.0, soft, f) * (1.0 - smoothstep(0.889 - soft * 0.5, 0.889 + soft * 0.5, f));
  return uDots.eval(at + 0.5).r * square.x * square.y;
}

half4 main(float2 xy) {
  float2 cell = xy / uDot;
  float2 p = cell * 3.0;
  float2 size = GRID * 3.0;
  float soft = 1.0 / uDot;

  float3 c = mix(float3(0.706, 0.761, 0.613), float3(0.659, 0.720, 0.574), p.y / size.y);
  float2 f = fract(cell);
  c += 0.018 * max(step(0.889, f.x), step(0.889, f.y));
  c *= 1.0 - 0.19 * dots(cell - 0.45, soft);
  c = mix(c, float3(0.170, 0.205, 0.150), dots(cell, soft * 0.02));

  float glare = length((p - float2(127.0 - 75.4 * uLean, 26.2 + 17.5 * uLean)) / float2(165.9, 79.4));
  c = mix(c, float3(1.0), 0.312 * max(0.0, 1.0 - glare));

  // The frame's shade falls on the glass from every side, longest from the top.
  float side = min(p.x, size.x - p.x);
  c *= 1.0 - 0.37 * pow(max(0.0, 1.0 - side / 13.0), 1.3);
  c *= 1.0 - 0.31 * (1.0 - smoothstep(2.0, 19.0, p.y));
  c *= 1.0 - 0.30 * pow(max(0.0, 1.0 - (size.y - p.y) / 13.0), 1.6);
  return half4(half3(c), 1.0);
}
`;

/**
 * A button: a pearl, white where the light hits it and sinking to pink round
 * its foot. Pressed, it goes down into its well and lets the pink inside glow.
 */
const PEARL = `
uniform float uLean;
uniform float uPress;
uniform float uScale;

half4 main(float2 xy) {
  float2 at = xy / uScale - ${WELL_R}.0;
  float down = clamp(uPress, 0.0, 1.0);
  float soft = 0.6 / uScale;

  // The well takes less of the passing light than the case round it.
  float3 dim = mix(float3(0.45, 0.063, 0.267), float3(0.63, 0.160, 0.405), smoothstep(-40.0, -26.0, at.y));
  dim = mix(dim, float3(0.72, 0.225, 0.480), smoothstep(10.0, 40.0, at.y));
  float3 pink = mix(float3(0.59, 0.115, 0.345), float3(0.93, 0.295, 0.615), smoothstep(-38.0, 36.0, at.y));
  pink = mix(dim, pink, down);
  float well = mix(0.45, 0.95, down) * (1.0 - smoothstep(37.4, 39.8, length(at)));

  float2 p = at / (1.0 - 0.1 * uPress);
  float r = length(p);
  // It keeps a little shade about its foot.
  half4 under = half4(half3(pink * well * (1.0 - 0.34 * down * exp(-max(0.0, r - 32.0) / 2.6))), well);
  // The bright spot leans with the light; the pink round the foot hardly moves.
  float d = length(p - float2(mix(9.3, 1.9, min(r / 32.0, 1.0)) * uLean, -6.8 - 1.2 * uLean));
  float3 c = mix(float3(1.0, 0.987, 0.999), float3(1.0, 0.954, 0.979), clamp(d / 6.0, 0.0, 1.0));
  c = mix(c, float3(1.0, 0.903, 0.963), clamp(d / 6.0 - 1.0, 0.0, 1.0));
  c = mix(c, float3(1.0, 0.863, 0.944), clamp(d / 6.0 - 2.0, 0.0, 1.0));
  c = mix(c, float3(1.0, 0.787, 0.908), clamp(d / 6.0 - 3.0, 0.0, 1.0));
  c = mix(c, float3(1.0, 0.616, 0.812), clamp(d / 6.0 - 4.0, 0.0, 1.0));
  c = mix(c, float3(0.955, 0.425, 0.696), clamp(d / 6.0 - 5.0, 0.0, 1.0));
  // A thin rim of light along the top edge, gone once the button is down.
  c = mix(c, float3(1.0), 0.45 * (1.0 - down) * smoothstep(28.5, 31.0, r) * smoothstep(-8.0, -26.0, p.y));
  c *= mix(float3(1.0), float3(0.914, 0.775, 0.855), down);
  float a = 1.0 - smoothstep(32.0 - soft, 32.0 + soft, r);
  return half4(half3(c * a), a) + under * (1.0 - a);
}
`;

function compile(source: string) {
  const effect = Skia.RuntimeEffect.Make(source);
  if (!effect) throw new Error('A Kaeruchi shader did not compile');
  return effect;
}

export const caseEffect = compile(CASE);
export const glassEffect = compile(GLASS);
export const pearlEffect = compile(PEARL);
