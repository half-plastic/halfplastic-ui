import { Canvas, Circle, Path, Skia } from '@shopify/react-native-skia';
import { Image } from 'expo-image';
import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';

import { HISTORY, other, PLAYERS } from './data';
import { Roll } from './roll';
import { colors, type } from './theme';

/** Points for one cent, and where a price of 97 is. Both lines hang on the same scale. */
const CENT = 1.576;
const TOP = 30.7;
export const CHART_HEIGHT = 222;
/** The line stops here, and its name begins to the right of it. */
const MARGIN = 105.7;
const STEP = 440;
/** Each new price takes up this many of the line's points: a short climb, then level. */
const MOVE = 3;

const yOf = (price: number) => {
  'worklet';
  return TOP + (97 - price) * CENT;
};

/** A name and a price that ride along beside the end of a line. */
function Tag({ side, price, up }: { side: 0 | 1; price: number; up: boolean }) {
  const y = useSharedValue(yOf(price));
  useEffect(() => {
    y.set(withTiming(yOf(price), { duration: STEP, easing: Easing.inOut(Easing.quad) }));
  }, [price, y]);
  // Centred on its dot, more or less: the longer name is on two lines.
  const above = side === 0 ? 38.5 : 18.9;
  const ride = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() - above }] }));
  const { name, color } = PLAYERS[side];
  return (
    <Animated.View style={[styles.tag, ride]}>
      <Text style={[styles.name, { color }]}>{side === 0 ? name.replace(' ', '\n') : name}</Text>
      <Roll value={price} up={up} size={28.6} digit={0.555} style={{ fontFamily: type.condensed, color }} />
    </Animated.View>
  );
}

function Trace({ side, points, slide, width, halo }: { side: 0 | 1; points: SharedValue<number[]>; slide: SharedValue<number>; width: number; halo: SharedValue<number> }) {
  const { color } = PLAYERS[side];
  const end = width - MARGIN;
  // A few points more than fit: a new price moves the whole line over by those, its end always at the dot.
  const tip = useDerivedValue(() => {
    const all = points.get();
    const at = all.length - 1 - MOVE * (1 - slide.get());
    const i = Math.floor(at);
    const next = all[Math.min(all.length - 1, i + 1)];
    const price = all[i] + (next - all[i]) * (at - i);
    return { at, y: yOf(side === 1 ? price : 101 - price) };
  });
  const path = useDerivedValue(() => {
    const all = points.get();
    const { at, y } = tip.get();
    const gap = end / (all.length - 1 - MOVE);
    const b = Skia.PathBuilder.Make();
    b.moveTo(end, y);
    for (let i = Math.floor(at); i >= 0; i--) b.lineTo(end - (at - i) * gap, yOf(side === 1 ? all[i] : 101 - all[i]));
    return b.build();
  });
  const dot = useDerivedValue(() => ({ x: end, y: tip.get().y }));
  const ring = useDerivedValue(() => 4.4 + 7 * halo.get());
  const fade = useDerivedValue(() => 0.32 * (1 - halo.get()));
  return (
    <>
      <Path path={path} style="stroke" strokeWidth={1.5} strokeJoin="round" color={color} />
      <Circle c={dot} r={ring} color={color} opacity={fade} />
      <Circle c={dot} r={4.4} color={color} />
    </>
  );
}

/** Both prices on one scale, one step further with every new price. */
export const Chart = memo(function Chart({ width, price, up }: { width: number; price: { now: number; tick: number }; up: boolean }) {
  const points = useSharedValue(HISTORY);
  const slide = useSharedValue(1);
  const halo = useSharedValue(0);

  useEffect(() => {
    if (price.tick === 0) return;
    points.set((was) => [...was.slice(MOVE), ...Array<number>(MOVE).fill(price.now)]);
    slide.set(0);
    slide.set(withTiming(1, { duration: STEP, easing: Easing.inOut(Easing.quad) }));
  }, [price, points, slide]);
  useEffect(() => {
    halo.set(withRepeat(withTiming(1, { duration: 1700, easing: Easing.out(Easing.quad) }), -1));
    return () => cancelAnimation(halo);
  }, [halo]);

  const against = other(price.now);
  return (
    <View
      style={{ width, height: CHART_HEIGHT }}
      accessible
      accessibilityLabel={`Price chart. ${PLAYERS[1].name} ${price.now} percent, ${PLAYERS[0].name} ${against} percent`}>
      <Image source={require('@/assets/polymarket/wordmark.webp')} tintColor={colors.watermark} style={[styles.mark, { left: width * 0.291 }]} />
      <Canvas style={StyleSheet.absoluteFill} colorSpace="srgb" pointerEvents="none">
        <Trace side={0} points={points} slide={slide} width={width} halo={halo} />
        <Trace side={1} points={points} slide={slide} width={width} halo={halo} />
      </Canvas>
      <Tag side={1} price={price.now} up={up} />
      <Tag side={0} price={against} up={!up} />
    </View>
  );
});

const styles = StyleSheet.create({
  tag: { position: 'absolute', right: 0, width: MARGIN - 15.7, top: 0 },
  name: { fontFamily: type.medium, fontSize: 11.8, lineHeight: 13.7 },
  mark: { position: 'absolute', top: 91.5, width: 155.7, height: 29 },
});
