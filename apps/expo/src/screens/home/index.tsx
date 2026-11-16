import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  cubicBezier,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { demos, type Demo } from '@/data/demos';
import { colors, spacing } from '@/theme';
import { BOTTOM_BAR_HEIGHT, BottomBar } from './bottom-bar';
import { DemoCard } from './demo-card';
import { HomeHeader } from './home-header';

const SIDE_MARGIN = 20;
const SCROLL_TOP_THRESHOLD = 400;
const EASE_OUT = cubicBezier(0.23, 1, 0.32, 1);

/**
 * TEMPORARY layout aid: repeat the demo list this many times so the page can
 * be judged with several cards. Set to 1 (or delete) once there are real demos.
 */
const LAYOUT_PREVIEW_REPEAT = 3;
const listItems: Demo[] = Array.from({ length: LAYOUT_PREVIEW_REPEAT }, () => demos).flat();

export function Home() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardWidth = width - SIDE_MARGIN * 2;

  const listRef = useAnimatedRef<Animated.FlatList<Demo>>();
  const scrollY = useSharedValue(0);
  const [showScrollTop, setShowScrollTop] = useState(false);

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  // Cross the threshold → one React update, not one per frame.
  useAnimatedReaction(
    () => scrollY.get() > SCROLL_TOP_THRESHOLD,
    (past, prev) => {
      if (past !== prev) scheduleOnRN(setShowScrollTop, past);
    },
  );

  const bottomInset = BOTTOM_BAR_HEIGHT + insets.bottom;

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <HomeHeader count={demos.length} />

      <Animated.FlatList
        ref={listRef}
        data={listItems}
        keyExtractor={(d, i) => `${d.slug}-${i}`}
        renderItem={({ item, index }) => <DemoCard demo={item} width={cardWidth} index={index} />}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentContainerStyle={{ paddingBottom: bottomInset + spacing.xxl }}
        showsVerticalScrollIndicator={false}
      />

      <Animated.View
        pointerEvents={showScrollTop ? 'auto' : 'none'}
        style={[
          styles.scrollTop,
          {
            bottom: bottomInset + spacing.md,
            opacity: showScrollTop ? 1 : 0,
            transform: [{ scale: showScrollTop ? 1 : 0.9 }],
            transitionProperty: ['opacity', 'transform'],
            transitionDuration: 200,
            transitionTimingFunction: EASE_OUT,
          },
        ]}>
        <PressableScale
          onPress={() => listRef.current?.scrollToOffset({ offset: 0, animated: true })}
          accessibilityRole="button"
          accessibilityLabel="Scroll to top">
          <GlassSurface style={styles.scrollTopButton} interactive>
            <Icon sf="arrow.up" ion="arrow-up" size={24} color={colors.text} weight="semibold" />
          </GlassSurface>
        </PressableScale>
      </Animated.View>

      <BottomBar />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollTop: {
    position: 'absolute',
    right: SIDE_MARGIN,
  },
  scrollTopButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
});
