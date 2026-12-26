import type { ColorValue } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';

import { GLYPHS } from './glyphs.generated';

/** The first tile off the welcome page. */
export function EveryplaceLogo({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <G transform="rotate(12 50 50)">
        <Rect x={4} y={4} width={92} height={92} rx={27} fill="#FFFFFF" />
        <Rect x={8} y={8} width={84} height={84} rx={24} fill={color} />
        <Path d={GLYPHS.bank} fill="#FFFFFF" transform="translate(50 50) scale(2.15)" />
      </G>
    </Svg>
  );
}
