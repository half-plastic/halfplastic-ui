import { StatusBar } from 'expo-status-bar';
import { useCallback, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { DrawerMenu } from './drawer-menu';
import { HomeFeed } from './home-feed';
import { DRAWER_PARALLAX, DRAWER_RATIO, DRAWER_SPRING, x } from './theme';

/** A flick faster than this commits in its direction, whatever the distance. */
const FLICK_VELOCITY = 500;
/** Past the open position the feed only follows the finger this much. */
const OVERDRAG_RESISTANCE = 0.12;

/**
 * X drawer.
 *
 * The feed is one card with the screen's own corner radius, so at rest its
 * rounding sits exactly under the display's and nothing shows. Pull it right
 * and the corners appear, a light wash settles over it, and the menu slides
 * in underneath from a little behind its final spot.
 *
 * One shared value — the feed's x offset — drives everything, on the UI thread.
 */
export function XDrawerScreen() {
  const { width } = useWindowDimensions();
  const drawerWidth = Math.round(width * DRAWER_RATIO);

  const offset = useSharedValue(0);
  const dragStart = useSharedValue(0);
  const [open, setOpen] = useState(false);

  const settle = useCallback(
    (toOpen: boolean, velocity = 0) => {
      'worklet';
      offset.set(
        withSpring(toOpen ? drawerWidth : 0, {
          ...DRAWER_SPRING,
          velocity,
          reduceMotion: ReduceMotion.System,
        }),
      );
      scheduleOnRN(setOpen, toOpen);
    },
    [drawerWidth, offset],
  );

  const pan = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-14, 14],
    onActivate: () => {
      'worklet';
      dragStart.set(offset.get());
    },
    onUpdate: (e) => {
      'worklet';
      const next = dragStart.get() + e.translationX;
      if (next > drawerWidth) {
        offset.set(drawerWidth + (next - drawerWidth) * OVERDRAG_RESISTANCE);
      } else {
        offset.set(Math.max(0, next));
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const toOpen =
        Math.abs(e.velocityX) > FLICK_VELOCITY ? e.velocityX > 0 : offset.get() > drawerWidth / 2;
      settle(toOpen, e.velocityX);
    },
  });

  // While open, a tap anywhere on the visible strip of feed closes it.
  const closeTap = useTapGesture({
    onActivate: () => {
      'worklet';
      settle(false);
    },
  });

  const feedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  const washStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), [0, drawerWidth], [0, 1], Extrapolation.CLAMP),
  }));

  const drawerStyle = useAnimatedStyle(() => {
    const progress = interpolate(offset.get(), [0, drawerWidth], [0, 1], Extrapolation.CLAMP);
    return {
      opacity: interpolate(progress, [0, 1], [0.25, 1]),
      transform: [{ translateX: (progress - 1) * drawerWidth * DRAWER_PARALLAX }],
    };
  });

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <GestureDetector gesture={pan}>
        <View style={styles.root}>
          <Animated.View style={[styles.drawer, drawerStyle]}>
            <DrawerMenu width={drawerWidth} />
          </Animated.View>

          <Animated.View style={[styles.feed, { borderRadius: DISPLAY_CORNER_RADIUS }, feedStyle]}>
            <HomeFeed onAvatarPress={() => settle(true)} />
            <Animated.View pointerEvents="none" style={[styles.wash, washStyle]} />
            {open ? (
              <GestureDetector gesture={closeTap}>
                <View style={StyleSheet.absoluteFill} accessibilityLabel="Close menu" />
              </GestureDetector>
            ) : null}
          </Animated.View>
        </View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: x.background,
  },
  drawer: {
    ...StyleSheet.absoluteFill,
  },
  feed: {
    flex: 1,
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: x.background,
  },
  wash: {
    ...StyleSheet.absoluteFill,
    backgroundColor: x.feedWash,
  },
});
