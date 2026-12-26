import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** A pin, photo and all: white rim, point underneath, a street corner inside. */
export function PlacesLogo({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d="M16 38H32Q27 40 24.9 45.4Q24 47.4 23.1 45.4Q21 40 16 38Z" fill={color} />
      <Circle cx={24} cy={21.5} r={20} fill={color} />
      <Circle cx={24} cy={21.5} r={16.6} fill="#8A35E8" />
      <Path d="M11 31L25 6M23 37.5L38 13M8.5 18L36 32" stroke={color} strokeWidth={2.6} strokeLinecap="round" opacity={0.95} />
    </Svg>
  );
}
