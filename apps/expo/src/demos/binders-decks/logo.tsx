import type { ColorValue } from 'react-native';
import Svg, { Rect } from 'react-native-svg';

/** Two cards fanned out: the Mooligan tile. */
export function BindersLogo({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Rect x={8} y={9} width={22} height={31} rx={4} fill={color} opacity={0.45} transform="rotate(-12 19 24.5)" />
      <Rect x={18} y={8} width={22} height={31} rx={4} fill={color} transform="rotate(9 29 23.5)" />
    </Svg>
  );
}
