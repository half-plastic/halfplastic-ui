import Svg, { Circle, Defs, LinearGradient, Stop } from 'react-native-svg';

const WIDTH = 1.5;

/**
 * The bright edge that makes glass read as glass: a hairline ring lit from
 * the top-left, nearly gone along the sides, catching light again
 * bottom-right.
 */
export function GlassRim({ size, strength = 0.9 }: { size: number; strength?: number }) {
  const r = size / 2 - WIDTH / 2;
  return (
    <Svg width={size} height={size} pointerEvents="none">
      <Defs>
        <LinearGradient id="rim" x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor="#FFFFFF" stopOpacity={strength} />
          <Stop offset="0.45" stopColor="#FFFFFF" stopOpacity={strength * 0.12} />
          <Stop offset="0.6" stopColor="#FFFFFF" stopOpacity={strength * 0.12} />
          <Stop offset="1" stopColor="#FFFFFF" stopOpacity={strength * 0.55} />
        </LinearGradient>
      </Defs>
      <Circle cx={size / 2} cy={size / 2} r={r} stroke="url(#rim)" strokeWidth={WIDTH} fill="none" />
    </Svg>
  );
}
