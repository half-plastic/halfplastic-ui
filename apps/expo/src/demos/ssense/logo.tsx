import type { ColorValue } from 'react-native';
import { StyleSheet, Text, View } from 'react-native';

/** The wordmark, set as wide as the icon allows. */
export function SsenseLogo({ size, color = '#000000' }: { size: number; color?: ColorValue }) {
  return (
    <View style={[styles.box, { width: size }]}>
      <Text allowFontScaling={false} numberOfLines={1} style={[styles.text, { color, fontSize: size * 0.255, width: size * 1.2 }]}>
        SSENSE
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center' },
  text: { fontWeight: '800', textAlign: 'center' },
});
