import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';

/** The iOS keyboard's own curve, for the times only its start and end are reported. */
const RISE = { mass: 1, stiffness: 676, damping: 52, overshootClamping: true } as const;

/** How far the keyboard is up, in points and from 0 to 1, frame by frame. */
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
        if (tracked.get()) height.set(e.height);
      },
    },
    [],
  );
  const progress = useDerivedValue(() => Math.min(1, Math.max(0, height.get() / full.get())));
  return { height, progress };
}
