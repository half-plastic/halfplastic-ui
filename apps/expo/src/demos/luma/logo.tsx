import type { ColorValue } from 'react-native';

import { Sparkle } from './bits';

/** The sparkle off the wordmark, for the gallery's app icon. */
export function LumaLogo({ size, color = '#fff' }: { size: number; color?: ColorValue }) {
  return <Sparkle size={size} color={color} />;
}
