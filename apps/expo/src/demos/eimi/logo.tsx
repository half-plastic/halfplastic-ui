import type { ColorValue } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

/** Eimi's mark: a card with a pair of eyes. */
export function EimiLogo({ size, color = '#48A9DE' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect x={6} y={4} width={36} height={40} rx={10} fill={color} />
      <Rect x={17.5} y={13} width={4.6} height={12} rx={2.3} fill="#FFFFFF" />
      <Rect x={26} y={13} width={4.6} height={12} rx={2.3} fill="#FFFFFF" />
    </Svg>
  );
}
