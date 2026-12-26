const NOISE = `
float hash(float2 p) {
  p = fract(p * float2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}

float noise(float2 p) {
  float2 i = floor(p);
  float2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + float2(1, 0)), f.x), mix(hash(i + float2(0, 1)), hash(i + float2(1, 1)), f.x), f.y);
}
`;

/** The sky and the snow under it. Drawn once, small, and used as a picture from then on. */
export const EVENING = `
uniform float2 size;
${NOISE}
float3 evening(float2 p) {
  float y = p.y / size.y;
  float3 c = mix(float3(0.29, 0.155, 0.345), float3(0.385, 0.245, 0.435), smoothstep(0.0, 0.24, y));
  c = mix(c, float3(0.50, 0.325, 0.55), smoothstep(0.22, 0.345, y));
  c = mix(c, float3(0.755, 0.485, 0.735), smoothstep(0.34, 0.475, y));
  float side = noise(float2(p.x / 150.0, y * 3.0));
  float3 snow = mix(float3(0.80, 0.70, 0.965), float3(0.835, 0.74, 0.96), smoothstep(0.52, 0.62, y));
  snow = mix(snow, float3(0.72, 0.655, 0.865), smoothstep(0.76, 0.95, y));
  float drift = noise(float2(p.x / 190.0 + 3.0, p.y / 17.0)) * 0.6 + noise(float2(p.x / 90.0, p.y / 7.0)) * 0.4;
  snow += (drift - 0.52) * 0.11 * smoothstep(0.5, 0.6, y) * (1.0 - smoothstep(0.72, 0.84, y));
  c = mix(c, snow, smoothstep(0.468, 0.505, y + (side - 0.5) * 0.012));
  return c;
}

half4 main(float2 p) {
  return half4(half3(evening(p)), 1.0);
}
`;

/**
 * The wall of cards, the globe it curls up into, and the scene around it, as
 * one shader. `curve` bends the flat wall into a ball: a point on the screen is
 * traced back to longitude and latitude, and those are the wall's x and y.
 *
 * Uniforms, in the order they are passed: size, middle, focus, zoom, curve,
 * scene (0 white page, 1 purple evening), hop, roll, squash, time.
 */
export const SCENE = `
uniform float2 size;
uniform float2 middle;
uniform float2 focus;
uniform float zoom;
uniform float curve;
uniform float scene;
uniform float hop;
uniform float roll;
uniform float squash;
uniform float time;
uniform shader cards;
uniform shader mark;
uniform shader sky;

const float2 PITCH = float2(186.0, 272.0);
const float2 HALF = float2(78.0, 116.0);
const float2 CELL = float2(156.0, 232.0);
const float RADIUS = 25.0;
const float GLASS = 1.045;
const float FOOT = 1.47;
const float3 PAGE = float3(0.988);

${NOISE}float drop(float c) {
  return c < 0.5 ? 10.0 : c < 1.5 ? -47.0 : c < 2.5 ? 30.0 : c < 3.5 ? -26.0 : c < 4.5 ? 56.0 : c < 5.5 ? 0.0 : c < 6.5 ? -58.0 : -36.0;
}

float3 card(float2 cell, float2 at) {
  return cards.eval((cell * CELL + clamp(at, float2(1.0), CELL - 1.0)) * (160.0 / 156.0)).rgb;
}

// Colour of the wall at a point of it, and in alpha whether there is a card.
// Small cards take four samples, spread by \`e\`, or their pictures would crawl.
float4 wall(float2 w, float soft, float e) {
  float col = floor(w.x / PITCH.x + 0.5);
  float c = mod(col, 8.0);
  float y = w.y - drop(c);
  float row = floor(y / PITCH.y + 0.5);
  float2 d = float2(w.x - col * PITCH.x, y - row * PITCH.y);
  float2 q = abs(d) - HALF + RADIUS;
  float edge = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - RADIUS;
  float cover = 1.0 - smoothstep(-soft, soft, edge);
  if (cover <= 0.0) return float4(0.0);
  float r = mod(row + floor(col / 8.0) * 3.0, 8.0);
  float2 cell = float2(c, r);
  float2 at = d + HALF;
  float3 rgb = card(cell, at + float2(e, e * 0.5)) + card(cell, at + float2(-e, -e * 0.5)) + card(cell, at + float2(-e * 0.5, e)) + card(cell, at + float2(e * 0.5, -e));
  return float4(rgb * 0.25, cover);
}

half4 main(float2 p) {
  if (curve < 0.0000001) {
    float4 t = wall(focus + (p - middle) / zoom, 0.7 / zoom, 0.12 / zoom);
    return half4(half3(mix(PAGE, t.rgb, t.a)), 1.0);
  }

  float ball = zoom / curve;
  float R = ball * GLASS;

  // The evening comes closer with the globe, only less so.
  float near = pow(zoom / 0.153, 0.45);
  float2 ground = middle + float2(0.0, ball * FOOT);
  float3 back = sky.eval(clamp(middle + (p - middle) / near, float2(0.5), size - 0.5)).rgb;
  // On its way to white the evening goes through a pale haze, and the glass fades with it.
  float dusk = smoothstep(0.42, 1.0, scene);
  float3 haze = mix(PAGE, float3(0.835, 0.765, 0.875), smoothstep(0.0, 0.2, scene));

  // Its shadow stays on the snow while it is in the air.
  float2 sh = (p - ground - float2(-0.5 * R, -0.03 * R)) / (R * float2(1.12 + hop / 700.0, 0.155 + hop / 1500.0));
  float shade = 1.0 - smoothstep(0.25, 1.15, length(sh + float2(0.0, 0.07 * sin(p.x / 23.0))));
  back = mix(back, float3(0.60, 0.485, 0.76), shade * 0.72);
  back = mix(haze, back, dusk);

  // Into the globe's own frame: it turns and squashes about its foot.
  float2 q = p - ground + float2(0.0, hop);
  float cr = cos(roll);
  float sr = sin(roll);
  q = float2(cr * q.x + sr * q.y, -sr * q.x + cr * q.y);
  q *= float2(sqrt(squash), 1.0 / squash);
  q += float2(0.0, ball * FOOT);
  float aa = 0.8 / R;
  float2 g = q / R;
  float d = length(g);
  float3 color = back;

  // The stand: a brushed cylinder seen a little from above.
  float half1 = 0.632 + 0.016 * clamp((g.y - 0.8) / 0.55, 0.0, 1.0);
  float u = g.x / half1;
  if (abs(u) < 1.0 + aa * 2.0 && g.y > 0.7) {
    float bow = 0.062 * sqrt(max(0.0, 1.0 - u * u));
    float top = 0.80 + bow;
    float foot = 1.335 + bow * 1.25;
    float a = asin(clamp(u, -1.0, 1.0));
    float v = (g.y - top) / (foot - top);
    float3 metal = mix(float3(0.655, 0.56, 0.765), float3(0.59, 0.51, 0.70), v);
    metal -= 0.035 * exp(-pow((a + 0.35) / 0.3, 2.0));
    metal += 0.04 * exp(-pow((a + 1.0) / 0.2, 2.0));
    metal += (0.29 - 0.05 * v) * exp(-pow((a - 0.05) / 0.042, 2.0)) + 0.07 * exp(-pow((a - 0.05) / 0.12, 2.0));
    metal += 0.04 * exp(-pow((a + 0.62) / 0.05, 2.0));
    metal += 0.12 * smoothstep(0.75, 1.35, a);
    float2 m = float2((a - 1.17) / 0.64 + 0.5, (v - 0.46) / 0.62 + 0.5);
    if (m.x > 0.0 && m.x < 1.0 && m.y > 0.0 && m.y < 1.0) {
      float ink = mark.eval(m * 96.0).a;
      float lit = mark.eval(m * 96.0 - float2(3.0, 2.0)).a;
      metal = mix(metal, metal + float3(0.17), clamp(ink - lit, 0.0, 1.0) * 1.2);
      metal = mix(metal, float3(0.30, 0.16, 0.38), clamp(lit - ink, 0.0, 1.0));
      metal = mix(metal, metal * 0.84, ink);
    }
    metal *= 1.0 - 0.16 * smoothstep(0.93, 1.0, v);
    float inside = (1.0 - smoothstep(1.0 - aa, 1.0 + aa, abs(u))) * smoothstep(top - aa, top + aa, g.y) * (1.0 - smoothstep(foot - aa, foot + aa, g.y));
    color = mix(color, mix(haze, metal, dusk * 0.8 + 0.2 * smoothstep(0.1, 0.4, scene)), inside);
  }

  if (d < 1.0 + aa * 2.0) {
    // The glass, a little wider than the ball of cards inside it.
    float glass = 1.0 - smoothstep(1.0 - aa, 1.0 + aa, d);
    float3 through = mix(mix(float3(0.40, 0.255, 0.47), float3(0.62, 0.435, 0.665), smoothstep(-0.85, -0.05, g.y)), float3(0.80, 0.69, 0.87), smoothstep(0.1, 0.8, g.y));
    float3 globe = mix(color, mix(haze, through, dusk), 0.5);
    float2 n = q / ball;
    float l = dot(n, n);
    if (l < 1.0) {
      float z = sqrt(1.0 - l);
      float lean = 0.13 * clamp(curve / 0.001, 0.0, 1.0);
      float3 v = float3(n.x, n.y * cos(lean) + z * sin(lean), z * cos(lean) - n.y * sin(lean));
      float2 lonlat = float2(atan(v.x, max(v.z, 0.001)), asin(clamp(v.y, -1.0, 1.0)) - lean);
      float2 at = focus + lonlat / curve;
      float soft = 0.7 / (zoom * max(z, 0.22));
      float4 t = wall(at, soft, 0.17 / zoom);
      float limb = pow(1.0 - z, 1.6);
      float3 gap = mix(haze, mix(through, mix(float3(0.42, 0.27, 0.49), float3(0.655, 0.47, 0.69), smoothstep(-0.9, 0.1, n.y)), 0.8), dusk);
      float speck = step(0.80, hash(floor(at / 17.0))) * (1.0 - smoothstep(1.5, 5.0, length(fract(at / 17.0) * 17.0 - 8.5)));
      gap += speck * 0.32 * dusk * step(0.35, z);
      float3 tint = mix(float3(0.50, 0.35, 0.58), float3(0.74, 0.62, 0.83), smoothstep(-0.7, 0.7, n.y));
      float3 lit = mix(t.rgb, tint, smoothstep(0.0, 0.7, scene) * (0.04 + 0.03 * scene) + dusk * (0.08 + 0.66 * limb + 0.2 * smoothstep(0.3, 1.0, -n.y)));
      float3 face = mix(gap, lit, t.a * (1.0 - dusk * 0.6 * smoothstep(0.86, 1.0, 1.0 - z)));
      globe = mix(globe, face, 1.0 - smoothstep(1.0 - 2.0 * aa, 1.0, sqrt(l)));
    }
    // Snow lying in the bottom.
    if (g.y > 0.55) {
      float heap = 0.665 + 0.10 * g.x * g.x + (noise(float2(g.x * 7.0, 1.0)) - 0.5) * 0.06 + (noise(float2(g.x * 24.0, 5.0)) - 0.5) * 0.02;
      float3 lying = mix(float3(0.96, 0.905, 0.985), float3(0.80, 0.69, 0.865), smoothstep(0.67, 0.86, g.y)) + (noise(g * 34.0) - 0.5) * 0.045;
      globe = mix(globe, lying, smoothstep(heap - 0.02, heap + 0.028, g.y) * 0.94 * dusk);
    }
    // Light on the glass.
    float rim = smoothstep(0.90, 1.0, d);
    globe = mix(globe, float3(0.80, 0.655, 0.875), rim * rim * dusk * (0.12 + 0.26 * smoothstep(-0.3, 0.7, g.y)));
    float line = exp(-pow((d - 0.988) / 0.008, 2.0));
    globe += line * dusk * (0.05 + 0.13 * smoothstep(-0.2, 0.9, g.y) + 0.07 * smoothstep(0.4, 1.0, abs(g.x)));
    float2 k = float2(g.x - g.y, g.x + g.y) * 0.7071;
    float gleam = exp(-pow((k.x - 0.80) / 0.035, 2.0)) * exp(-pow(k.y / 0.16, 2.0));
    globe += gleam * 0.30 * dusk;
    float glint = exp(-pow((g.x + 0.865) / 0.014, 2.0) - pow((g.y - 0.02) / 0.07, 2.0));
    globe += glint * float3(0.55, 0.36, 0.45) * dusk;
    // The stand's collar hides where the glass ends.
    color = mix(color, globe, glass * smoothstep(0.0, 0.25, scene + 0.25 * step(d, 0.957)) * (1.0 - smoothstep(0.80, 0.815, g.y - 0.062 * sqrt(max(0.0, 1.0 - u * u)))));
  }

  // The dark ring the glass sits in.
  if (abs(u) < 1.06 && g.y > 0.7 && g.y < 1.0) {
    float bow = 0.062 * sqrt(max(0.0, 1.0 - min(1.0, u * u / 1.05)));
    float r = (g.y - 0.803 - bow) / 0.026;
    float ring = (1.0 - smoothstep(0.8, 1.05, abs(r))) * (1.0 - smoothstep(0.985, 1.02, abs(u)));
    float3 plum = mix(float3(0.29, 0.075, 0.345), float3(0.42, 0.20, 0.50), smoothstep(0.35, 1.0, abs(r)));
    plum += float3(0.50, 0.46, 0.50) * exp(-pow((r + 0.42) / 0.2, 2.0)) * smoothstep(-0.8, 0.1, u) * (1.0 - smoothstep(0.35, 0.98, u));
    color = mix(color, mix(haze, plum, dusk * 0.75 + 0.25 * smoothstep(0.1, 0.4, scene)), ring);
  }

  return half4(half3(color), 1.0);
}
`;
