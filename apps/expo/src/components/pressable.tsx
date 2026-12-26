import { useRef, type ComponentProps } from 'react';
import { Pressable as RNPressable, type GestureResponderEvent } from 'react-native';
import { Pressable as RNGHPressable, type PressableProps as RNGHPressableProps } from 'react-native-gesture-handler';

import { hapticsPlayed, tapHaptic } from '@/utils/haptics';

type Haptic = {
  /** The light tick on press. Turn it off for what isn't a button: backdrops, areas that only catch touches. */
  haptic?: boolean;
};

type Touch = { nativeEvent: { pageX: number; pageY: number } };

/** How far a finger may travel and still count as a tap. */
const SLOP = 12;

/**
 * Calls the press handler, then ticks unless a haptic has played since the
 * finger went down. A swipe that starts on a button ends as a press too (a
 * Gesture Handler pan doesn't cancel it), so a finger that has travelled
 * stays silent.
 */
function useTick<E extends Touch>(haptic: boolean, onPressIn?: ((e: E) => void) | null, onPress?: ((e: E) => void) | null) {
  const down = useRef<{ played: number; x: number; y: number } | null>(null);
  return {
    onPressIn: (e: E) => {
      down.current = { played: hapticsPlayed(), x: e.nativeEvent.pageX, y: e.nativeEvent.pageY };
      onPressIn?.(e);
    },
    onPress: (e: E) => {
      // Nothing to go by when VoiceOver presses it: there was no finger.
      const from = down.current;
      const played = from?.played ?? hapticsPlayed();
      down.current = null;
      onPress?.(e);
      if (!haptic || hapticsPlayed() !== played) return;
      if (from && Math.hypot(e.nativeEvent.pageX - from.x, e.nativeEvent.pageY - from.y) > SLOP) return;
      tapHaptic();
    },
  };
}

export type PressableProps = ComponentProps<typeof RNPressable> & Haptic;

/** React Native's Pressable with a light tick on every press, whether or not the press does anything. */
export function Pressable({ haptic = true, onPressIn, onPress, ...rest }: PressableProps) {
  return <RNPressable {...rest} {...useTick<GestureResponderEvent>(haptic, onPressIn, onPress)} />;
}

type GestureEvent = Parameters<NonNullable<RNGHPressableProps['onPress']>>[0];

/** The same for Gesture Handler's Pressable, which is the one that works inside native sheets. */
export function GesturePressable({ haptic = true, onPressIn, onPress, ...rest }: RNGHPressableProps & Haptic) {
  return <RNGHPressable {...rest} {...useTick<GestureEvent>(haptic, onPressIn, onPress)} />;
}
