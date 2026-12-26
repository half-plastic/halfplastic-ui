import { router } from 'expo-router';
import { StyleSheet, useWindowDimensions } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { HOME_EDGE as EDGE, HOME_SIZE as SIZE, HOME_START } from './constants';
import { GlassHomeButton } from './glass-button';
import type { HomeOption } from './types';

const SNAP = { duration: 450, dampingRatio: 0.78 } as const;

type Props = {
  startAt?: number;
  options?: HomeOption[];
  /** A finger has started to drag it. */
  onDrag?: () => void;
  /** It is about to go home. */
  onHome?: () => void;
};

function goHome() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function snapHaptic() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * The way out of a full-screen demo. Sits above everything, can be dragged
 * out of the way, and snaps to the nearest side so it never parks on content.
 * `startAt` is how far down the screen it starts, from 0 to 1. Holding it
 * offers going home and whatever `options` add.
 *
 * The tap and its press feedback belong to the button itself (native liquid
 * glass on iOS 26+); this wrapper only adds the drag. Once the pan activates
 * it cancels the button's touch, so a drag never also counts as a tap.
 */
export function FloatingHomeButton({ startAt = HOME_START, options = [], onDrag, onHome }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const minY = insets.top + EDGE;
  const maxY = height - insets.bottom - SIZE - EDGE;
  const leftX = EDGE;
  const rightX = width - SIZE - EDGE;

  const x = useSharedValue(rightX);
  const y = useSharedValue(height * startAt);
  const originX = useSharedValue(0);
  const originY = useSharedValue(0);
  const lift = useSharedValue(1);

  const leave = () => {
    onHome?.();
    goHome();
  };

  const pan = usePanGesture({
    minDistance: 6,
    onActivate: (e) => {
      'worklet';
      originX.set(x.get() - e.translationX);
      originY.set(y.get() - e.translationY);
      lift.set(withTiming(1.1, { duration: 160 }));
      if (onDrag) scheduleOnRN(onDrag);
    },
    onUpdate: (e) => {
      'worklet';
      x.set(originX.get() + e.translationX);
      y.set(originY.get() + e.translationY);
    },
    onDeactivate: (e) => {
      'worklet';
      // Project where a flick was heading, then pick the side it lands on.
      const projectedX = x.get() + e.velocityX * 0.2;
      const targetX = projectedX + SIZE / 2 < width / 2 ? leftX : rightX;
      const projectedY = y.get() + e.velocityY * 0.1;
      const targetY = Math.min(maxY, Math.max(minY, projectedY));
      x.set(withSpring(targetX, { ...SNAP, velocity: e.velocityX }));
      y.set(withSpring(targetY, { ...SNAP, velocity: e.velocityY }));
      lift.set(withTiming(1, { duration: 220 }));
      scheduleOnRN(snapHaptic);
    },
  });

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: x.get() }, { translateY: y.get() }, { scale: lift.get() }],
  }));

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={[styles.container, animatedStyle]}>
        <GlassHomeButton size={SIZE} onPress={leave} options={[{ label: 'Go home', sf: 'house', onPress: leave }, ...options]} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: SIZE,
    height: SIZE,
    zIndex: 1000,
  },
});
