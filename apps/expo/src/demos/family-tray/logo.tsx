import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/** The scalloped picture frame that is Family's mark. */
const FRAME =
  'M14 6a6 6 0 0 1 10 0a6 6 0 0 1 10 0a6 6 0 0 1 8 8a6 6 0 0 1 0 10a6 6 0 0 1 0 10a6 6 0 0 1 -8 8a6 6 0 0 1 -10 0a6 6 0 0 1 -10 0a6 6 0 0 1 -8 -8a6 6 0 0 1 0 -10a6 6 0 0 1 0 -10a6 6 0 0 1 8 -8Z M15 15v18h18v-18Z';

export function FamilyMark({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 48 48">
      <Path d={FRAME} fill={color} fillRule="evenodd" />
    </Svg>
  );
}
