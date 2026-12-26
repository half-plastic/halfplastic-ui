import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useSharedValue, withSpring } from 'react-native-reanimated';

/** The iOS keyboard's own curve, for the times only the start and end of a move are reported. */
const RISE = { mass: 1, stiffness: 676, damping: 52, overshootClamping: true } as const;

/** How far the keyboard is up, frame by frame. */
export function useKeyboard() {
  const height = useSharedValue(0);
  const tracked = useSharedValue(false);
  useKeyboardHandler(
    {
      onStart: (e) => {
        'worklet';
        tracked.set(false);
        height.set(withSpring(e.height, RISE));
      },
      onMove: (e) => {
        'worklet';
        tracked.set(true);
        height.set(e.height);
      },
      onInteractive: (e) => {
        'worklet';
        tracked.set(true);
        height.set(e.height);
      },
      onEnd: (e) => {
        'worklet';
        if (tracked.get()) height.set(e.height);
      },
    },
    [],
  );
  return height;
}
