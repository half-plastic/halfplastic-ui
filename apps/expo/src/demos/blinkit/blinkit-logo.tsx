import type { ColorValue } from 'react-native';
import { Text } from 'react-native';

/** Wordmark-style tile logo: "blink" in the tile colour, "it" in green. */
export function BlinkitLogo({ size, color = '#000000' }: { size: number; color?: ColorValue }) {
  return (
    <Text
      allowFontScaling={false}
      style={{ fontSize: size * 0.27, fontWeight: '900', letterSpacing: -size * 0.012, color }}>
      blink<Text style={{ color: '#0C831F' }}>it</Text>
    </Text>
  );
}
