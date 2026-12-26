import { useCallback, useEffect, useState } from 'react';
import { cancelAnimation, Easing, useAnimatedReaction, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { SONG } from './data';

const START = 121;

/** A song that plays without a sound: its place moves on by itself, stops, and can be dragged. */
export function useSong() {
  /** 0 to 1. */
  const at = useSharedValue(START / SONG.seconds);
  const [playing, setPlaying] = useState(true);
  const [second, setSecond] = useState(START);

  /** Runs to the end and starts over: the song is on repeat. */
  const run = useCallback(() => {
    'worklet';
    const all = SONG.seconds * 1000;
    const linear = { easing: Easing.linear };
    at.set(
      withSequence(
        withTiming(1, { duration: (1 - at.get()) * all, ...linear }),
        withRepeat(withSequence(withTiming(0, { duration: 0 }), withTiming(1, { duration: all, ...linear })), -1),
      ),
    );
  }, [at]);

  useEffect(() => {
    if (playing) run();
    else cancelAnimation(at);
    return () => cancelAnimation(at);
  }, [playing, run, at]);

  useAnimatedReaction(
    () => Math.floor(at.get() * SONG.seconds),
    (now, was) => {
      if (now !== was) scheduleOnRN(setSecond, now);
    },
  );

  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const restart = useCallback(() => {
    at.set(0);
    if (playing) run();
  }, [at, playing, run]);

  return { at, playing, second, toggle, restart, run };
}
export type Song = ReturnType<typeof useSong>;
