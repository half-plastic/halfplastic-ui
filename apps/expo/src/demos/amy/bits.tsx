import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';

import { WASH } from './theme';

/** The page's warm to lilac wash. */
export function Wash({ style }: { style?: StyleProp<ViewStyle> }) {
  return <LinearGradient {...WASH} style={[StyleSheet.absoluteFill, style]} pointerEvents="none" />;
}

/** The app's own flame, `size` points tall. */
export function Flame({ size }: { size: number }) {
  return <Image source={require('@/assets/amy/flame.webp')} style={{ width: size * 0.76, height: size }} contentFit="contain" />;
}
