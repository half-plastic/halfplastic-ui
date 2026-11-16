import type { ColorValue } from 'react-native';
import Svg, { G, Path } from 'react-native-svg';

/**
 * The bolt: a soft, leaning lightning shape in white with a fat black rim
 * that's heavier to the lower right, like a sticker with a drop shadow.
 * Traced off the welcome screen. The rim is the outline stroked wide and
 * swept down-right in a few steps so the "shadow" merges into one blob.
 */
const BOLT =
  'M205 96C225 82 250 92 246 122C244 150 240 180 237 206C236 214 242 217 252 219L268 223' +
  'C293 229 300 250 287 268C265 328 215 393 178 414C160 434 132 432 132 404L132 336' +
  'C132 326 128 322 118 320L98 316C72 311 68 288 80 270C99 207 149 127 205 96Z';

const RIM_SWEEP = [
  [0, 0],
  [6, 8],
  [12, 16],
  [17, 23],
  [22, 30],
] as const;

const VIEWBOX = { x: 24, y: 36, width: 344, height: 472 } as const;

export function TenTenLogo({
  size,
  color = '#FFFFFF',
  rim = '#1A1A1A',
}: {
  /** Width in points; height follows the artwork. */
  size: number;
  color?: ColorValue;
  rim?: ColorValue;
}) {
  const { x, y, width, height } = VIEWBOX;
  return (
    <Svg width={size} height={(size * height) / width} viewBox={`${x} ${y} ${width} ${height}`}>
      <G fill={rim} stroke={rim} strokeWidth={84} strokeLinejoin="round">
        {RIM_SWEEP.map(([dx, dy]) => (
          <Path key={dx} d={BOLT} transform={`translate(${dx} ${dy})`} />
        ))}
      </G>
      <Path d={BOLT} fill={color} />
    </Svg>
  );
}
