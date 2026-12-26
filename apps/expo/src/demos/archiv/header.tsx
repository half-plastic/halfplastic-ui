import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { depthBehind, type Flight } from './flight';
import { ar, HEADER, type Layout } from './theme';

/**
 * How far the hairline is drawn in from each side, by how deep the header's
 * edge is into the panel behind it: it follows that panel's round corners and
 * is gone by the time there is only a gap there.
 */
const DEPTHS = [0, 9, 16, 24, 35, 46];
const INSETS = [36, 23, 14, 9, 6, 0];

/**
 * The header is a panel like the others, fixed in front of them. The feed
 * passes behind it, so a card joins it, and leaves it again with a gap, by
 * nothing more than two rounded shapes of one colour sliding over each other.
 */
export function Header({ layout, scrollY, flight }: { layout: Layout; scrollY: SharedValue<number>; flight: Flight }) {
  const { shown, box } = flight;
  const hairline = useAnimatedStyle(() => {
    const depth = depthBehind(layout.headerBottom - 0.5, scrollY.get(), layout, shown.get(), box.get());
    const inset = interpolate(depth, DEPTHS, INSETS, 'clamp');
    return { opacity: depth > 1 ? 1 : 0, transform: [{ scaleX: 1 - (inset * 2) / layout.W }] };
  });
  // Once the page lies right over it, it must not peep out at the corners.
  const covered = useAnimatedStyle(() => ({ opacity: shown.get() && box.get().top < layout.top + 1 && box.get().clip < layout.top + 1 ? 0 : 1 }));
  return (
    <Animated.View style={[styles.header, { top: layout.top }, covered]}>
      <Animated.View style={[styles.hairline, hairline]} />
      <Pressable style={styles.button} accessibilityRole="button" accessibilityLabel="Search">
        {({ pressed }) => (
          <View style={pressed && styles.pressed}>
            <Icon sf="magnifyingglass" ion="search-outline" size={28} color={ar.line} weight="light" />
          </View>
        )}
      </Pressable>
      <Image source={require('@/assets/archiv/wordmark.webp')} style={styles.wordmark} contentFit="contain" accessibilityLabel="Archiv" />
      <Activity />
    </Animated.View>
  );
}

const RING = 11.3;
const DOT = 4.1;
const BOX = 34;
/** The ring stops short of the dot on both sides. */
const ring = (() => {
  const gap = 32;
  const path = Skia.PathBuilder.Make();
  path.addArc({ x: BOX / 2 - RING, y: BOX / 2 - RING, width: RING * 2, height: RING * 2 }, -45 + gap, 360 - gap * 2);
  return path.build();
})();

/** The activity ring. Its dot runs once round it, as it does on the maker's site. */
function Activity() {
  const turn = useSharedValue(0);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  const spin = () => {
    const to = Math.round(turn.get() / 360) * 360 + 360;
    turn.set(withTiming(to, { duration: 1500, easing: Easing.bezier(0.6, 0, 0.2, 1) }));
  };
  return (
    <Pressable style={styles.button} onPress={spin} accessibilityRole="button" accessibilityLabel="Activity">
      <Animated.View style={[styles.ring, style]}>
        <Canvas style={styles.ring}>
          <Path path={ring} style="stroke" strokeWidth={1.4} color={ar.line} />
          <Circle cx={BOX / 2 + RING * Math.SQRT1_2} cy={BOX / 2 - RING * Math.SQRT1_2} r={DOT} color={ar.orange} />
        </Canvas>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: HEADER,
    borderRadius: HEADER / 2,
    backgroundColor: ar.panel,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingLeft: 12,
    paddingRight: 11,
  },
  hairline: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 1, backgroundColor: ar.hairline },
  button: { width: 46, height: 52, alignItems: 'center', justifyContent: 'center', top: 1.7 },
  wordmark: { width: 83.5, height: 15.7, top: 1.2 },
  ring: { width: BOX, height: BOX },
  pressed: { opacity: 0.45 },
});
