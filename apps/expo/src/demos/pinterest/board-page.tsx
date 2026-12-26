import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useImperativeHandle, type Ref } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  scrollTo,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { T } from './bits';
import type { Board } from './data';
import { Masonry } from './pin-card';
import { COVER_H, MARGIN, pn, RADIUS, ROW_H, STRIP_H } from './theme';
import { useGrid } from './use-grid';

/** On "All": let go further down than this and the wordmark leaves. */
const HIDE_AT = 50;
/** It is back once you're this close to the top. */
const SHOW_AT = 24;
/** Still holding on, it waits longer. */
const HIDE_HELD_AT = 220;
export const FOLD = { duration: 260 } as const;

export type PageHandle = { toTop: () => void };

type Props = {
  board: Board;
  /** 1 with the wordmark row above the tabs, 0 with only the tabs. */
  reveal: SharedValue<number>;
  /** Whether "All" is near enough its top to have the wordmark showing. */
  allAtTop: SharedValue<boolean>;
  ref?: Ref<PageHandle>;
};

/**
 * One tab. "All" starts under the wordmark and the tabs; a board starts with
 * its cover, which runs up behind the tabs. Each page brings its own black
 * band for the tabs to sit on, so in a swipe the tabs change background
 * exactly where the pages meet.
 */
export const BoardPage = memo(function BoardPage({ board, reveal, allAtTop, ref }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const strip = insets.top + STRIP_H;
  const grid = useGrid(board.pins, W, strip);
  const { scroller, scrollY, gridY, maxScroll } = grid;
  const isAll = !board.cover;
  const start = isAll ? strip + ROW_H : insets.top + COVER_H;
  const held = useSharedValue(false);

  useImperativeHandle(ref, () => ({
    toTop: () =>
      scheduleOnUI(() => {
        'worklet';
        scrollTo(scroller, 0, 0, true);
      }),
  }));

  const fold = (y: number, last: number) => {
    'worklet';
    if (!isAll) return;
    const at = allAtTop.get();
    if (at && y > (held.get() ? HIDE_HELD_AT : HIDE_AT)) {
      allAtTop.set(false);
      reveal.set(withTiming(0, FOLD));
    } else if (!at && y < SHOW_AT && y <= last) {
      allAtTop.set(true);
      reveal.set(withTiming(1, FOLD));
    }
  };
  const onScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      held.set(true);
    },
    onEndDrag: (e) => {
      held.set(false);
      fold(e.contentOffset.y, e.contentOffset.y);
    },
    onScroll: (e) => {
      const y = e.contentOffset.y;
      fold(y, scrollY.get());
      scrollY.set(y);
    },
  });

  const bandStyle = useAnimatedStyle(() =>
    isAll
      ? { height: strip + ROW_H * reveal.get() }
      : { opacity: interpolate(scrollY.get(), [start - strip, start - strip + 130], [0, 1], 'clamp') },
  );
  // Pulled past the top there's a ball in the gap, as big as the pull.
  const ballStyle = useAnimatedStyle(() => {
    const pull = Math.max(0, -scrollY.get());
    // Half-way down the gap, but on a board never behind the Dynamic Island.
    const middle = isAll ? start + pull / 2 : Math.max(pull / 2, Math.min(pull - 12, insets.top - 2));
    return {
      opacity: interpolate(pull, [8, 40], [0, 1], 'clamp'),
      transform: [
        { translateY: middle - 9 },
        { rotate: `${pull * 4}deg` },
        { scale: interpolate(pull, [0, 70, 160], [0.1, 1, 1.25], 'clamp') },
      ],
    };
  });

  return (
    <View style={{ width: W, height: H }}>
      <Animated.View pointerEvents="none" style={[styles.ball, ballStyle]}>
        <LinearGradient
          colors={[board.ball[0], board.ball[0], board.ball[1], board.ball[1], board.ball[0], board.ball[0]]}
          locations={[0, 0.34, 0.34, 0.66, 0.66, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        scrollsToTop={false}
        onContentSizeChange={(_, h) => maxScroll.set(Math.max(0, h - H))}
        contentContainerStyle={{ paddingBottom: insets.bottom + 90 }}>
        {board.cover ? (
          <View style={{ height: start }}>
            <Image source={board.cover} style={[styles.cover, { height: start + RADIUS }]} contentFit="cover" />
            <LinearGradient
              colors={['rgba(0,0,0,0.42)', 'rgba(0,0,0,0.24)', 'rgba(0,0,0,0.5)']}
              locations={[0, 0.5, 1]}
              style={[styles.cover, { height: start + RADIUS }]}
            />
            <View style={styles.title}>
              <View style={styles.names}>
                <T size={13} weight="semibold">
                  More ideas for
                </T>
                <T size={38} weight="bold" numberOfLines={1} adjustsFontSizeToFit style={styles.name}>
                  {board.name}
                </T>
              </View>
              <Pressable style={styles.view} accessibilityRole="button" accessibilityLabel="View board">
                <T size={14.6} weight="medium" color="#000000">
                  View board
                </T>
              </Pressable>
            </View>
          </View>
        ) : (
          <View style={{ height: start }} />
        )}
        <View
          onLayout={(e) => gridY.set(e.nativeEvent.layout.y + (isAll ? 0 : MARGIN))}
          style={!isAll && styles.sheet}>
          <Masonry placed={grid.placed} height={grid.height} onOpen={grid.open} />
        </View>
      </Animated.ScrollView>

      <Animated.View pointerEvents="none" style={[styles.band, { height: strip }, bandStyle]} />
    </View>
  );
});

const styles = StyleSheet.create({
  ball: { position: 'absolute', top: 0, alignSelf: 'center', width: 18, height: 18, borderRadius: 9, overflow: 'hidden' },
  cover: { position: 'absolute', left: 0, right: 0, top: 0 },
  title: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 11,
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  names: { flex: 1 },
  name: { letterSpacing: -0.4, lineHeight: 47, marginBottom: -3 },
  view: {
    height: 36,
    width: 98,
    borderRadius: 14,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: pn.text,
  },
  sheet: {
    paddingTop: MARGIN,
    backgroundColor: pn.bg,
    borderTopLeftRadius: RADIUS + MARGIN,
    borderTopRightRadius: RADIUS + MARGIN,
    borderCurve: 'continuous',
  },
  band: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: pn.bg },
});
