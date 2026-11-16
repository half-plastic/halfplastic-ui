import Svg, { Circle, Path, Rect } from 'react-native-svg';

import type { Effort } from './theme';
import { gpt } from './theme';

type P = { size?: number; color?: string };

/** Two-line menu glyph: a long bar over a short one. */
export function MenuIcon({ size = 20, color = gpt.icon }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 20 20">
      <Path d="M2 6.2H18M2 14.8H11.4" stroke={color} strokeWidth={2.1} strokeLinecap="round" />
    </Svg>
  );
}

/** Temporary chat: a speech bubble drawn in dashes. */
export function TemporaryChatIcon({ size = 24, color = gpt.icon }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M7.9 4.1A9 9 0 0 1 12 3.2M16.2 4.2a9 9 0 0 1 3.9 4.1M20.8 12.3a9 9 0 0 1-1.6 4.9M15.9 20.1a9 9 0 0 1-6.6.5L4.3 21.6l1.2-4.4A9 9 0 0 1 3.3 10.1"
        stroke={color}
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
}

const GAUGE_LEVEL: Record<Effort, number> = { Instant: 0.18, Medium: 0.55, High: 1 };

/**
 * The thinking-effort gauge: a 270° dial, blue up to the current level, with
 * a needle pointing at the end of the blue.
 */
export function GaugeIcon({ size = 26, effort }: { size?: number; effort: Effort }) {
  const r = 9.4;
  const c = 12;
  const start = 135; // degrees, clockwise from +x (bottom-left)
  const sweep = 270;
  const level = GAUGE_LEVEL[effort];
  const point = (deg: number, radius = r) => {
    const a = (deg * Math.PI) / 180;
    return [c + radius * Math.cos(a), c + radius * Math.sin(a)] as const;
  };
  const arc = (from: number, to: number) => {
    const [x0, y0] = point(from);
    const [x1, y1] = point(to);
    const large = to - from > 180 ? 1 : 0;
    return `M${x0} ${y0}A${r} ${r} 0 ${large} 1 ${x1} ${y1}`;
  };
  const end = start + sweep * level;
  const [nx, ny] = point(end, 5.6);
  const [hx, hy] = point(end, 1.9);
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {level < 1 && (
        <Path d={arc(end, start + sweep)} stroke="#8A8A8A" strokeWidth={2.1} strokeLinecap="round" />
      )}
      <Path d={arc(start, end)} stroke={gpt.blue} strokeWidth={2.1} strokeLinecap="round" />
      <Circle cx={c} cy={c} r={1.9} stroke={gpt.icon} strokeWidth={1.8} />
      <Path d={`M${hx} ${hy}L${nx} ${ny}`} stroke={gpt.icon} strokeWidth={1.8} strokeLinecap="round" />
    </Svg>
  );
}

/** The little memory note beside "Memory off". */
export function MemoryIcon({ size = 15, color = gpt.memory }: P) {
  return (
    <Svg width={size} height={size} viewBox="0 0 16 16">
      <Rect x={1.5} y={1} width={11} height={13} rx={2.6} fill={color} />
      <Path d="M8.4 14.6l1-3.4 5-5a1.25 1.25 0 0 1 1.8 1.8l-5 5-3.4 1z" fill="#000" />
      <Path d="M9.7 12.2l.6-2.1 4.5-4.5a.6.6 0 0 1 .8.8l-4.5 4.5z" fill={color} />
    </Svg>
  );
}
