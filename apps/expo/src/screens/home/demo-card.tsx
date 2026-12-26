import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { iconTilt } from '@/components/demo-tile';
import { InfoButton } from '@/components/info-button';
import { PressableScale } from '@/components/pressable-scale';
import type { Demo } from '@/data/demos';
import { colors, fonts, radius, spacing } from '@/theme';
import { CARD_GAP, CARD_TITLE_ROW, MAX_FONT_SCALE } from './layout';
import { PhoneMockup } from './phone-mockup';

type DemoCardProps = {
  demo: Demo;
  width: number;
  /** Whether its preview plays. */
  live: boolean;
  onReady?: () => void;
};

/** App + animation title over a squircle stage holding the preview phone. */
export function DemoCard({ demo, width, live, onReady }: DemoCardProps) {
  const open = () => router.push({ pathname: '/demos/[slug]', params: { slug: demo.slug } });

  return (
    <View style={{ width }}>
      <View style={styles.titleRow}>
        <AppIcon icon={demo.icon} tilt={iconTilt(demo)} />
        <View style={styles.titles}>
          <Text style={styles.app} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {demo.app}
          </Text>
          <Text style={styles.title} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
            {demo.title}
          </Text>
        </View>
        <InfoButton demo={demo} size={22} />
      </View>

      <PressableScale
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Open ${demo.app}, ${demo.title}`}
        style={[styles.stage, { width, height: width }]}>
        <PhoneMockup height={width * 0.92} preview={demo.preview} icon={demo.icon} live={live} onReady={onReady} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    height: CARD_TITLE_ROW,
    marginBottom: CARD_GAP,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md + 2,
    paddingLeft: spacing.sm,
    paddingRight: spacing.md,
  },
  titles: {
    flex: 1,
    gap: 1,
  },
  app: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 16,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 18,
  },
  stage: {
    backgroundColor: colors.stage,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
