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
/** Slight clockwise tilt — matched to the reference by measuring both with the same edge fit. */
const TILT = '2.35deg';

type AppIconProps = {
  icon: DemoIcon;
  size?: number;
};

/** The app-icon tile beside each demo's title: thin cream rim, logo centred on the tile. */
export function AppIcon({ icon, size = 46 }: AppIconProps) {
  const radius = size * CORNER_RATIO;
  const rim = Math.max(1, size * RIM_RATIO);
  const inner = size - rim * 2;

  return (
    <View
      style={[
        styles.rim,
        { width: size, height: size, borderRadius: radius, transform: [{ rotate: TILT }] },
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
        <icon.Logo size={inner * icon.scale} color={icon.color} />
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
