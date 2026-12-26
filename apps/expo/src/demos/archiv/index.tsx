import { setStatusBarStyle, StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useState } from 'react';
import { BackHandler, StyleSheet, View } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Card } from './card';
import { FIRST, pieces } from './data';
import { COUNT, LOOPS, useFlight } from './flight';
import { Header } from './header';
import { Page } from './page';
import { TabBar } from './tab-bar';
import { ar, GAP, HEADER, useLayout } from './theme';

/**
 * The app has no clock over an open page. Expo Go can't hide the status bar,
 * but dark on black comes to the same. (iOS 27 ignores this inside Expo Go.)
 */
const showClock = (on: boolean) => setStatusBarStyle(on ? 'light' : 'dark', true);

/**
 * ARCHIV's feed of objects: panels on black that join and leave the header as
 * they pass behind it, and grow into the object's page when tapped.
 */
export function ArchivScreen() {
  const layout = useLayout();
  const { pitch } = layout;
  /** Rests with the first card just clear of the header. */
  const start = ((LOOPS / 2) * COUNT + FIRST) * pitch - HEADER / 2 - GAP;
  const scrollY = useSharedValue(start);
  const scroller = useAnimatedRef<Animated.ScrollView>();
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.set(e.contentOffset.y);
    },
  });

  const [on, setOn] = useState(FIRST);
  const [landing, setLanding] = useState(false);
  const [collected, setCollected] = useState<Record<string, boolean>>({});

  const flight = useFlight(layout, scrollY);
  const { p, homing, shown, open, goHome } = flight;

  useAnimatedReaction(
    () => !shown.get() || homing.get(),
    (now, before) => {
      if (before === null || now === before) return;
      scheduleOnRN(showClock, now);
    },
  );

  // The spring's last few points shouldn't hold up the next scroll or tap.
  useAnimatedReaction(
    () => homing.get() && p.get() < 0.05,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setLanding, now);
    },
  );

  // The words are set as the finger comes down, so they are there by the time it lifts.
  const onReady = useCallback((i: number) => setOn(i), []);
  const onOpen = useCallback(
    (i: number) => {
      setOn(i);
      scheduleOnUI(open, i);
    },
    [open],
  );
  const onClose = useCallback(() => {
    scheduleOnUI(() => {
      'worklet';
      if (shown.get() && !homing.get()) goHome(0);
    });
  }, [goHome, homing, shown]);

  useEffect(() => {
    const back = BackHandler.addEventListener('hardwareBackPress', () => {
      if (!shown.get()) return false;
      onClose();
      return true;
    });
    return () => back.remove();
  }, [shown, onClose]);

  const drop = useSharedValue(0);
  const onCollect = useCallback(
    (id: string) => {
      setCollected((was) => ({ ...was, [id]: !was[id] }));
      drop.set(withSequence(withTiming(5, { duration: 110 }), withSpring(0, { mass: 1, stiffness: 380, damping: 14 })));
    },
    [drop],
  );

  /** To the start of this turn of the feed. */
  const onFeed = () => {
    scheduleOnUI(() => {
      'worklet';
      const loop = COUNT * pitch;
      scrollTo(scroller, 0, start + Math.round((scrollY.get() - start) / loop) * loop, true);
    });
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Animated.ScrollView
        ref={scroller}
        onScroll={onScroll}
        scrollEventThrottle={1}
        contentOffset={{ x: 0, y: start }}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        scrollsToTop={false}
        style={[styles.feed, { top: layout.feedTop }]}
        contentContainerStyle={{ height: LOOPS * COUNT * pitch }}>
        {pieces.map((piece, i) => (
          <Card
            key={piece.id}
            piece={piece}
            index={i}
            layout={layout}
            scrollY={scrollY}
            flight={flight}
            collected={!!collected[piece.id]}
            onReady={onReady}
            onOpen={onOpen}
            onCollect={onCollect}
          />
        ))}
      </Animated.ScrollView>
      <Header layout={layout} scrollY={scrollY} flight={flight} />
      <Page
        piece={pieces[on]}
        layout={layout}
        flight={flight}
        collected={!!collected[pieces[on].id]}
        landing={landing}
        onCollect={onCollect}
        onClose={onClose}
      />
      <TabBar layout={layout} p={p} drop={drop} onFeed={onFeed} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ar.black, overflow: 'hidden' },
  feed: { position: 'absolute', left: 0, right: 0, bottom: 0 },
});
