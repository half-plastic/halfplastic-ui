import { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';

import { font, type Word } from './theme';

/** A stable number in 0..1 for a letter, so a word always scatters the same way. */
function scatter(text: string, i: number, salt: number) {
  let h = salt * 374761393 + i * 668265263;
  for (let k = 0; k < text.length; k++) h = (h ^ text.charCodeAt(k)) * 16777619;
  return ((h >>> 0) % 1000) / 1000;
}

/**
 * One letter. It lands knocked askew (tilted, off its line, a little big) and
 * springs upright, so a word arriving looks like it was thrown onto the page.
 */
function Letter({ ch, color, size, turn, lift }: { ch: string; color: string; size: number; turn: number; lift: number }) {
  const off = useSharedValue(1);
  useEffect(() => {
    off.set(withSpring(0, { duration: 520, dampingRatio: 0.42 }));
  }, [off]);
  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: lift * off.get() },
      { rotate: `${turn * off.get()}deg` },
      { scale: 1 + 0.12 * off.get() },
    ],
  }));
  return (
    <Animated.Text style={[styles.letter, { color, fontSize: size, lineHeight: size * 1.16 }, style]}>
      {ch === ' ' ? ' ' : ch}
    </Animated.Text>
  );
}

type Props = {
  word: Word;
  size: number;
  /** Fixed colour instead of the word's own (the grey copy inside the card). */
  tint?: string;
  /** Skip the landing: letters are simply there. */
  still?: boolean;
};

/** A word (or two lines of words) set letter by letter. Remount it to replay the landing. */
export function Wobble({ word, size, tint, still }: Props) {
  return (
    <View style={styles.block}>
      {word.text.split('\n').map((line, row) => (
        <View key={row} style={styles.line}>
          {Array.from(line).map((ch, i) =>
            still ? (
              <Animated.Text key={i} style={[styles.letter, { color: tint ?? word.color, fontSize: size, lineHeight: size * 1.16 }]}>
                {ch === ' ' ? ' ' : ch}
              </Animated.Text>
            ) : (
              <Letter
                key={i}
                ch={ch}
                color={tint ?? word.color}
                size={size}
                turn={(scatter(line, i, 1) - 0.5) * 56}
                lift={(scatter(line, i, 2) - 0.5) * size * 0.7}
              />
            ),
          )}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  block: {
    alignItems: 'center',
  },
  line: {
    flexDirection: 'row',
  },
  letter: {
    fontFamily: font.display,
  },
});
