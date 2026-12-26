import type { ColorValue } from 'react-native';

import { Mascot } from './characters';

/** The cup off the app icon. */
export function AlyxLogo({ size }: { size: number; color?: ColorValue }) {
  return <Mascot size={size} />;
}
