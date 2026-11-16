import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { DemoIcon } from '@/data/demos';
import { colors } from '@/theme';

/**
 * iOS app-icon corner radius as a fraction of the icon's side (Apple's
 * template: 180px icon → ~40px radius). Paired with `borderCurve: 'continuous'`
 * this gives the real squircle, not a rounded square.
 */
const ICON_CORNER = 0.24;
const RIM = 2;

type AppIconProps = {
  icon: DemoIcon;
  size?: number;
};

/** The app-icon tile shown next to each demo's title: a squircle with a light rim. */
export function AppIcon({ icon, size = 46 }: AppIconProps) {
  const outerRadius = size * ICON_CORNER;
  const inner = size - RIM * 2;
  // Concentric corners: the inner radius is the outer one minus the rim.
  const innerRadius = outerRadius - RIM;

  return (
    <View style={[styles.rim, { width: size, height: size, borderRadius: outerRadius }]}>
      <View
        style={[
          styles.tile,
          {
            width: inner,
            height: inner,
            borderRadius: innerRadius,
            backgroundColor: icon.background,
          },
        ]}>
        {icon.kind === 'logo' ? (
          <icon.Logo size={inner * icon.scale} color={icon.color} />
        ) : (
          <Image source={icon.source} style={StyleSheet.absoluteFill} contentFit="cover" />
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  rim: {
    borderCurve: 'continuous',
    backgroundColor: colors.stage,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tile: {
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
