import { StatusBar } from 'expo-status-bar';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture, usePinchGesture, useSimultaneousGestures, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useSharedValue, withDecay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { cardTop, PlaceCard } from './card';
import { PLACES } from './data';
import { CityMap, type Camera } from './map';
import { Pin } from './pin';
import { CARD_H, CARD_TIP, clamp, CLOSE, GLIDE, MAP, onMap, OPEN, PIN, pinAt, pl, spring, ZOOM, type Screen } from './theme';

/** Where the map opens: the middle of Manhattan, river to river. */
const START = onMap(40.7432, -73.9868);
const SPOTS = PLACES.map(({ x, y }) => ({ x, y }));

/**
 * A dark map of Manhattan with places pinned to it. The map is a picture that
 * is moved by three shared values (where the middle of the screen is, and the
 * zoom). Every pin works out its own place on screen from those same three in
 * the same frame, so the ones held at the edges keep up with the finger.
 */
export function PlacesScreen() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const screen: Screen = { width, height, top: insets.top + 22, bottom: height - Math.max(insets.bottom, 20) - 26 };

  const [shown, setShown] = useState<string | null>(null);
  const [up, setUp] = useState(false);

  const x = useSharedValue(START.x);
  const y = useSharedValue(START.y);
  const zoom = useSharedValue(1);
  const camera: Camera = { x, y, zoom };

  const lifted = useSharedValue('');
  const open = useSharedValue(0);
  const turn = useSharedValue(0);
  const more = useSharedValue(0);
  const chips = useSharedValue(0);

  const fromX = useSharedValue(0);
  const fromY = useSharedValue(0);
  const fromZoom = useSharedValue(1);

  /** How far the middle of the screen may go before the picture runs out. */
  const limits = (z: number) => {
    'worklet';
    const w = width / 2 / z;
    const h = height / 2 / z;
    return { minX: w, maxX: MAP.width - w, minY: h, maxY: MAP.height - h };
  };

  const clear = (id: string) => {
    if (lifted.get() !== id || open.get() > 0.5) return;
    lifted.set('');
    setShown(null);
  };

  const show = (index: number) => {
    const place = PLACES[index];
    if (up) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setShown(place.id);
    setUp(true);
    turn.set(0);
    more.set(0);
    chips.set(0);
    lifted.set(place.id);
    // A frame after the commit, so that the card is there before the pin leaves.
    requestAnimationFrame(() => {
      open.set(withSpring(1, OPEN));
      // The map glides after it, to put the place under the card's point.
      const l = limits(zoom.get());
      const target = cardTop(height) + CARD_H + CARD_TIP;
      x.set(withSpring(clamp(place.x, l.minX, l.maxX), GLIDE));
      y.set(withSpring(clamp(place.y + (height / 2 - target) / zoom.get(), l.minY, l.maxY), GLIDE));
    });
  };

  const hide = () => {
    if (!up || !shown) return;
    const id = shown;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setUp(false);
    requestAnimationFrame(() => {
      chips.set(withSpring(0, spring(0.25)));
      more.set(withSpring(0, spring(0.3)));
      turn.set(withSpring(2 * Math.round(turn.get() / 2), spring(0.36)));
      open.set(
        withSpring(0, CLOSE, (done) => {
          'worklet';
          if (done) scheduleOnRN(clear, id);
        }),
      );
    });
  };

  const pan = usePanGesture({
    averageTouches: true,
    minDistance: 4,
    onActivate: (e) => {
      'worklet';
      fromX.set(x.get() + e.translationX / zoom.get());
      fromY.set(y.get() + e.translationY / zoom.get());
    },
    onUpdate: (e) => {
      'worklet';
      const l = limits(zoom.get());
      x.set(clamp(fromX.get() - e.translationX / zoom.get(), l.minX, l.maxX));
      y.set(clamp(fromY.get() - e.translationY / zoom.get(), l.minY, l.maxY));
    },
    onDeactivate: (e) => {
      'worklet';
      const l = limits(zoom.get());
      x.set(withDecay({ velocity: -e.velocityX / zoom.get(), clamp: [l.minX, l.maxX], deceleration: 0.9972 }));
      y.set(withDecay({ velocity: -e.velocityY / zoom.get(), clamp: [l.minY, l.maxY], deceleration: 0.9972 }));
    },
  });

  const pinch = usePinchGesture({
    onActivate: () => {
      'worklet';
      fromZoom.set(zoom.get());
    },
    onUpdate: (e) => {
      'worklet';
      const before = zoom.get();
      const after = clamp(fromZoom.get() * e.scale, ZOOM.min, ZOOM.max);
      // Keep whatever is between the fingers between the fingers.
      const dx = (e.focalX - width / 2) * (1 / before - 1 / after);
      const dy = (e.focalY - height / 2) * (1 / before - 1 / after);
      zoom.set(after);
      const l = limits(after);
      x.set(clamp(x.get() + dx, l.minX, l.maxX));
      y.set(clamp(y.get() + dy, l.minY, l.maxY));
      fromX.set(fromX.get() + dx);
      fromY.set(fromY.get() + dy);
    },
  });

  // One tap for all the pins: whichever is nearest the finger, wherever it has got to.
  const tap = useTapGesture({
    maxDistance: 8,
    onActivate: (e) => {
      'worklet';
      let best = -1;
      let near = 1e9;
      for (let i = 0; i < SPOTS.length; i++) {
        const p = pinAt(SPOTS[i].x, SPOTS[i].y, x.get(), y.get(), zoom.get(), screen);
        const d = Math.hypot(e.x - p.x, e.y - (p.y - 6 * p.label)) / Math.max(22, (PIN / 2 + 6) * p.scale);
        if (d < 1 && d < near) {
          near = d;
          best = i;
        }
      }
      if (best >= 0) scheduleOnRN(show, best);
    },
  });

  const gesture = useSimultaneousGestures(pan, pinch, tap);
  const place = PLACES.find((p) => p.id === shown);

  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <GestureDetector gesture={gesture}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          <CityMap camera={camera} screen={screen} />
          <View style={StyleSheet.absoluteFill} pointerEvents="none">
            <Text style={[styles.credit, { bottom: Math.max(insets.bottom, 20) - 12 }]}>© OpenStreetMap contributors</Text>
          </View>
          <View style={StyleSheet.absoluteFill}>
            {PLACES.map((p, i) => (
              <Pin key={p.id} place={p} camera={camera} screen={screen} lifted={lifted} open={open} onOpen={() => show(i)} />
            ))}
          </View>
        </View>
      </GestureDetector>

      <RoundButton sf="message.fill" ion="chatbubble" label="Messages" top={insets.top + 10} left={27} />
      <RoundButton sf="square.and.arrow.up" ion="share-outline" label="Share" top={insets.top + 10} right={27} />

      {up ? <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={hide} accessibilityRole="button" accessibilityLabel="Close the card" /> : null}
      {place ? (
        <PlaceCard key={place.id} place={place} camera={camera} screen={screen} open={open} turn={turn} more={more} chips={chips} active={up} />
      ) : null}
    </View>
  );
}

type RoundButtonProps = {
  sf: 'message.fill' | 'square.and.arrow.up';
  ion: 'chatbubble' | 'share-outline';
  label: string;
  top: number;
  left?: number;
  right?: number;
};

function RoundButton({ sf, ion, label, top, left, right }: RoundButtonProps) {
  const press = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: 1 - 0.08 * press.get() }] }));
  return (
    <Animated.View style={[styles.button, { top, left, right }, style]}>
      <Pressable
        style={styles.buttonFill}
        onPressIn={() => press.set(withTiming(1, { duration: 90 }))}
        onPressOut={() => press.set(withTiming(0, { duration: 180 }))}
        accessibilityRole="button"
        accessibilityLabel={label}>
        <Icon sf={sf} ion={ion} size={20} color="#FFFFFF" weight="medium" />
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: pl.water, overflow: 'hidden' },
  credit: { position: 'absolute', left: 20, paddingHorizontal: 5, paddingVertical: 2, borderRadius: 4, overflow: 'hidden', backgroundColor: 'rgba(37,37,37,0.82)', fontSize: 9.5, color: '#A8A8A8' },
  button: { position: 'absolute', width: 44, height: 44 },
  buttonFill: { flex: 1, borderRadius: 22, backgroundColor: pl.button, alignItems: 'center', justifyContent: 'center' },
});
