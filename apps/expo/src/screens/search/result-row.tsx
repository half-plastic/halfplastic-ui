import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { iconTilt } from '@/components/demo-tile';
import { InfoButton } from '@/components/info-button';
import { PressableScale } from '@/components/pressable-scale';
import type { Demo } from '@/data/demos';
import { MAX_FONT_SCALE, SIDE } from '@/screens/home/layout';
import { PhoneMockup } from '@/screens/home/phone-mockup';
import { colors, fonts } from '@/theme';

const STAGE_WIDTH = 68;
const STAGE_HEIGHT = 86;
export const RESULT_HEIGHT = STAGE_HEIGHT + 10;

/**
 * An animation on one line. Lower than the tiles of the gallery, so that four
 * of them fit above the keyboard rather than one row of two.
 */
export function ResultRow({ demo }: { demo: Demo }) {
  return (
    <View style={styles.row}>
      <View style={styles.main}>
        <PressableScale
          onPress={() => router.push({ pathname: '/demos/[slug]', params: { slug: demo.slug } })}
          style={styles.open}
          accessibilityRole="button"
          accessibilityLabel={`Open ${demo.app}, ${demo.title}`}>
          <View style={styles.stage}>
            <PhoneMockup height={STAGE_HEIGHT - 8} preview={demo.preview} icon={demo.icon} />
          </View>
          <View style={styles.words}>
            <View style={styles.app}>
              <AppIcon icon={demo.icon} size={22} tilt={iconTilt(demo)} />
              <Text style={styles.appName} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
                {demo.app}
              </Text>
            </View>
            <Text style={styles.title} numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_SCALE}>
              {demo.title}
            </Text>
          </View>
        </PressableScale>
      </View>
      <InfoButton demo={demo} />
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    height: RESULT_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingLeft: SIDE,
    paddingRight: SIDE + 4,
  },
  main: {
    flex: 1,
  },
  open: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  stage: {
    width: STAGE_WIDTH,
    height: STAGE_HEIGHT,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: colors.stage,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  words: {
    flex: 1,
    gap: 6,
  },
  app: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
  },
  appName: {
    flex: 1,
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 17,
    lineHeight: 21,
  },
});
