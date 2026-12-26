import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

interface Float {
  id: number;
  emoji: string;
  x: number;
}

/** Few enough to stay cheap however fast somebody taps. */
const MOST = 18;

/** Different every time, without asking for a random number while rendering. */
const vary = (id: number, step: number) => ((id * step) % 1) * 2 - 1;

function Rising({ id, emoji, x, onGone }: Float & { onGone: (id: number) => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withTiming(1, { duration: 1900 + 350 * vary(id, 0.618), easing: Easing.out(Easing.quad) }, (done) => done && scheduleOnRN(onGone, id)));
  }, [id, onGone, t]);
  const lean = vary(id, 0.755);
  const style = useAnimatedStyle(() => {
    const k = t.get();
    return {
      opacity: interpolate(k, [0, 0.06, 0.55, 1], [0, 1, 1, 0]),
      transform: [
        { translateX: lean * 26 * k + Math.sin(k * 7 + lean * 3) * 7 * k },
        { translateY: -210 * k },
        { rotate: `${lean * 16 * k}deg` },
        { scale: interpolate(k, [0, 0.12, 0.24, 1], [0.8, 1.55, 1.3, 1.15]) },
      ],
    };
  });
  return <Animated.Text style={[styles.emoji, { left: x - 17 }, style]}>{emoji}</Animated.Text>;
}

/** Emoji on their way up from the message field. */
export function useFloats() {
  const [floats, setFloats] = useState<Float[]>([]);
  const next = useRef(1);
  const float = useCallback((emoji: string, x: number) => {
    const id = next.current++;
    setFloats((was) => [...was, { id, emoji, x }].slice(-MOST));
  }, []);
  const gone = useCallback((id: number) => setFloats((was) => was.filter((f) => f.id !== id)), []);
  const layer = (
    <View style={styles.layer} pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {floats.map((f) => (
        <Rising key={f.id} {...f} onGone={gone} />
      ))}
    </View>
  );
  return { float, layer };
}

const styles = StyleSheet.create({
  layer: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 0 },
  emoji: { position: 'absolute', bottom: 13, width: 34, textAlign: 'center', fontSize: 16.8, lineHeight: 26 },
});
