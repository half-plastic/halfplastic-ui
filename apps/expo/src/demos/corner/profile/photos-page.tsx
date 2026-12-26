import { Image } from 'expo-image';
import { memo, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View, type LayoutChangeEvent, type TextStyle } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedStyle,
  useSharedValue,
  type AnimatedStyle,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { PressableScale } from '@/components/pressable-scale';

import { cf } from '../theme';
import { YEARS, type Month, type Year } from './data';
import { PAGE, PHOTOS, photoPage } from './layout';
import { wide } from './type';
import { useYears, type Years } from './use-years';

/** One more year is built every so often until they are all there, so no swipe is quick enough to find an empty one. */
const BUILD_MS = 90;

type Props = {
  top: number;
  bottom: number;
  /** Start building the years. */
  build: boolean;
  /** How far the page is open. The names of the years come up with it, the photos a little later. */
  open: SharedValue<number>;
  seen: SharedValue<number>;
};

/** Every photo by year. The years are pages side by side, and their names slide along above them. */
export function PhotosPage({ top, bottom, build, open, seen }: Props) {
  const { width } = useWindowDimensions();
  const { stride, page } = photoPage(width);
  const { years, pan, goTo } = useYears(YEARS.length, stride);
  const [built, setBuilt] = useState(0);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!build || built >= YEARS.length) return;
    const t = setTimeout(() => setBuilt(built + 1), BUILD_MS);
    return () => clearTimeout(t);
  }, [build, built]);

  useAnimatedReaction(
    () => Math.max(0, Math.min(YEARS.length - 1, Math.round(years.pos.get()))),
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setCurrent, now);
    },
  );

  const names = useAnimatedStyle(() => ({ opacity: open.get() }));
  const photos = useAnimatedStyle(() => ({ opacity: seen.get() }));

  return (
    <View style={[StyleSheet.absoluteFill, { top }]}>
      <Animated.View style={names}>
        <YearNames years={years} current={current} width={width} onYear={goTo} />
      </Animated.View>
      <GestureDetector gesture={pan}>
        <Animated.View style={[styles.pages, photos]}>
          {YEARS.map((year, i) => (
            <Slot key={year.year} i={i} years={years} stride={stride} width={page} hidden={i !== current}>
              {i < built ? <YearPage i={i} years={years} year={year} width={width} bottom={bottom} /> : null}
            </Slot>
          ))}
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

type SlotProps = { i: number; years: Years; stride: number; width: number; hidden: boolean; children: React.ReactNode };

/** Holds a year in its place in the row, or, after a tap, lets it fade where it was. */
function Slot({ i, years, stride, width, hidden, children }: SlotProps) {
  const style = useAnimatedStyle(() => {
    const p = years.pos.get();
    const f = years.fade.get();
    const leaving = f < 0.995 && years.left.get() === i;
    return {
      opacity: leaving ? 1 - f : f < 0.995 ? f : 1,
      transform: [{ translateX: leaving ? 0 : (i - p) * stride }],
    };
  });
  return (
    <Animated.View style={[styles.slot, { width }, style]} accessibilityElementsHidden={hidden} importantForAccessibility={hidden ? 'no-hide-descendants' : 'auto'}>
      {children}
    </Animated.View>
  );
}

const YearPage = memo(function YearPage({ i, years, year, width, bottom }: { i: number; years: Years; year: Year; width: number; bottom: number }) {
  const { tile, tall } = photoPage(width);
  // A year looking in from the side shows its photos, but not yet the names of its months.
  const names = useAnimatedStyle(() => {
    const leaving = years.fade.get() < 0.995 && years.left.get() === i;
    return { opacity: leaving ? 1 : Math.max(0, 1 - Math.abs(i - years.pos.get())) };
  });
  return (
    <ScrollView style={StyleSheet.absoluteFill} showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: bottom + 20 }}>
      {year.months.map((m) => (
        <MonthGroup key={m.name} month={m} tile={tile} tall={tall} names={names} />
      ))}
    </ScrollView>
  );
});

function MonthGroup({ month, tile, tall, names }: { month: Month; tile: number; tall: number; names: AnimatedStyle<TextStyle> }) {
  return (
    <View style={styles.month}>
      <Animated.Text style={[styles.monthName, names]} allowFontScaling={false} accessibilityRole="header">
        {month.name}
      </Animated.Text>
      <View style={styles.mosaic}>
        {month.photos.map((p, i) => (
          <PressableScale key={i} scale={0.96} accessibilityRole="imagebutton" accessibilityLabel={`Photo ${i + 1}, ${month.name}`}>
            <Image source={p} style={{ width: tile - 0.02, height: tall, borderRadius: 2.5 }} contentFit="cover" transition={0} />
          </PressableScale>
        ))}
      </View>
    </View>
  );
}

type NamesProps = { years: Years; current: number; width: number; onYear: (i: number) => void };

function YearNames({ years, current, width, onYear }: NamesProps) {
  const strip = useAnimatedRef<Animated.ScrollView>();
  const starts = useSharedValue<number[]>(YEARS.map((_, i) => i * 73.5));
  const inputs = YEARS.map((_, i) => i);

  // The year in view comes to rest at the left edge.
  useAnimatedReaction(
    () => interpolate(years.lead.get(), inputs, starts.get(), 'clamp'),
    (x, before) => {
      if (before !== null && Math.abs(x - before) > 0.01) scrollTo(strip, x, 0, false);
    },
  );

  const place = (i: number) => (e: LayoutChangeEvent) => {
    const x = e.nativeEvent.layout.x - PAGE.side;
    starts.modify((all) => {
      'worklet';
      all[i] = x;
      return all;
    });
  };

  return (
    <Animated.ScrollView ref={strip} horizontal showsHorizontalScrollIndicator={false} style={styles.strip} contentContainerStyle={[styles.nameRow, { paddingRight: width - 70 }]}>
      {YEARS.map((y, i) => (
        <Pressable key={y.year} onLayout={place(i)} onPress={() => onYear(i)} accessibilityRole="tab" accessibilityState={{ selected: i === current }} accessibilityLabel={y.year} hitSlop={{ left: 9, right: 9 }} style={styles.name}>
          <YearName i={i} pos={years.pos} name={y.year} />
        </Pressable>
      ))}
    </Animated.ScrollView>
  );
}

function YearName({ i, pos, name }: { i: number; pos: SharedValue<number>; name: string }) {
  const last = YEARS.length - 1;
  const style = useAnimatedStyle(() => ({ color: Math.max(0, Math.min(last, Math.round(pos.get()))) === i ? '#111013' : '#A9A8AB' }));
  return (
    <Animated.Text style={[styles.nameText, style]} allowFontScaling={false}>
      {name}
    </Animated.Text>
  );
}

const styles = StyleSheet.create({
  strip: { marginTop: 15, height: 40, flexGrow: 0 },
  nameRow: { paddingLeft: PAGE.side, gap: 18.5 },
  name: { height: 40, justifyContent: 'center', paddingBottom: 1 },
  nameText: wide(20.6),
  pages: { position: 'absolute', left: 0, right: 0, top: PHOTOS.tabs, bottom: 0, overflow: 'hidden' },
  slot: { position: 'absolute', left: PHOTOS.side, top: 0, bottom: 0 },
  month: { paddingTop: 11, marginBottom: 14.5 },
  monthName: { marginLeft: 8.5, height: 25, fontFamily: cf.bold, fontSize: 15.8, letterSpacing: -0.42, lineHeight: 19, color: '#2F2D32' },
  mosaic: { flexDirection: 'row', flexWrap: 'wrap', gap: PHOTOS.hair, borderRadius: 19, borderCurve: 'continuous', overflow: 'hidden' },
});
