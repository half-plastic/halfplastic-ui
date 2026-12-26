import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { MaskedView } from './masked';
import { al, PROMPTS } from './theme';

const DOTS = ['#F5F3EF', '#E8603C', '#6CBF4B', '#EBD32E'];

/** Four overlapping dots that jostle while Alma listens. */
function Listening({ beat }: { beat: SharedValue<number> }) {
  return (
    <View style={styles.dots}>
      {DOTS.map((color, i) => (
        <Dot key={color} color={color} index={i} beat={beat} />
      ))}
    </View>
  );
}

function Dot({ color, index, beat }: { color: string; index: number; beat: SharedValue<number> }) {
  const style = useAnimatedStyle(() => {
    const t = beat.get() * Math.PI * 2;
    return {
      transform: [
        { translateX: Math.sin(t * 2 + index * 1.7) * 2.2 },
        { translateY: Math.sin(t * 3 + index * 2.3) * 1.6 },
        { scale: 1 + Math.sin(t * 4 + index) * 0.09 },
      ],
    };
  });
  return <Animated.View style={[styles.dot, { backgroundColor: color, zIndex: index }, style]} />;
}

/** One line of suggestions, sliding left for ever. The list is laid out twice so it can wrap. */
function Ticker({ row, speed, active }: { row: number; speed: number; active: boolean }) {
  const [span, setSpan] = useState(0);
  const x = useSharedValue(0);

  useEffect(() => {
    if (!active || span === 0) return;
    x.set(0);
    x.set(withRepeat(withTiming(-span, { duration: (span / speed) * 1000, easing: Easing.linear }), -1));
    return () => cancelAnimation(x);
  }, [active, span, speed, x]);

  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  const items = PROMPTS[row];

  return (
    <View style={styles.ticker}>
      <Animated.View style={[styles.tickerRow, style]}>
        {[0, 1].map((copy) => (
          <View key={copy} style={styles.tickerRow} onLayout={copy === 0 ? (e) => setSpan(e.nativeEvent.layout.width) : undefined}>
            {items.map((p) => (
              <View key={p.text} style={styles.prompt}>
                <Text style={styles.promptEmoji}>{p.emoji}</Text>
                <Text style={styles.promptText}>{p.text}</Text>
              </View>
            ))}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

type Props = {
  /** 0 → 1 as voice takes over the screen. */
  shown: SharedValue<number>;
  active: boolean;
  /** Screen y of the listening dots. */
  centre: number;
};

/** Voice mode: Alma is listening, and suggests a few things you might say. */
export function Voice({ shown, active, centre }: Props) {
  const beat = useSharedValue(0);
  useEffect(() => {
    if (!active) return;
    beat.set(0);
    beat.set(withRepeat(withTiming(1, { duration: 2600, easing: Easing.linear }), -1));
    return () => cancelAnimation(beat);
  }, [active, beat]);

  const style = useAnimatedStyle(() => ({
    opacity: shown.get(),
    transform: [{ scale: 0.94 + 0.06 * shown.get() }],
  }));

  return (
    <Animated.View style={[StyleSheet.absoluteFill, style]} pointerEvents="none">
      <View style={[styles.listening, { top: centre - 10 }]}>
        <Listening beat={beat} />
      </View>
      <Text style={[styles.hint, { top: centre + 56 }]}>Try saying...</Text>
      {/* The suggestions fade out towards both edges of the screen. */}
      <MaskedView
        style={[styles.tickers, { top: centre + 98 }]}
        maskElement={
          <LinearGradient
            colors={['transparent', '#000', '#000', 'transparent']}
            locations={[0, 0.07, 0.93, 1]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={StyleSheet.absoluteFill}
          />
        }>
        <Ticker row={0} speed={24} active={active} />
        <Ticker row={1} speed={17} active={active} />
        <Ticker row={2} speed={21} active={active} />
      </MaskedView>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  listening: {
    position: 'absolute',
    alignSelf: 'center',
  },
  dots: {
    flexDirection: 'row',
  },
  dot: {
    width: 19,
    height: 19,
    borderRadius: 9.5,
    marginHorizontal: -3.5,
  },
  hint: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: al.ink,
    fontSize: 12.5,
    fontWeight: '700',
  },
  tickers: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 160,
  },
  ticker: {
    height: 53,
    justifyContent: 'center',
    overflow: 'hidden',
  },
  tickerRow: {
    flexDirection: 'row',
  },
  prompt: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginRight: 38,
  },
  promptEmoji: {
    fontSize: 13,
  },
  promptText: {
    color: '#2C2A27',
    fontSize: 13.5,
    fontWeight: '500',
  },
});
