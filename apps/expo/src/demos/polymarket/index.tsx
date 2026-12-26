import { useFonts } from 'expo-font';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  FadeInUp,
  FadeOutUp,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Chat } from './chat';
import { other, PLAYERS, type Side } from './data';
import { Foot } from './foot';
import { Footage } from './footage';
import { Game } from './game';
import { Header } from './header';
import { Panel } from './panel';
import { colors, fontFiles, FOOT, footOf, HEADER, LET_GO, PANEL, TURN, type } from './theme';
import { useKeyboard } from './use-keyboard';
import { usePrice } from './use-price';

const hideKeyboard = () => Keyboard.dismiss();

/**
 * Polymarket's page for a live match. Game and Chat lie side by side and
 * slide as one strip; the players and their scores lie over both and turn
 * from one layout into the other. One value, `page`, drives all of it.
 */
export function PolymarketScreen() {
  const [fontsLoaded] = useFonts(fontFiles);
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const top = insets.top + HEADER + (width * 9) / 16;
  const foot = footOf(insets.bottom);

  /** 0 on Game, 1 on Chat, anything between under a finger or on the way. */
  const page = useSharedValue(0);
  const start = useSharedValue(0);
  const turn = useSharedValue(0);
  const [current, setCurrent] = useState<0 | 1>(0);
  const { height: keyboard, progress: typing } = useKeyboard();

  const price = usePrice();
  const against = other(price.now);
  const [bet, setBet] = useState<{ side: Side; stake: number } | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  useEffect(() => {
    turn.set(withRepeat(withTiming(1, { duration: 2900, easing: Easing.linear }), -1));
    return () => {
      cancelAnimation(turn);
      clearTimeout(timer.current);
    };
  }, [turn]);

  /** Set while a finger is turning the page: letting go over a button is then not a press. */
  const swiping = useRef(false);
  const endSwipe = () => {
    // The press comes in about now, so not at once.
    setTimeout(() => (swiping.current = false), 80);
  };
  const startSwipe = () => {
    swiping.current = true;
  };
  // React hears of the new page once it has landed: a render on the way costs the slide a frame or two.
  const go = useCallback(
    (to: 0 | 1) => {
      page.set(withTiming(to, TURN, (done) => done && scheduleOnRN(setCurrent, to)));
      if (to === 0) hideKeyboard();
    },
    [page],
  );
  const back = useCallback(() => (router.canGoBack() ? router.back() : router.replace('/')), [router]);
  const onBet = useCallback((side: Side) => {
    if (swiping.current) return;
    setBet((was) => ({ side, stake: was?.side === side ? was.stake + 10 : 10 }));
    setNote(`You back ${PLAYERS[side].short}. Pretend money only`);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setNote(null), 1800);
  }, []);

  const pan = usePanGesture({
    activeOffsetX: [-10, 10],
    failOffsetY: [-12, 12],
    onActivate: (e) => {
      'worklet';
      cancelAnimation(page);
      start.set(page.get() + e.translationX / width);
      scheduleOnRN(startSwipe);
    },
    onUpdate: (e) => {
      'worklet';
      const p = start.get() - e.translationX / width;
      // There is nothing past either page, so it gives way less and less.
      page.set(p < 0 ? p * 0.18 : p > 1 ? 1 + (p - 1) * 0.18 : p);
    },
    onDeactivate: (e) => {
      'worklet';
      const to = page.get() - (e.velocityX / width) * 0.16 > 0.5 ? 1 : 0;
      page.set(withSpring(to, { ...LET_GO, velocity: -e.velocityX / width }, (done) => done && scheduleOnRN(setCurrent, to)));
      if (to === 0) scheduleOnRN(hideKeyboard);
    },
    onFinalize: () => {
      'worklet';
      scheduleOnRN(endSwipe);
    },
  });

  const strip = useAnimatedStyle(() => ({ transform: [{ translateX: -page.get() * width }] }));
  // The buttons lie behind the keyboard, which is not quite opaque.
  const under = useAnimatedStyle(() => ({ opacity: 1 - typing.get() }));

  if (!fontsLoaded) return <View style={styles.root} />;
  const numbers = { width, price: price.now, against, up: price.up, turn, onBet };
  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <GestureDetector gesture={pan}>
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[styles.strip, { width: width * 2 }, strip]}>
            <View collapsable={false} style={{ width }} accessibilityElementsHidden={current !== 0} importantForAccessibility={current === 0 ? 'auto' : 'no-hide-descendants'}>
              <Game width={width} top={top + PANEL.game.bottom} bottom={foot + FOOT.height} price={price} up={price.up} />
              <View style={[styles.foot, { bottom: foot }]}>
                <Foot {...numbers} gap={10.6} />
              </View>
            </View>
            <View collapsable={false} style={{ width }} accessibilityElementsHidden={current !== 1} importantForAccessibility={current === 1 ? 'auto' : 'no-hide-descendants'}>
              <Animated.View style={[styles.foot, { bottom: foot }, under]}>
                <Foot {...numbers} gap={8.6} />
              </Animated.View>
              <Chat width={width} top={top} foot={foot} keyboard={keyboard} side={bet?.side ?? null} stake={bet?.stake ?? 0} />
            </View>
          </Animated.View>
          <Panel top={top} page={page} typing={typing} price={price.now} against={against} up={price.up} current={current} />
          <View style={[styles.picture, { top: insets.top + HEADER }]}>
            <Footage width={width} />
          </View>
        </View>
      </GestureDetector>
      <View style={styles.header}>
        <Header
          top={insets.top}
          width={width}
          page={page}
          current={current}
          onPick={go}
          onBack={back}
        />
      </View>
      {note ? (
        <Animated.View
          key={note}
          entering={FadeInUp.duration(220)}
          exiting={FadeOutUp.duration(180)}
          pointerEvents="none"
          accessibilityLiveRegion="polite"
          style={[styles.note, { top: insets.top + HEADER + 12 }]}>
          <Text style={styles.noteText}>{note}</Text>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.paper, overflow: 'hidden' },
  strip: { position: 'absolute', top: 0, bottom: 0, left: 0, flexDirection: 'row' },
  foot: { position: 'absolute', left: 0, right: 0 },
  picture: { position: 'absolute', left: 0, right: 0 },
  header: { position: 'absolute', left: 0, right: 0, top: 0 },
  note: { position: 'absolute', alignSelf: 'center', height: 36, paddingHorizontal: 16, borderRadius: 18, backgroundColor: colors.ink, justifyContent: 'center' },
  noteText: { fontFamily: type.medium, fontSize: 13.5, color: '#FFFFFF' },
});
