import { useVideoPlayer, VideoView } from 'expo-video';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { LETTER } from './data';
import { ki } from './theme';
import { Wordmark } from './wordmark';

/** Milliseconds from one word to the next, and how long each takes to come up. */
const STEP = 80;
const RISE = 390;
const START = 500;

/** Each paragraph with the number of its first word. */
const PARAGRAPHS = LETTER.map((words, i) => ({
  words,
  from: LETTER.slice(0, i).reduce((sum, p) => sum + p.length, 0),
}));
const LAST = LETTER.reduce((sum, p) => sum + p.length, 0);
const END = LAST * STEP + RISE;

/** One word, lit by the clock the whole letter shares. */
function Word({ text, at, clock }: { text: string; at: number; clock: SharedValue<number> }) {
  const lit = useAnimatedStyle(() => {
    const t = Math.min(1, Math.max(0, (clock.get() - at * 80) / 390));
    return { opacity: t * t * (3 - 2 * t) };
  });
  return <Animated.Text style={[styles.word, lit]}>{text}</Animated.Text>;
}

/** Dim footage of somebody pouring, a letter that comes up word by word over it, and the way on. */
export function Letter({ playing, onContinue }: { playing: boolean; onContinue: () => void }) {
  const insets = useSafeAreaInsets();
  const foot = Math.max(insets.bottom - 16, 16);
  const clock = useSharedValue(0);
  const [held, setHeld] = useState(false);

  useEffect(() => {
    clock.set(withDelay(START, withTiming(END, { duration: END, easing: Easing.linear })));
  }, [clock]);

  const player = useVideoPlayer(require('@/assets/kissaten/pour.mp4'), (p) => {
    p.loop = true;
    p.muted = true;
    p.audioMixingMode = 'mixWithOthers';
    p.play();
  });
  useEffect(() => {
    if (playing) player.play();
    else player.pause();
  }, [player, playing]);

  return (
    <View style={styles.night}>
      <View style={styles.footage} pointerEvents="none">
        <VideoView player={player} style={StyleSheet.absoluteFill} contentFit="cover" nativeControls={false} allowsPictureInPicture={false} />
        <LinearGradient
          colors={['rgba(0,0,0,0.76)', 'rgba(0,0,0,0.79)', 'rgba(0,0,0,0.86)', 'rgba(0,0,0,0.95)', '#000000']}
          locations={[0, 0.45, 0.7, 0.86, 1]}
          style={StyleSheet.absoluteFill}
        />
      </View>
      <Wordmark color="#F4F4F0" />
      {/* A tap anywhere brings up the rest of the letter. */}
      <Pressable
        haptic={false}
        accessible={false}
        style={StyleSheet.absoluteFill}
        onPress={() => clock.set((now) => (now >= END ? now : withTiming(END, { duration: 420, easing: Easing.linear })))}
      />
      <View
        pointerEvents="none"
        accessible
        accessibilityLabel={LETTER.map((p) => p.join(' ')).join(' ')}
        style={[styles.letter, { bottom: foot + 106 }]}>
        {PARAGRAPHS.map(({ words, from }) => (
          <View key={from} style={styles.paragraph}>
            {words.map((word, i) => (
              <Word key={i} text={word} at={from + i} clock={clock} />
            ))}
          </View>
        ))}
      </View>
      <Pressable
        onPress={onContinue}
        onPressIn={() => setHeld(true)}
        onPressOut={() => setHeld(false)}
        accessibilityRole="button"
        accessibilityLabel="Continue"
        style={[styles.continue, { bottom: foot }]}>
        <Animated.View style={[styles.continueFace, held && styles.held]}>
          <Text style={styles.continueText}>Continue</Text>
        </Animated.View>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  night: { flex: 1, backgroundColor: '#000000' },
  footage: { position: 'absolute', top: 0, left: 0, right: 0, height: '56%' },
  letter: { position: 'absolute', left: 24, right: 24, gap: 17 },
  paragraph: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', columnGap: 6.3 },
  word: { color: '#E4E2DC', fontSize: 17, lineHeight: 27.6 },
  continue: { position: 'absolute', left: 18, right: 18, height: 59 },
  continueFace: {
    flex: 1,
    borderRadius: 29.5,
    borderCurve: 'continuous',
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    transform: [{ scale: 1 }],
    transitionProperty: ['transform', 'backgroundColor'],
    transitionDuration: '140ms',
  },
  held: { backgroundColor: '#DEDEDE', transform: [{ scale: 1.014 }] },
  continueText: { color: ki.ink, fontSize: 16, fontWeight: '600' },
});
