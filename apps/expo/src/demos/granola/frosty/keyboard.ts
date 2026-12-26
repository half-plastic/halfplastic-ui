import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useSharedValue, withSpring } from 'react-native-reanimated';

/** The iOS keyboard's own curve, for the times only the start and end of a move are reported. */
const RISE = { mass: 1, stiffness: 676, damping: 52, overshootClamping: true } as const;

/** How far the keyboard is up, frame by frame, and how tall it is when it is. */
export function useKeyboard() {
  const height = useSharedValue(0);
  const full = useSharedValue(336);
  const tracked = useSharedValue(false);
  useKeyboardHandler(
    {
      onStart: (e) => {
        'worklet';
        tracked.set(false);
        if (e.height > 0) full.set(e.height);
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
        if (e.height > 0) full.set(e.height);
        if (tracked.get()) height.set(e.height);
      },
    },
    [],
  );
  return { height, full };
}
