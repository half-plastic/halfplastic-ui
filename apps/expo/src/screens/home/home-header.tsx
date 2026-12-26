import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { GitHubMark } from '@/components/github-mark';
import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Wordmark } from '@/components/wordmark';
import { demos } from '@/data/demos';
import { project } from '@/data/project';
import { openApp } from '@/screens/info/links';
import { colors, fonts } from '@/theme';
import { MAX_FONT_SCALE, SIDE, type HomeLayout } from './layout';

type HomeHeaderProps = { layout: HomeLayout; scrollY: SharedValue<number> };

/** The gallery's name, how much is in it, and the way to the settings. Lets the list under it take every other touch. */
export function HomeHeader({ layout, scrollY }: HomeHeaderProps) {
  const { stick } = layout;
  const { repo } = project;
  // Gone by the time it reaches the status bar, rather than cut off by it.
  const fade = useAnimatedStyle(() => ({
    opacity: Math.min(1, Math.max(0, 1.15 - scrollY.get() / (stick * 0.8))),
  }));

  return (
    <Animated.View pointerEvents="box-none" style={[{ height: layout.top + stick, paddingTop: layout.top + layout.titleTop }, fade]}>
      <View pointerEvents="box-none" style={[styles.titleRow, { height: layout.titleRow }]}>
        <Wordmark />
        <Pressable
          onPress={() => router.push('/settings')}
          accessibilityRole="button"
          accessibilityLabel="Settings"
          style={styles.settings}>
          <Icon sf="gearshape" ion="settings-outline" size={24} color={colors.text} />
        </Pressable>
      </View>
      <View pointerEvents="box-none" style={styles.countRow}>
        <Text pointerEvents="none" style={styles.count} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
          {demos.length} open-source animations
        </Text>
        {repo ? (
          <Pressable
            onPress={() => openApp(repo)}
            hitSlop={{ top: 8, bottom: 14, left: 8, right: 14 }}
            accessibilityRole="link"
            accessibilityLabel="The code on GitHub"
            style={({ pressed }) => [styles.github, pressed && styles.pressed]}>
            <GitHubMark size={19} color={colors.textSecondary} />
            <Icon sf="arrow.up.right" ion="open-outline" size={11} color={colors.textSecondary} weight="bold" />
          </Pressable>
        ) : null}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  titleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: SIDE,
    // The gear lines up with the margin, its touch target reaches past it.
    paddingRight: SIDE - 10,
  },
  settings: {
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  countRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: SIDE,
  },
  github: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  pressed: {
    opacity: 0.6,
  },
  count: {
    flexShrink: 1,
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
});
