import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { Keyboard, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { BrewerSheet } from './brewer-sheet';
import { BREWERS, FACES, type Brewer } from './data';
import { Hint } from './hint';
import { Home } from './home';
import { Letter } from './letter';
import { Profile } from './profile';
import { DAWN, ki, footOf, HINT_LINGER, LET_GO, SLIDE } from './theme';

/** What the bubbles on the home page say, and which button each points at. */
const HINTS = [
  { text: "First, let's add the brewers you use", at: 'face' },
  { text: "Now, let's scan a coffee bag", at: 'plus' },
  { text: "That's the tour. Tap once more to start over", at: 'plus' },
] as const;

/**
 * Kissaten's first run: a letter in the dark, then paper, then three hints
 * that walk you to your brewers and back. The + at the end starts it over.
 */
export function KissatenScreen() {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /** Counts the letters read, so a new one starts from its first word. */
  const [run, setRun] = useState(0);
  /** Counts the profiles handed back blank. */
  const [blank, setBlank] = useState(0);
  const [reading, setReading] = useState(true);
  const [night, setNight] = useState(true);
  const [onProfile, setOnProfile] = useState(false);
  const [visited, setVisited] = useState(false);
  const [sheet, setSheet] = useState(false);
  const [sheetSeen, setSheetSeen] = useState(false);
  const [mine, setMine] = useState<Brewer[]>([]);
  const [face, setFace] = useState(0);
  const [done, setDone] = useState(false);

  /** 1 while the letter covers everything. The paper lies under it the whole time. */
  const dark = useSharedValue(1);
  /** 0 on the home page, 1 on the profile. */
  const page = useSharedValue(0);
  const start = useSharedValue(0);

  const lift = () => {
    setReading(false);
    dark.set(withTiming(0, DAWN, (finished) => finished && scheduleOnRN(setNight, false)));
  };
  const again = () => {
    setRun((n) => n + 1);
    setNight(true);
    setReading(true);
    dark.set(
      withTiming(1, DAWN, (finished) => {
        if (finished) scheduleOnRN(reset);
      }),
    );
  };
  function reset() {
    setBlank((n) => n + 1);
    setMine([]);
    setVisited(false);
    setSheetSeen(false);
    setDone(false);
    setFace(0);
  }

  // The slide starts first and React hears of it a moment later, or the render eats its first frames.
  const goProfile = () => {
    page.set(withTiming(1, SLIDE));
    setTimeout(() => setOnProfile(true), HINT_LINGER);
  };
  const left = () => {
    setOnProfile(false);
    setVisited(true);
    Keyboard.dismiss();
  };
  const goHome = () => {
    page.set(withTiming(0, SLIDE));
    setTimeout(left, HINT_LINGER);
  };
  const pick = (brewer: Brewer) => {
    setMine((was) => (was.includes(brewer) ? was : [...was, brewer]));
    setSheet(false);
    setSheetSeen(true);
  };

  // Drag the profile back to the right with a finger; it can be caught half-way.
  const pan = usePanGesture({
    enabled: onProfile,
    activeOffsetX: [-1000, 12],
    failOffsetY: [-14, 14],
    onActivate: (e) => {
      'worklet';
      start.set(page.get() * width + e.translationX);
    },
    onUpdate: (e) => {
      'worklet';
      page.set(Math.min(1, Math.max(0, (start.get() - e.translationX) / width)));
    },
    onDeactivate: (e) => {
      'worklet';
      const home = page.get() - (e.velocityX / width) * 0.18 < 0.5;
      page.set(withSpring(home ? 0 : 1, { ...LET_GO, velocity: -e.velocityX / width }));
      if (home) scheduleOnRN(left);
    },
  });

  const letter = useAnimatedStyle(() => ({ opacity: dark.get() }));
  const pages = useAnimatedStyle(() => ({ transform: [{ translateX: -page.get() * width }] }));

  const step = done ? 2 : mine.length ? 1 : 0;
  const hinting = !reading && !onProfile;
  const foot = footOf(insets.bottom) + 77;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.pages, { width: width * 2 }, pages]}>
          <View style={{ width }}>
            <Home
              face={visited ? FACES[face] : null}
              onProfile={goProfile}
              onAdd={() => {
                if (done) again();
                else if (mine.length) setDone(true);
              }}
            />
          </View>
          <View style={{ width }}>
            <Profile
              key={blank}
              brewers={mine}
              face={FACES[face]}
              onFace={() => setFace((n) => (n + 1) % FACES.length)}
              hinting={onProfile && mine.length > 0 && !visited && !sheet}
              onAdd={() => setSheet(true)}
              onBack={goHome}
            />
          </View>
        </Animated.View>
      </GestureDetector>
      {/* The hints over the home page stay put while it slides away under them. */}
      {HINTS.map((hint, i) => (
        <Hint
          key={hint.text}
          text={hint.text}
          shown={hinting && step === i}
          tail="bottom"
          tip={hint.at === 'plus' ? 28.7 : 204.6}
          style={{ width: 233.5, bottom: foot, ...(hint.at === 'plus' ? { left: 23.3 } : { right: 25.2 }) }}
        />
      ))}
      <BrewerSheet
        open={sheet}
        fresh={!sheetSeen}
        brewers={BREWERS.filter((b) => !mine.includes(b))}
        onPick={pick}
        onClose={() => {
          setSheet(false);
          setSheetSeen(true);
        }}
      />
      {night ? (
        <Animated.View style={[StyleSheet.absoluteFill, letter]} pointerEvents={reading ? 'auto' : 'none'}>
          <Letter key={run} playing={night} onContinue={lift} />
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ki.paper, overflow: 'hidden' },
  pages: { flex: 1, flexDirection: 'row' },
});
