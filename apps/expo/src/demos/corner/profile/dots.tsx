import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { co } from '../theme';

const STEP = 10.15;
const BIG = 6;
const SMALL = 4;

type Props = {
  count: number;
  /** The page in view. It changes hands at once, as the page crosses the middle. */
  at: SharedValue<number>;
  /** The first of the three dots drawn large. It slides along once the page has come to rest. */
  first: SharedValue<number>;
};

/** Three large dots and a small one at either end where there is more to come. */
export function Dots({ count, at, first }: Props) {
  if (count < 2) return <View style={styles.row} />;
  return (
    <View style={styles.row} pointerEvents="none">
      {Array.from({ length: count }, (_, i) => (
        <Dot key={i} i={i} at={at} first={first} />
      ))}
    </View>
  );
}

function Dot({ i, at, first }: { i: number } & Omit<Props, 'count'>) {
  const style = useAnimatedStyle(() => {
    const f = first.get();
    // How far outside the three this one is: 0 is large, 1 is small, 2 is gone.
    const out = Math.min(2, Math.max(0, f - i, i - f - 2));
    const size = out <= 1 ? 1 + (SMALL / BIG - 1) * out : (SMALL / BIG) * (2 - out);
    return {
      backgroundColor: at.get() === i ? '#232124' : '#A5A3A7',
      transform: [{ translateX: (i - Math.max(0, f - 1)) * STEP }, { scale: size }],
    };
  });
  return <Animated.View style={[styles.dot, style]} />;
}

/** Where the three large dots should start so that `at` is one of them. */
export function firstFor(at: number, first: number, count: number) {
  'worklet';
  return Math.min(Math.max(first, at - 2, 0), at, Math.max(0, count - 3));
}

const styles = StyleSheet.create({
  row: { width: STEP * 5, height: BIG },
  dot: { position: 'absolute', left: 0, top: 0, width: BIG, height: BIG, borderRadius: BIG / 2, backgroundColor: co.hint },
});
