import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

export const X_LOGO_VIEWBOX = { width: 1200, height: 1227 } as const;

export const X_LOGO_PATH =
  'M714.163 519.284L1160.89 0H1055.03L667.137 450.887L357.328 0H0L468.492 681.821L0 1226.37H105.866L515.491 750.218L842.672 1226.37H1200L714.137 519.284H714.163ZM569.165 687.828L521.697 619.934L144.011 79.6944H306.615L611.412 515.685L658.88 583.579L1055.08 1150.3H892.476L569.165 687.854V687.828Z';

/** The X wordmark glyph, drawn as a path so it's solid at every size. */
export function XLogo({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  const { width, height } = X_LOGO_VIEWBOX;
  return (
    <Svg width={size} height={(size * height) / width} viewBox={`0 0 ${width} ${height}`} fill="none">
      <Path fill={color} d={X_LOGO_PATH} />
    </Svg>
  );
}
