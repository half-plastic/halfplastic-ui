import type { ColorValue } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';

/** Four reels, all solved: the Pass mark. */
export function PassLogo({ size, color = '#58D86C' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      {[0, 1, 2, 3].map((i) => (
        <Rect key={i} x={4 + i * 10.4} y={6} width={8.8} height={36} rx={2} fill="#FFFFFF" opacity={0.1} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <Path
          key={i}
          d={`M${6 + i * 10.4} 24.4 L${8 + i * 10.4} 26.6 L${11 + i * 10.4} 21.6`}
          stroke={color}
          strokeWidth={1.8}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      ))}
    </Svg>
  );
}
