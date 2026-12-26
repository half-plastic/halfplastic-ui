import { router } from 'expo-router';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppIcon, ICON_TILTS } from '@/components/app-icon';
import { InfoButton } from '@/components/info-button';
import { PressableScale } from '@/components/pressable-scale';
import { demos, type Demo } from '@/data/demos';
import { MAX_FONT_SCALE, TILE, tileSizes } from '@/screens/home/layout';
import { PhoneMockup } from '@/screens/home/phone-mockup';
import { colors, fonts, spacing } from '@/theme';

/** An animation's icon leans the same way wherever it is shown. */
export const iconTilt = (demo: Demo) => ICON_TILTS[demos.indexOf(demo) % ICON_TILTS.length];

type DemoTileProps = {
  demo: Demo;
  width: number;
  /** Whether its preview plays. */
  live?: boolean;
  /** Its still is drawn. */
  onReady?: () => void;
};

/**
 * An animation at two to a row: the phone on its stage, then the icon with the
 * app and the title beside it, as on the large card. The title always has room
 * for two lines, which is as long as they get, so every tile is the same height.
 */
export function DemoTile({ demo, width, live = false, onReady }: DemoTileProps) {
  const { fontScale } = useWindowDimensions();
  const { stage, app, height } = tileSizes(width, fontScale);

  return (
    <View style={{ width, height }}>
      <PressableScale
        onPress={() => router.push({ pathname: '/demos/[slug]', params: { slug: demo.slug } })}
        accessibilityRole="button"
        accessibilityLabel={`Open ${demo.app}, ${demo.title}`}
        style={[styles.stage, { width, height: stage }]}>
        <PhoneMockup
          height={Math.round(stage * 0.92)}
          preview={demo.preview}
          icon={demo.icon}
          live={live}
          onReady={onReady}
        />
      </PressableScale>
      <View style={styles.row}>
        <AppIcon icon={demo.icon} size={TILE.icon} tilt={iconTilt(demo)} />
        <View style={styles.names}>
          <View style={[styles.appRow, { height: app }]}>
            <Text style={styles.app} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {demo.app.split(':')[0]}
            </Text>
            <InfoButton demo={demo} size={18} />
          </View>
          <Text
            style={styles.title}
            numberOfLines={2}
            // No single word alone on the second line.
            lineBreakStrategyIOS="push-out"
            maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {demo.title}
          </Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  stage: {
    backgroundColor: colors.stage,
    borderRadius: TILE.radius,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  row: {
    marginTop: TILE.top,
    paddingLeft: TILE.inset,
    flexDirection: 'row',
    gap: TILE.gap,
  },
  names: {
    flex: 1,
  },
  appRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    // The info button's touch target reaches over the title.
    zIndex: 1,
  },
  app: {
    flex: 1,
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 14,
    lineHeight: 18,
  },
});
