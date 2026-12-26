import { useEffect, useState, type ReactNode } from 'react';
import { StyleSheet } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { POP, POP_OUT, SCRIM_IN, t } from './theme';
import { useKeyboardHeight } from './ui';

/**
 * Overlay with a dim and a card that pops in.
 *
 * - `center`: the card sits in the middle of whatever the keyboard leaves
 *   free (the "can't find the mail?" card stays above the number pad).
 * - `bottom`: the card floats near the bottom edge (the help sheet).
 * - `attached`: a sheet flush with the bottom and sides (danger zone).
 *
 * The card grows from 30% out of `fromY` points away, with a little
 * overshoot, then fades out fast on dismiss. It stays mounted until the exit
 * finishes so the outro always plays.
 */
export function Popup({
  visible,
  onDismiss,
  children,
  placement = 'center',
  fromY = 0,
  fromScale = 0.3,
}: {
  visible: boolean;
  onDismiss: () => void;
  children: ReactNode;
  placement?: 'center' | 'bottom' | 'attached';
  fromY?: number;
  fromScale?: number;
}) {
  const [mounted, setMounted] = useState(visible);
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const scrim = useSharedValue(0);
  const card = useSharedValue(0);
  const fade = useSharedValue(0);

  if (visible && !mounted) setMounted(true);

  useEffect(() => {
    if (visible) {
      scrim.set(withTiming(1, SCRIM_IN));
      fade.set(withTiming(1, { duration: 120 }));
      card.set(withSpring(1, POP));
    } else {
      scrim.set(withTiming(0, POP_OUT));
      card.set(withTiming(0.86, POP_OUT));
      fade.set(
        withTiming(0, POP_OUT, (finished) => {
          if (finished) scheduleOnRN(setMounted, false);
        }),
      );
    }
  }, [visible, scrim, card, fade]);

  const scrimStyle = useAnimatedStyle(() => ({ opacity: scrim.get() }));
  const frame = useAnimatedStyle(() => ({
    paddingBottom:
      placement === 'bottom'
        ? Math.max(insets.bottom + 8, keyboard.get() + 12)
        : placement === 'attached'
          ? 0
          : keyboard.get(),
  }));
  const cardStyle = useAnimatedStyle(() => {
    const p = card.get();
    return {
      opacity: fade.get(),
      transform: [
        { translateY: interpolate(p, [0, 1], [fromY, 0]) },
        { scale: interpolate(p, [0, 1], [fromScale, 1]) },
      ],
    };
  });

  if (!mounted) return null;

  return (
    <Animated.View style={StyleSheet.absoluteFill} pointerEvents={visible ? 'auto' : 'none'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.scrim, scrimStyle]}>
        <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={onDismiss} />
      </Animated.View>
      <Animated.View
        pointerEvents="box-none"
        style={[StyleSheet.absoluteFill, FRAME[placement], frame]}>
        <Animated.View
          style={[
            CARD[placement],
            placement === 'attached' && { paddingBottom: insets.bottom + 10 },
            cardStyle,
          ]}>
          {children}
        </Animated.View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  bottom: {
    justifyContent: 'flex-end',
    paddingHorizontal: 14,
  },
  scrim: {
    backgroundColor: t.scrim,
  },
  card: {
    width: 294,
    borderRadius: 30,
    borderCurve: 'continuous',
    backgroundColor: t.card,
    paddingHorizontal: 27,
    paddingTop: 30,
    paddingBottom: 14,
    alignItems: 'center',
  },
  attachedFrame: {
    justifyContent: 'flex-end',
  },
  attached: {
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderCurve: 'continuous',
    backgroundColor: t.sheet,
    paddingTop: 26,
    paddingHorizontal: 40,
    alignItems: 'center',
  },
  sheet: {
    borderRadius: 40,
    borderCurve: 'continuous',
    backgroundColor: t.sheet,
    paddingTop: 34,
    paddingBottom: 26,
    paddingHorizontal: 24,
    alignItems: 'center',
  },
});

const FRAME = { center: styles.center, bottom: styles.bottom, attached: styles.attachedFrame };
const CARD = { center: styles.card, bottom: styles.sheet, attached: styles.attached };
