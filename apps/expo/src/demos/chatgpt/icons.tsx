import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { Effort } from './theme';
import { gpt } from './theme';

/*
 * Glyphs drawn to match ChatGPT's own, measured off same-device screenshots
 * (sizes noted in points as they render on screen).
 */

type P = { size?: number; color?: string };

/** Two-line menu glyph: a long bar over a short one (renders 18×10pt at size 20). */
export function MenuIcon({ size = 20, color = gpt.icon }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M2 5.9H18M2 14.1H11.9" stroke={color} strokeWidth={1.9} strokeLinecap="round" />
    </Svg>
  );
}

/** Point on a circle, angles in degrees clockwise from 3 o'clock. */
function onCircle(cx: number, cy: number, r: number, deg: number) {
  const a = (deg * Math.PI) / 180;
  return [cx + r * Math.cos(a), cy + r * Math.sin(a)] as const;
}
function arc(cx: number, cy: number, r: number, from: number, to: number) {
  const [x0, y0] = onCircle(cx, cy, r, from);
  const [x1, y1] = onCircle(cx, cy, r, to);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x1.toFixed(2)} ${y1.toFixed(2)}`;
}

/**
 * Temporary chat: a speech bubble drawn as four dashes with the tail at the
 * lower left (renders ~24pt at size 28).
 */
const TEMP_CHAT_PATH = (() => {
  const c = 12;
  const r = 9.3;
  const [tx0, ty0] = onCircle(c, c, r, 103);
  const [tx1, ty1] = onCircle(c, c, r, 150);
  const tip = [4.3, 21.2];
  return [
    arc(c, c, r, 215, 318),
    arc(c, c, r, 345, 395),
    arc(c, c, r, 52, 84),
    // tail: bottom of the bubble → tip → back up into the left dash
    `M${tx0.toFixed(2)} ${ty0.toFixed(2)}L${tip[0]} ${tip[1]}L${tx1.toFixed(2)} ${ty1.toFixed(2)}`,
    arc(c, c, r, 150, 197).replace(/^M[^A]+/, ''),
  ].join('');
})();

export function TemporaryChatIcon({ size = 28, color = gpt.icon }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path d={TEMP_CHAT_PATH} stroke={color} strokeWidth={1.95} strokeLinecap="round" strokeLinejoin="round" />
    </Svg>
  );
}

const GAUGE_LEVEL: Record<Effort, number> = { Instant: 0.18, Medium: 0.6, High: 1 };

/**
 * The thinking-effort gauge: a 270° dial, blue up to the current level, with
 * a ring at the pivot and a needle pointing at the end of the blue.
 */
export function GaugeIcon({ size = 27, effort }: { size?: number; effort: Effort }) {
  const r = 9.2;
  const c = 12;
  const start = 135; // bottom-left
  const sweep = 270;
  const level = GAUGE_LEVEL[effort];
  const end = start + sweep * level;
  const [hx, hy] = onCircle(c, c, 3.3, end);
  const [nx, ny] = onCircle(c, c, 6.6, end);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {level < 1 && (
        <Path d={arc(c, c, r, end, start + sweep)} stroke="#8A8A8A" strokeWidth={2.4} strokeLinecap="round" />
      )}
      <Path d={arc(c, c, r, start, end)} stroke={gpt.blue} strokeWidth={2.4} strokeLinecap="round" />
      <Circle cx={c} cy={c} r={2.1} stroke={gpt.icon} strokeWidth={1.8} />
      <Path d={`M${hx} ${hy}L${nx} ${ny}`} stroke={gpt.icon} strokeWidth={2} strokeLinecap="round" />
    </Svg>
  );
}

/** Dictation mic: capsule, cradle and stem, no foot (renders 17×23pt at size 26). */
export function MicIcon({ size = 26, color = gpt.icon }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Rect x={8.6} y={2.5} width={6.8} height={11.6} rx={3.4} stroke={color} strokeWidth={2.1} />
      <Path d="M5 11.4a7 7 0 0 0 14 0M12 18.4v3.2" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
    </Svg>
  );
}

/** Voice-mode glyph: four thick bars (renders ~15×16pt at size 16). */
export function WaveformIcon({ size = 16, color = '#FFFFFF' }: P) {
  // centres 4.2pt apart; heights 6 / 15.7 / 10.4 / 6pt, measured
  const bars = [
    { x: 1.7, h: 6.1 },
    { x: 5.9, h: 15.6 },
    { x: 10.1, h: 10.4 },
    { x: 14.3, h: 6.1 },
  ];
  const w = 2.15;
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16" fill="none">
      {bars.map(({ x, h }) => (
        <Path
          key={x}
          d={`M${x} ${8 - (h - w) / 2}V${8 + (h - w) / 2}`}
          stroke={color}
          strokeWidth={w}
          strokeLinecap="round"
        />
      ))}
    </Svg>
  );
}

/** The little memory note beside "Memory off": a page with a folded tab and a pencil. */
export function MemoryIcon({ size = 13, color = gpt.memory }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x={1.5} y={1} width={11.5} height={10} rx={2.6} fill={color} />
      <Rect x={1.5} y={11.9} width={6.4} height={3.4} rx={1.5} fill={color} />
      {/* pencil, cut out of the page by a black halo */}
      <Path d="M8.6 14.2L14.6 8.2" stroke="#000" strokeWidth={5} strokeLinecap="round" />
      <Path d="M8.6 14.2L14.6 8.2" stroke={color} strokeWidth={2.9} strokeLinecap="round" />
    </Svg>
  );
}
