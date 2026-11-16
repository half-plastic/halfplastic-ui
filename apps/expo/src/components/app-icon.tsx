import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import type { DemoIcon } from '@/data/demos';
import { colors } from '@/theme';

/**
 * Corner radius as a fraction of the tile's side, with iOS continuous
 * corners (`borderCurve: 'continuous'`). Measured off the reference icon's
 * corner profile: it falls between 0.30 and 0.34, closest to 0.31.
 */
const CORNER_RATIO = 0.31;
/** Cream rim as a fraction of the tile's side — measured 4.3% on the reference icon. */
const RIM_RATIO = 0.043;
/**
 * Pre-generated tilts, one per card in list order (wrapping), so every icon
 * sits at its own slightly-off angle without anything computed at render.
 * Random within ±3.2° (|θ| ≥ 0.6°, seeded so it never changes). The first is
 * the angle measured off the reference X icon.
 */
export const ICON_TILTS = [
  '2.35deg', '-1.85deg', '-0.61deg', '2.75deg', '-1.14deg', '-3.12deg', '0.82deg', '3.15deg',
  '-1.63deg', '2.13deg', '1.32deg', '-1.77deg', '-2.42deg', '-1.99deg', '1.83deg', '-3.16deg',
] as const;

type AppIconProps = {
  icon: DemoIcon;
  size?: number;
  /** Rotation, e.g. '2deg'; positive is clockwise. */
  tilt?: `${number}deg`;
};

/** The app-icon tile beside each demo's title: thin cream rim, logo centred on the tile. */
export function AppIcon({ icon, size = 46, tilt = '0deg' }: AppIconProps) {
  const radius = size * CORNER_RATIO;
  const rim = Math.max(1, size * RIM_RATIO);
  const inner = size - rim * 2;

  return (
    <View
      style={[
        styles.rim,
        { width: size, height: size, borderRadius: radius, transform: [{ rotate: tilt }] },
      ]}>
      <View
        style={[
          styles.tile,
          {
            width: inner,
            height: inner,
            // Concentric: the inner corner is the outer one minus the rim.
            borderRadius: radius - rim,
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
