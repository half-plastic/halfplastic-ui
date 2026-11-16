import type { ColorValue } from 'react-native';
import Svg, { Path } from 'react-native-svg';

/**
 * Rounded house: soft roof peak, no chimney, door cut into the base. Drawn
 * rather than an SF Symbol so it matches on every platform and can sit inside
 * the native glass.
 */
export function HomeIcon({ size, color = '#FFFFFF' }: { size: number; color?: ColorValue }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Path
        fill={color}
        d="M10.55 2.62a2.25 2.25 0 0 1 2.9 0l7.2 6.05c.5.43.8 1.05.8 1.72v8.86A2.25 2.25 0 0 1 19.2 21.5h-3.45a1 1 0 0 1-1-1v-4.25a1.6 1.6 0 0 0-1.6-1.6h-2.3a1.6 1.6 0 0 0-1.6 1.6v4.25a1 1 0 0 1-1 1H4.8a2.25 2.25 0 0 1-2.25-2.25v-8.86c0-.67.3-1.3.8-1.72z"
      />
    </Svg>
  );
}
