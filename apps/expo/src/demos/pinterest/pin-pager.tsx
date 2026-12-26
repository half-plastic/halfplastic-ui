import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import type { Flight, Source } from './flight';
import { PinHost } from './pin-host';
import { PinPage } from './pin-page';

/** Between one page and the next. */
const GAP = 20;
/** Pages kept built on each side of the current one, so quick swipes never reach one that isn't there. */
const REACH = 3;
const REACH_STEP_MS = 90;
/** Longest the flight waits for the picture. */
const PICTURE_WAIT_MS = 160;

type Props = { source: Source; index: number; flight: Flight };

/** The open pin and its neighbours in the grid, a swipe apart. */
export function PinPager({ source, index, flight }: Props) {
  const { width: W } = useWindowDimensions();
  const pitch = W + GAP;
  const { page, chrome, flying, active, setActive, launch, lift, goHome } = flight;
  const [current, setCurrent] = useState(index);
  const [ready, setReady] = useState(false);
  // Only the opened page is there for the flight; its neighbours come once it has landed.
  const [reach, setReach] = useState(0);
  const count = source.pins.length;

  useEffect(() => {
    const t = setTimeout(() => setReady(true), PICTURE_WAIT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (ready) scheduleOnUI(launch, index);
    // One launch per opening: `flight` is new on every render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready]);

  const landed = useCallback(() => setReach((r) => Math.max(r, 1)), []);
  useAnimatedReaction(
    () => flying.get(),
    (now, before) => {
      if (before && !now) scheduleOnRN(landed);
    },
  );
  useEffect(() => {
    if (reach === 0 || reach === REACH) return;
    const t = setTimeout(() => setReach(reach + 1), REACH_STEP_MS);
    return () => clearTimeout(t);
  }, [reach]);

  const onScroll = useAnimatedScrollHandler((e) => {
    const at = Math.min(count - 1, Math.max(0, Math.round(e.contentOffset.x / pitch)));
    if (at === active.get() || flying.get()) return;
    // As the page crosses the middle, not when the scroll ends: catch it
    // mid-glide with the next swipe and it never does.
    setActive(at);
    scheduleOnRN(setCurrent, at);
  });

  const close = () => {
    scheduleOnUI(() => {
      'worklet';
      lift();
      goHome(0, 0);
    });
  };

  const pageStyle = useAnimatedStyle(page);
  const still = useAnimatedProps(() => ({ scrollEnabled: !flying.get() }));

  // The host is for the pins further down each page, which open over this one.
  return (
    <View style={StyleSheet.absoluteFill}>
      <PinHost>
        <Animated.View style={[StyleSheet.absoluteFill, styles.pages, pageStyle]}>
      <Animated.ScrollView
        horizontal
        animatedProps={still}
        onScroll={onScroll}
        scrollEventThrottle={16}
        snapToInterval={pitch}
        decelerationRate="fast"
        disableIntervalMomentum
        showsHorizontalScrollIndicator={false}
        contentOffset={{ x: index * pitch, y: 0 }}
        style={styles.pages}
        contentContainerStyle={{ width: count * pitch - GAP }}>
        {source.pins.map((pin, i) =>
          Math.abs(i - current) <= reach ? (
            <View key={pin.id} style={[styles.slot, { left: i * pitch, width: W }]}>
                <PinPage
                  pin={pin}
                  index={i}
                  current={i === current}
                  flight={flight}
                  chrome={chrome}
                  onDisplay={i === index ? () => setReady(true) : undefined}
                  onClose={close}
                />
            </View>
          ) : null,
        )}
      </Animated.ScrollView>
        </Animated.View>
      </PinHost>
    </View>
  );
}

const styles = StyleSheet.create({
  // Unclipped, so a picture that had been scrolled half away comes home whole.
  pages: { overflow: 'visible', transformOrigin: 'top left' },
  slot: { position: 'absolute', top: 0, bottom: 0 },
});
