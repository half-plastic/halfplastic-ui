import type { ColorValue } from 'react-native';
import Svg, { Circle, Path } from 'react-native-svg';

/** A day gone over its limit: a blue dot with a red slice out of it. */
export function LckdnLogo({ size, color = '#1E30E6' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Circle cx={24} cy={24} r={20} fill={color} />
      <Path d="M24 24L20.5 4.3A20 20 0 0 1 43.7 27.5Z" fill="#E51509" />
    </Svg>
  );
}
