import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Extrapolation,
  interpolate,
  ReduceMotion,
  useAnimatedReaction,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { SwipeHint } from '@/components/hint';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { DrawerMenu } from './drawer-menu';
import { HomeFeed } from './home-feed';
import {
  DRAWER_RATIO,
  DRAWER_SHIFT,
  DRAWER_SPRING,
  DRAWER_TIMING,
  FEED_DIM_OPACITY,
  FEED_EDGE_FADE,
  FEED_EDGE_WIDTH,
  x,
} from './theme';

/** A flick faster than this commits in its direction, whatever the distance. */
const FLICK_VELOCITY = 500;
/** Past the open position the feed only follows the finger this much. */
const OVERDRAG_RESISTANCE = 0.12;

/**
 * X drawer.
 *
 * The feed is one card with the screen's own corner radius, so at rest its
 * rounding sits exactly under the display's and nothing shows. Push it
 * aside and the corners appear, a gray layer dims it, and the menu — which
 * hardly moves — fades up from black underneath.
 *
 * One shared value (the feed's x offset) drives everything on the UI thread;
 * React doesn't re-render this screen while the drawer moves.
 */
export function XDrawerScreen() {
  const { width, height } = useWindowDimensions();
  const drawerWidth = Math.round(width * DRAWER_RATIO);

  const offset = useSharedValue(0);
  const dragOrigin = useSharedValue(0);
  const isOpen = useSharedValue(false);

  // Tapped: exponential ease-out, fastest at the very first frame.
  const animateTo = (open: boolean) => {
    'worklet';
    isOpen.set(open);
    offset.set(
      withTiming(open ? drawerWidth : 0, { ...DRAWER_TIMING, reduceMotion: ReduceMotion.System }),
    );
  };

  // Released: critically damped spring that keeps the finger's velocity.
  const releaseTo = (open: boolean, velocity: number) => {
    'worklet';
    isOpen.set(open);
    offset.set(
      withSpring(open ? drawerWidth : 0, {
        ...DRAWER_SPRING,
        velocity,
        reduceMotion: ReduceMotion.System,
      }),
    );
  };

  const close = () => {
    'worklet';
    animateTo(false);
  };

  const pan = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      'worklet';
      // Catch the drawer wherever it is, and subtract the slop the finger
      // travelled before activation so the feed doesn't jump.
      cancelAnimation(offset);
      dragOrigin.set(offset.get() - e.translationX);
    },
    onUpdate: (e) => {
      'worklet';
      const next = dragOrigin.get() + e.translationX;
      if (next > drawerWidth) {
        offset.set(drawerWidth + (next - drawerWidth) * OVERDRAG_RESISTANCE);
      } else {
        offset.set(Math.max(0, next));
      }
    },
    onDeactivate: (e) => {
      'worklet';
      const open =
        Math.abs(e.velocityX) > FLICK_VELOCITY ? e.velocityX > 0 : offset.get() > drawerWidth / 2;
      releaseTo(open, e.velocityX);
    },
  });

  const feedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: offset.get() }],
  }));

  const dimStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      offset.get(),
      [0, drawerWidth],
      [0, FEED_DIM_OPACITY],
      Extrapolation.CLAMP,
    ),
  }));

  const edgeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      offset.get(),
      [0, drawerWidth * FEED_EDGE_FADE],
      [0, 1],
      Extrapolation.CLAMP,
    ),
  }));

  // Fade the menu by fading a black sheet off it rather than animating the
  // menu's own opacity — one layer to blend instead of an offscreen group.
  const menuShadeStyle = useAnimatedStyle(() => ({
    opacity: interpolate(offset.get(), [0, drawerWidth], [1, 0], Extrapolation.CLAMP),
  }));

  const menuStyle = useAnimatedStyle(() => ({
    transform: [
      {
        translateX: interpolate(
          offset.get(),
          [0, drawerWidth],
          [-DRAWER_SHIFT, 0],
          Extrapolation.CLAMP,
        ),
      },
    ],
  }));

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <GestureDetector gesture={pan}>
        <View style={styles.root}>
          <Animated.View style={[StyleSheet.absoluteFill, menuStyle]}>
            <DrawerMenu width={drawerWidth} />
          </Animated.View>
          <Animated.View pointerEvents="none" style={[styles.menuShade, menuShadeStyle]} />

          <Animated.View style={[styles.feed, { borderRadius: DISPLAY_CORNER_RADIUS }, feedStyle]}>
            <HomeFeed onAvatarPress={() => animateTo(true)} />
            <Animated.View pointerEvents="none" style={[styles.dim, dimStyle]} />
            <CloseCatcher isOpen={isOpen} onClose={close} />
            <DrawerHint offset={offset} y={height * 0.52} />
          </Animated.View>

          {/* The edge line rides with the feed but sits outside its clipping
              mask — inside it, the mask shaves the line off along the curves. */}
          <Animated.View
            pointerEvents="none"
            style={[styles.edge, { borderRadius: DISPLAY_CORNER_RADIUS }, feedStyle, edgeStyle]}
          />
        </View>
      </GestureDetector>
    </View>
  );
}

/**
 * While open, a tap on the visible strip of feed closes the drawer. Lives in
 * its own component so flipping it on and off re-renders only this.
 */
function CloseCatcher({
  isOpen,
  onClose,
}: {
  isOpen: SharedValue<boolean>;
  /** A worklet — runs on the UI thread straight from the tap. */
  onClose: () => void;
}) {
  const [active, setActive] = useState(false);

  useAnimatedReaction(
    () => isOpen.get(),
    (open, prev) => {
      if (open !== prev) scheduleOnRN(setActive, open);
    },
  );

  const tap = useTapGesture({
    onActivate: () => {
      'worklet';
      onClose();
    },
  });

  if (!active) return null;
  return (
    <GestureDetector gesture={tap}>
      <View style={StyleSheet.absoluteFill} accessibilityLabel="Close menu" />
    </GestureDetector>
  );
}

/** Gone for good once the feed has moved. Its own component, so that nothing else renders for it. */
function DrawerHint({ offset, y }: { offset: SharedValue<number>; y: number }) {
  const [found, setFound] = useState(false);
  useAnimatedReaction(
    () => offset.get() > 0,
    (moved, before) => {
      if (moved && !before) scheduleOnRN(setFound, true);
    },
  );
  return <SwipeHint show={!found} on="dark" at={{ x: 74, y }} way="right" length={104} text="swipe right" />;
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: x.background,
  },
  menuShade: {
    ...StyleSheet.absoluteFill,
    backgroundColor: x.background,
  },
  feed: {
    flex: 1,
    overflow: 'hidden',
    borderCurve: 'continuous',
    backgroundColor: x.background,
  },
  dim: {
    ...StyleSheet.absoluteFill,
    backgroundColor: x.feedDim,
  },
  edge: {
    ...StyleSheet.absoluteFill,
    borderCurve: 'continuous',
    // Sides only, like the reference: no line across the top or bottom.
    // The stroke tapers to nothing around each corner.
    borderLeftWidth: FEED_EDGE_WIDTH,
    borderRightWidth: FEED_EDGE_WIDTH,
    borderColor: x.feedEdge,
  },
});
