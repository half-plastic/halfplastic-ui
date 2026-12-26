import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

import { FACES, PIP } from './sprites';

/** Pip, smiling, one little square per pixel. */
const PIXELS = [
  ...PIP.flatMap((row, y) => squares(row, y)),
  ...FACES.smile.rows.flatMap((row, y) => squares(row, y + FACES.smile.top)),
  ...squares('..#..............#', 7),
].join('');

function squares(row: string, y: number) {
  return [...row].flatMap((dot, x) => (dot === '#' ? `M${x} ${y}h.89v.89h-.89Z` : []));
}

export function KaeruchiLogo({ size, color = '#232B20' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 -3.5 20 20">
      <Path d={PIXELS} fill={color} />
    </Svg>
  );
}
