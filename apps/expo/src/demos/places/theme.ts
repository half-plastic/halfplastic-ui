export const pl = {
  water: '#252525',
  card: '#F5F5F6',
  back: '#EFEFF1',
  ink: '#0A0A0A',
  soft: '#A2A2A7',
  dim: '#8C8C91',
  star: '#1FA9CF',
  link: '#2AA5C6',
  badge: ['#B45CF6', '#8A35E8'],
  badgeOff: '#8F8F95',
  onMap: '#C9C9C9',
  onMapSoft: '#6F6F6F',
  button: 'rgba(18,18,18,0.82)',
} as const;

/**
 * The map is one picture, drawn from OpenStreetMap data at 9.3 metres to the
 * point and cut into tiles. Everything on it is placed in its own points,
 * measured from its top left corner.
 */
export const MAP = { width: 1240, height: 1660, cols: 4, rows: 5, tileW: 310, tileH: 332 } as const;
const CORNER = { lat: 40.819, lon: -74.052 };
const RADIUS = (6378137 * Math.cos((40.75 * Math.PI) / 180)) / 9.3;
const mercator = (lat: number) => Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360));

export function onMap(lat: number, lon: number) {
  return { x: (((lon - CORNER.lon) * Math.PI) / 180) * RADIUS, y: (mercator(CORNER.lat) - mercator(lat)) * RADIUS };
}

export const ZOOM = { min: 0.78, max: 1.9 } as const;

/** A full pin: the circle, and the little point under it. */
export const PIN = 70;
export const PIN_TIP = 9;
/** A pin that has gone to the edge, against a full one. */
export const SMALL = 0.54;
const EDGE = 21.5;
/** The strip along the edges in which a pin changes from one to the other. */
const ZONE = 48;

export const CARD_H = 424;
export const CARD_TIP = 19;

/** SwiftUI's way of giving a spring: how long it feels, and how much it bounces. */
export function spring(response: number, bounce = 0) {
  'worklet';
  const w = (2 * Math.PI) / response;
  return { mass: 1, stiffness: w * w, damping: 2 * w * (1 - bounce) } as const;
}
export const OPEN = spring(0.42, 0.16);
export const CLOSE = spring(0.36);
export const FLIP = spring(0.56, 0.16);
export const GROW = spring(0.46, 0.08);
export const GLIDE = spring(0.72);

export function clamp(v: number, lo: number, hi: number) {
  'worklet';
  return v < lo ? lo : v > hi ? hi : v;
}
export function mix(a: number, b: number, t: number) {
  'worklet';
  return a + (b - a) * t;
}

export type Screen = { width: number; height: number; top: number; bottom: number };

/**
 * Where a place shows on screen for a given camera. In view it is a pin with
 * its point on the place. As it nears the edge it shrinks, and once it is past
 * it, it stays: the same circle, small, held against the nearest edge.
 */
export function pinAt(px: number, py: number, cx: number, cy: number, zoom: number, s: Screen) {
  'worklet';
  const x = s.width / 2 + (px - cx) * zoom;
  const y = s.height / 2 + (py - cy) * zoom - PIN / 2 - PIN_TIP;
  const left = EDGE;
  const right = s.width - EDGE;
  const inside = Math.min(x - left, right - x, y - s.top, s.bottom - y);
  const t = clamp((inside - 4) / ZONE, 0, 1);
  const full = t * t * (3 - 2 * t);
  return {
    x: clamp(x, left, right),
    y: clamp(y, s.top, s.bottom),
    scale: mix(SMALL, 1, full),
    label: clamp((full - 0.68) / 0.27, 0, 1),
    point: clamp((full - 0.2) / 0.5, 0, 1),
    /** 0 → 1 the further off screen the place really is. */
    far: clamp((-inside - 40) / 320, 0, 1),
  };
}
