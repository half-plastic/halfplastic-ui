import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon, ICON_TILT } from '@/components/app-icon';
import { PressableScale } from '@/components/pressable-scale';
import type { Demo } from '@/data/demos';
import { colors, fonts, radius, spacing } from '@/theme';
import { PhoneMockup } from './phone-mockup';

type DemoCardProps = {
  demo: Demo;
  width: number;
  /** Position in the list — icons tilt right, left, right… down the page. */
  index: number;
};

/** App + animation title over a squircle stage holding the preview phone. */
export function DemoCard({ demo, width, index }: DemoCardProps) {
  const open = () => router.push({ pathname: '/demos/[slug]', params: { slug: demo.slug } });

  return (
    <View style={styles.card}>
      <View style={styles.titleRow}>
        <AppIcon icon={demo.icon} tilt={index % 2 === 0 ? ICON_TILT : -ICON_TILT} />
        <View style={styles.titles}>
          <Text style={styles.app}>{demo.app}</Text>
          <Text style={styles.title} numberOfLines={1}>
            {demo.title}
          </Text>
        </View>
      </View>

      <PressableScale
        onPress={open}
        accessibilityRole="button"
        accessibilityLabel={`Open ${demo.app} ${demo.title}`}
        style={[styles.stage, { width, height: width }]}>
        <PhoneMockup height={width * 0.92} preview={demo.preview} icon={demo.icon} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    gap: spacing.lg,
    paddingTop: spacing.xxl,
  },
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md + 2,
    paddingHorizontal: spacing.xl + 2,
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
    alignSelf: 'center',
    backgroundColor: colors.stage,
    borderRadius: radius.card,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
});
