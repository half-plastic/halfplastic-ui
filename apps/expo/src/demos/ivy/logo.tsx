import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

const STAR = 'M50 10C53 34 63 46 90 50C63 54 53 66 50 90C47 66 37 54 10 50C37 46 47 34 50 10Z';

/** Three sparkles: Ivy's finished-day mark. */
export function IvyLogo({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 100 100">
      <Path d={STAR} fill={color} stroke={color} strokeWidth={8} strokeLinejoin="round" transform="translate(16 18) scale(0.62) rotate(-10 50 50)" />
      <Path d={STAR} fill={color} stroke={color} strokeWidth={8} strokeLinejoin="round" transform="translate(4 6) scale(0.24)" />
      <Path d={STAR} fill={color} stroke={color} strokeWidth={8} strokeLinejoin="round" transform="translate(62 56) scale(0.36)" />
    </Svg>
  );
}
