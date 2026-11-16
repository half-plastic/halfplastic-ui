import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import type { DemoIcon } from '@/data/demos';
import { radius } from '@/theme';

type AppIconProps = {
  icon: DemoIcon;
  size?: number;
};

/** The squircle app-icon tile shown next to each demo's title. */
export function AppIcon({ icon, size = 52 }: AppIconProps) {
  const borderRadius = size * (radius.icon / 52) * 1.6;

  return (
    <View
      style={[
        styles.tile,
        { width: size, height: size, borderRadius, backgroundColor: icon.background },
      ]}>
      {icon.kind === 'glyph' ? (
        <Text
          style={[styles.glyph, { color: icon.color, fontSize: size * 0.56, lineHeight: size * 0.7 }]}
          allowFontScaling={false}>
          {icon.glyph}
        </Text>
      ) : (
        <Image source={icon.source} style={StyleSheet.absoluteFill} contentFit="cover" />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  tile: {
    borderCurve: 'continuous',
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  glyph: {
    fontWeight: '700',
    textAlign: 'center',
  },
});
