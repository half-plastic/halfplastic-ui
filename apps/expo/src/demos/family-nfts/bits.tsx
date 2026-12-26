import type { ColorValue } from 'react-native';
import Svg, { Circle, Defs, LinearGradient, Path, Rect, Stop } from 'react-native-svg';

/** The scalloped picture frame that is Family's mark, as an SVG path with a square hole. */
const FRAME =
  'M14 6a6 6 0 0 1 10 0a6 6 0 0 1 10 0a6 6 0 0 1 8 8a6 6 0 0 1 0 10a6 6 0 0 1 0 10a6 6 0 0 1 -8 8a6 6 0 0 1 -10 0a6 6 0 0 1 -10 0a6 6 0 0 1 -8 -8a6 6 0 0 1 0 -10a6 6 0 0 1 0 -10a6 6 0 0 1 8 -8Z M15 15v18h18v-18Z';

/** A collection's avatar: the frame on a two-colour disc. */
export function CollectionAvatar({ colors, size = 14 }: { colors: [string, string]; size?: number }) {
  const id = `g${colors[0].slice(1)}`;
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Defs>
        <LinearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={colors[0]} />
          <Stop offset="1" stopColor={colors[1]} />
        </LinearGradient>
      </Defs>
      <Circle cx={24} cy={24} r={24} fill={`url(#${id})`} />
      <Path d={FRAME} fill="#FFFFFF" fillRule="evenodd" opacity={0.92} transform="translate(8.4 8.4) scale(0.65)" />
    </Svg>
  );
}

/** Ether's diamond on a black coin. */
export function Eth({ size = 17 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={12} fill="#0C0A0D" />
      <Path d="M12 4.2 L16.6 12 L12 14.7 L7.4 12 Z" fill="#FFFFFF" />
      <Path d="M12 16 L16.6 13.2 L12 19.8 L7.4 13.2 Z" fill="#FFFFFF" opacity={0.75} />
    </Svg>
  );
}

/** The owner's avatar: a little bear on blue. */
export function You({ size = 16 }: { size?: number }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Circle cx={12} cy={12} r={12} fill="#1F7BFF" />
      <Circle cx={7.6} cy={8.2} r={2.6} fill="#FFFFFF" />
      <Circle cx={16.4} cy={8.2} r={2.6} fill="#FFFFFF" />
      <Circle cx={12} cy={13} r={5.6} fill="#FFFFFF" />
      <Circle cx={10} cy={12.2} r={0.9} fill="#1F7BFF" />
      <Circle cx={14} cy={12.2} r={0.9} fill="#1F7BFF" />
      <Rect x={10.9} y={14} width={2.2} height={1.5} rx={0.75} fill="#1F7BFF" />
    </Svg>
  );
}

/** For the gallery tile. */
export function FamilyLogo({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d={FRAME} fill={color} fillRule="evenodd" />
    </Svg>
  );
}
