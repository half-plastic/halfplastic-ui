import { useEffect, useImperativeHandle, type ReactNode, type Ref } from 'react';
import { Keyboard, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { interpolate, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { mr, PUSH } from './theme';

const EDGE = 24;
/** The bar every pushed screen has. The swipe starts below it, clear of the back button. */
const HEADER = 58;

/** Called from the gesture worklet, so a plain function (not the Keyboard module itself). */
function dismissKeyboard() {
  Keyboard.dismiss();
}

export type PushedHandle = { back: () => void };

/**
 * A screen pushed like a native stack screen: slides in from the right over
 * a dimmed copy of whatever's underneath, and goes back on an edge swipe or
 * `ref.back()`. `onPopped` fires once it's fully off screen.
 */
export function Pushed({ children, onPopped, ref }: { children: ReactNode; onPopped: () => void; ref?: Ref<PushedHandle> }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const p = useSharedValue(0);
  const dragStart = useSharedValue(0);

  useEffect(() => {
    p.set(withSpring(1, PUSH));
  }, [p]);

  useImperativeHandle(ref, () => ({
    back: () => {
      // Like a native pop: the keyboard goes down with the screen.
      Keyboard.dismiss();
      p.set(withSpring(0, PUSH, (done) => done && scheduleOnRN(onPopped)));
    },
  }));

  const edge = usePanGesture({
    activeOffsetX: 8,
    onActivate: () => {
      'worklet';
      scheduleOnRN(dismissKeyboard);
      dragStart.set(p.get());
    },
    onUpdate: (e) => {
      'worklet';
      p.set(Math.min(1, Math.max(0, dragStart.get() - e.translationX / width)));
    },
    onDeactivate: (e) => {
      'worklet';
      const goBack = e.velocityX > 500 || (e.velocityX > -200 && p.get() < 0.5);
      const velocity = -e.velocityX / width;
      p.set(
        goBack
          ? withSpring(0, { ...PUSH, velocity }, (done) => done && scheduleOnRN(onPopped))
          : withSpring(1, { ...PUSH, velocity }),
      );
    },
  });

  const dim = useAnimatedStyle(() => ({ opacity: p.get() * 0.55 }));
  const screen = useAnimatedStyle(() => ({
    transform: [{ translateX: (1 - p.get()) * width }],
    shadowOpacity: interpolate(p.get(), [0, 1], [0, 0.5]),
  }));

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dim]} />
      <Animated.View style={[StyleSheet.absoluteFill, styles.screen, screen]}>
        {children}
        <GestureDetector gesture={edge}>
          <View style={[styles.edge, { top: insets.top + HEADER }]} />
        </GestureDetector>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  dim: { backgroundColor: '#000' },
  screen: {
    backgroundColor: mr.bg,
    shadowColor: '#000',
    shadowRadius: 18,
    shadowOffset: { width: -4, height: 0 },
  },
  edge: { position: 'absolute', left: 0, bottom: 0, width: EDGE },
});
