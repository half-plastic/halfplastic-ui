import { useAnimatedReaction, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

/** Calls `start` once each time the clock passes `at`. */
export function useStart(clock: SharedValue<number>, at: number, start: () => void) {
  useAnimatedReaction(
    () => clock.value >= at,
    (now, before) => {
      if (now && !before) scheduleOnRN(start);
    },
  );
}
