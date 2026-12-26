import { useKeyboardHandler } from 'react-native-keyboard-controller';
import { useDerivedValue, useSharedValue, withSpring } from 'react-native-reanimated';

/**
 * The iOS keyboard's own motion, measured off a 30fps capture of it rising
 * (28% @33ms, 54% @67ms, 73% @100ms, 95% @200ms): a critically damped
 * spring with ω ≈ 26 rad/s fits every frame.
 */
const KEYBOARD_SPRING = { mass: 1, stiffness: 676, damping: 52, overshootClamping: true } as const;

/**
 * Keyboard height (points above the bottom) and 0→1 progress, on the UI thread.
 *
 * keyboard-controller usually reports the keyboard frame by frame (onMove),
 * but now and then it only reports the start and the end of a show. Used raw,
 * that makes the composer jump straight to the top. So the moment the
 * keyboard announces a move (onStart, which carries the destination and
 * duration) we start our own spring matched to the keyboard's motion; real per-frame
 * values take over whenever they arrive, and onEnd only snaps if we were
 * tracking frames.
 */
export function useKeyboardMotion() {
  const height = useSharedValue(0);
  const full = useSharedValue(336);
  const tracking = useSharedValue(false);
  const started = useSharedValue(false);

  useKeyboardHandler(
    {
      onStart: (e) => {
        'worklet';
        started.set(true);
        tracking.set(false);
        if (e.height > 0) full.set(e.height);
        height.set(withSpring(e.height, KEYBOARD_SPRING));
      },
      onMove: (e) => {
        'worklet';
        tracking.set(true);
        height.set(e.height);
      },
      onInteractive: (e) => {
        'worklet';
        tracking.set(true);
        height.set(e.height);
      },
      onEnd: (e) => {
        'worklet';
        if (e.height > 0) full.set(e.height);
        if (tracking.get()) {
          height.set(e.height);
        } else if (!started.get()) {
          // Never saw a start: glide there rather than teleport.
          height.set(withSpring(e.height, KEYBOARD_SPRING));
        }
        // else: our own onStart animation is already heading to e.height.
        started.set(false);
        tracking.set(false);
      },
    },
    [],
  );

  const progress = useDerivedValue(() => Math.min(1, Math.max(0, height.get() / full.get())));
  return { height, progress };
}
