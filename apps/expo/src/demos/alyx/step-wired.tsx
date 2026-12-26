import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { Mascot } from './characters';
import { clamp, smooth } from './theme';

const LINE = 'Try it now! Say, “Hey Siri, check today’s caffeine in Alyx.”';
/** Letters in flight at any moment: the tail of the sentence is always still landing. */
const TAIL = 7;
/** Each word with the place of its first letter in the sentence. */
const WORDS = LINE.split(' ').map((text, i, all) => ({ text, from: all.slice(0, i).join(' ').length + (i > 0 ? 1 : 0) }));

/** The cup tips in, thinks of something, and says it a letter at a time. */
export function StepWired() {
  const cup = useSharedValue(0);
  const sway = useSharedValue(0);
  const bubble = useSharedValue(0);
  const typed = useSharedValue(0);

  useEffect(() => {
    cup.set(withDelay(260, withSpring(1, smooth(620, 0.32))));
    sway.set(withDelay(900, withRepeat(withSequence(withTiming(1, { duration: 1700, easing: Easing.inOut(Easing.sin) }), withTiming(0, { duration: 1700, easing: Easing.inOut(Easing.sin) })), -1)));
    bubble.set(withDelay(480, withSpring(1, smooth(560, 0.16))));
    typed.set(withDelay(900, withTiming(1, { duration: LINE.length * 42, easing: Easing.linear })));
  }, [bubble, cup, sway, typed]);

  const cupStyle = useAnimatedStyle(() => ({
    opacity: clamp(cup.get() * 2, 0, 1),
    transform: [
      { translateY: 18 * (1 - cup.get()) - 3 * sway.get() },
      { scale: 0.62 + 0.38 * cup.get() },
      { rotate: `${-22 + 34 * cup.get() - 5 * sway.get()}deg` },
    ],
  }));
  const bubbleStyle = useAnimatedStyle(() => ({
    opacity: clamp(bubble.get() * 1.3 - 0.1, 0, 1),
    transform: [{ translateY: 14 * (1 - bubble.get()) - 2.5 * sway.get() }, { rotate: `${-2.6 + 0.8 * sway.get()}deg` }, { scale: 0.86 + 0.14 * bubble.get() }],
  }));

  return (
    <View style={styles.root}>
      <Animated.View style={[styles.bubble, bubbleStyle]} accessible accessibilityLabel={LINE}>
        <View style={styles.words}>
          {WORDS.map((w) => (
            <View key={w.from} style={styles.word}>
              {w.text.split('').map((c, j) => (
                <Letter key={j} index={w.from + j} typed={typed}>
                  {c}
                </Letter>
              ))}
            </View>
          ))}
        </View>
      </Animated.View>
      {[0, 1, 2].map((i) => (
        <Thought key={i} index={i} />
      ))}
      <Animated.View style={[styles.cup, cupStyle]}>
        <Mascot size={96} />
      </Animated.View>
    </View>
  );
}

function Letter({ children, index, typed }: { children: string; index: number; typed: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = clamp((typed.get() * (LINE.length + TAIL) - index) / TAIL, 0, 1);
    const k = 1 - (1 - t) * (1 - t);
    return { opacity: k, transform: [{ translateY: 7 * (1 - k) }, { scale: 0.6 + 0.4 * k }] };
  });
  return <Animated.Text style={[styles.letter, style]}>{children}</Animated.Text>;
}

/** The trail of little circles between the cup and what it is saying. */
function Thought({ index }: { index: number }) {
  const pop = useSharedValue(0);
  useEffect(() => {
    pop.set(withDelay(360 + (2 - index) * 90, withSpring(1, smooth(420, 0.35))));
  }, [index, pop]);
  const style = useAnimatedStyle(() => ({ opacity: clamp(pop.get() * 2, 0, 1), transform: [{ scale: Math.max(0.001, pop.get()) }] }));
  const size = 15 - index * 3;
  return <Animated.View style={[styles.thought, { width: size, height: size, left: 143 + index * 9.5, top: 268 + index * 23 }, style]} />;
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: '50%', marginLeft: -201, width: 402, top: 0, bottom: 0 },
  bubble: {
    position: 'absolute',
    left: 41,
    top: 168,
    width: 262,
    height: 92,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(244,243,248,0.94)',
    boxShadow: '0 8px 22px rgba(70,60,90,0.09)',
    paddingHorizontal: 21,
    paddingTop: 11,
  },
  words: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 4.4 },
  word: { flexDirection: 'row' },
  letter: { color: '#77767C', fontSize: 16.5, lineHeight: 23, fontWeight: '600', letterSpacing: -0.2 },
  thought: { position: 'absolute', borderRadius: 10, backgroundColor: '#F6F5FA', boxShadow: '0 4px 10px rgba(70,60,90,0.16)' },
  cup: { position: 'absolute', left: 192, top: 288 },
});
