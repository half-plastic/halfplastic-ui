import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withSequence,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Hint } from '@/components/hint';
import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { Glow, Haze, Keypad, tap, thud, typeKey } from './bits';
import { Blobs } from './blobs';
import { drinkArt, SleepyMoon } from './characters';
import { NOW, shelves, type Drink, type Shelf } from './data';
import { RollText } from './roll-text';
import { ax, clamp, mix, PUSH, ramp, remaining, RESIZE, SHRINK, smooth, SWELL, trim, type Theme } from './theme';

type Props = { hint: boolean; theme: Theme; total: number; bedtime: number; onLog: (name: string, mg: number) => void };

const FAB = 52;
const HEAD = 186;
const FOOT = 104;
const PLAIN = ['transparent', 'transparent'] as const;

/**
 * The + button and the sheet are one shape. `open` carries it from the round
 * button to the full sheet and back; what is inside is laid out once at full
 * size and scaled to the shape's width, coming into focus as the button's
 * colour drains out of it. The keypad and the list of drinks share the body,
 * and the sheet's height springs between what each of them needs.
 */
export function LogSheet({ hint, theme, total, bedtime, onLog }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const foot = FOOT + insets.bottom - 34;
  const short = HEAD + 4 * 53 + foot;
  const tall = Math.min(H - insets.top - 150, HEAD + 7 + 5 * 76 + foot);

  const [up, setUp] = useState(false);
  const [found, setFound] = useState(false);
  const [mode, setMode] = useState<'keys' | 'drinks'>('keys');
  const [text, setText] = useState('');
  const [drink, setDrink] = useState<Drink | null>(null);
  const [shelf, setShelf] = useState<Shelf | null>(null);

  const open = useSharedValue(0);
  const body = useSharedValue(0);
  const height = useSharedValue(short);
  const haze = useSharedValue(0);
  const footHaze = useSharedValue(0);
  const page = useSharedValue(0);
  const pageStart = useSharedValue(1);
  const held = useSharedValue(0);
  /** The touch in progress turned into a swipe, so the row under it wasn't tapped. */
  const swiped = useSharedValue(false);

  const amount = drink ? drink.mg : Number(text || 0);
  const ready = amount > 0;

  const show = () => {
    thud();
    setUp(true);
    setFound(true);
    // The button unmounts under the finger, so it never hears the release.
    held.set(withSpring(0, smooth(500)));
    open.set(withSpring(1, SWELL));
  };
  const reset = () => {
    setMode('keys');
    setText('');
    setDrink(null);
    setShelf(null);
    body.set(0);
    page.set(0);
    height.set(short);
  };
  const hide = () => {
    setUp(false);
    open.set(
      withSpring(0, SHRINK, (done) => {
        if (done) scheduleOnRN(reset);
      }),
    );
  };
  const log = () => {
    thud();
    const name = drink?.short ?? 'Custom Entry';
    hide();
    // Let the sheet land in the button before the numbers behind it move.
    setTimeout(() => onLog(name, amount), 420);
  };

  const turn = (next: 'keys' | 'drinks') => {
    if (next === mode) return;
    tap();
    setMode(next);
    const k = next === 'drinks' ? 1 : 0;
    body.set(withSpring(k, RESIZE));
    height.set(withSpring(k ? tall : short, RESIZE));
    haze.set(withSequence(withTiming(34, { duration: 110 }), withTiming(0, { duration: 330 })));
  };
  const enter = (s: Shelf) => {
    tap();
    setShelf(s);
    page.set(withDelay(16, withSpring(1, PUSH)));
  };
  const leave = () => {
    page.set(withSpring(0, PUSH));
    footHaze.set(withSequence(withTiming(30, { duration: 60 }), withTiming(0, { duration: 420 })));
  };
  const choose = (d: Drink) => {
    if (swiped.get()) return;
    thud();
    setDrink(d);
    setText('');
    leave();
  };

  const grab = usePanGesture({
    activeOffsetY: 8,
    onUpdate: (e) => {
      'worklet';
      open.set(1 - clamp(e.translationY / (height.get() * 1.15), 0, 0.9));
    },
    onDeactivate: (e) => {
      'worklet';
      const velocity = -e.velocityY / (height.get() * 1.15);
      if (open.get() < 0.72 || e.velocityY > 900) {
        open.set(withSpring(0, { ...SHRINK, velocity }, (done) => {
          if (done) scheduleOnRN(reset);
        }));
        scheduleOnRN(setUp, false);
      } else open.set(withSpring(1, { ...SWELL, velocity }));
    },
  });
  const back = usePanGesture({
    activeOffsetX: 14,
    failOffsetY: [-14, 14],
    onBegin: () => {
      'worklet';
      swiped.set(false);
    },
    onActivate: () => {
      'worklet';
      swiped.set(true);
      pageStart.set(page.get());
    },
    onUpdate: (e) => {
      'worklet';
      page.set(clamp(pageStart.get() - e.translationX / W, 0, 1));
    },
    onDeactivate: (e) => {
      'worklet';
      const away = e.translationX + e.velocityX * 0.16 > W * 0.4;
      page.set(withSpring(away ? 0 : 1, { ...PUSH, velocity: -e.velocityX / W }));
    },
  });

  const fabX = W - 28 - FAB;
  const fabY = H - insets.bottom + 8 - FAB;
  const width = useDerivedValue(() => mix(FAB, W, open.get()));

  const shade = useAnimatedStyle(() => ({ opacity: clamp(open.get(), 0, 1) * 0.3 }));
  const shape = useAnimatedStyle(() => {
    const p = open.get();
    const press = 1 + 0.12 * held.get() * (1 - clamp(p * 4, 0, 1));
    return {
      left: mix(fabX, 0, p),
      top: mix(fabY, H - height.get(), p),
      width: Math.max(FAB * 0.9, width.get()),
      height: Math.max(FAB * 0.9, mix(FAB, height.get(), p)),
      borderRadius: interpolate(p, [0, 0.35, 1], [FAB / 2, 52, 44], 'clamp'),
      transform: [{ scale: press }],
    };
  });
  const inside = useAnimatedStyle(() => ({ transform: [{ scale: Math.max(0.1, width.get() / W) }] }));
  // The button's colour, solid until the shape is well under way.
  const dye = useAnimatedStyle(() => ({ opacity: 1 - ramp(open.get(), 0.12, 0.8) }));
  const lit = useAnimatedStyle(() => ({ opacity: Math.max(held.get(), ramp(open.get(), 0.02, 0.2)) }));
  const plus = useAnimatedStyle(() => ({ opacity: 1 - ramp(open.get(), 0.02, 0.16), transform: [{ scale: 1 + open.get() * 1.4 }] }));
  const focus = useDerivedValue(() => 60 * (1 - ramp(open.get(), 0.4, 0.94)));

  const footer = useAnimatedStyle(() => ({ transform: [{ translateY: height.get() - foot }] }));
  const keys = useAnimatedStyle(() => ({ opacity: 1 - ramp(body.get(), 0.05, 0.7), transform: [{ translateY: 10 * body.get() }] }));
  const list = useAnimatedStyle(() => ({ opacity: ramp(body.get(), 0.15, 0.8), transform: [{ translateY: 22 * (1 - body.get()) }] }));
  const windowBox = useAnimatedStyle(() => ({ height: Math.max(0, height.get() - HEAD - foot) }));
  const under = useAnimatedStyle(() => ({ transform: [{ translateX: -0.3 * W * page.get() }] }));
  const over = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - page.get()) * (W + 30) }] }));
  const thumb = useAnimatedStyle(() => ({ transform: [{ translateX: 46 * body.get() }], width: mix(39, 45, clamp(body.get(), 0, 1)) }));

  const label = drink ? drink.short : 'Custom Entry';
  const figure = drink ? drink.mg.toFixed(1) : text || '0';
  const bedMg = remaining(total + amount, (bedtime - NOW) / 60);

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <Hint show={hint && !up && !found} at={{ x: fabX - 2, y: fabY + FAB * 0.6 }} words={{ x: -94, y: 4 }} bend={0.2} text="tap here" />
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} pointerEvents={up ? 'auto' : 'none'}>
        <Pressable haptic={false} style={{ flex: 1 }} onPress={hide} accessibilityLabel="Close" />
      </Animated.View>

      <Animated.View style={[styles.shape, shape]}>
        <Animated.View
          style={[styles.inside, { width: W, height: tall }, inside]}
          pointerEvents={up ? 'auto' : 'none'}
          accessibilityElementsHidden={!up}
          importantForAccessibility={up ? 'auto' : 'no-hide-descendants'}>
          <Animated.View style={[StyleSheet.absoluteFill, under]}>
            <GestureDetector gesture={grab}>
              <View style={styles.head} collapsable={false}>
                <Summary total={total} amount={amount} bedMg={bedMg} width={W} />
                <View style={styles.closeSlot}>
                  <Glow label="Close" hot={['#fff', '#fff']} onPress={hide} style={styles.close}>
                    <Icon sf="xmark" ion="close" size={12} color="#69686E" weight="black" />
                  </Glow>
                </View>
                <View style={styles.figure} accessible accessibilityLabel={`${figure} milligrams`}>
                  <RollText width={240} height={48} size={37} color={ready ? ax.ink : ax.soft}>
                    {figure}
                  </RollText>
                  <Text style={[styles.unit, { marginLeft: measure(figure) / 2 + 4 }]}>mg</Text>
                </View>
                <Animated.View style={[styles.chip, { width: label.length * 5.9 + 44 }]}>
                  <RollText width={170} height={29} size={12.5} color="#86858B" align="leading" style={styles.chipText}>
                    {label}
                  </RollText>
                  <Icon sf="chevron.right.circle.fill" ion="chevron-forward-circle" size={12} color="#A7A6AC" />
                  <Pressable style={StyleSheet.absoluteFill} accessibilityRole="button" accessibilityLabel={label} />
                </Animated.View>
              </View>
            </GestureDetector>

            <Animated.View style={[styles.keys, keys]} pointerEvents={mode === 'keys' ? 'auto' : 'none'}>
              <Keypad
                row={53}
                onKey={(k) => {
                  setDrink(null);
                  setText(typeKey(text, k));
                }}
                onClear={() => setText('')}
              />
            </Animated.View>

            {/* Cut off at the bottom bar at every height on the way up. */}
            <Animated.View style={[styles.window, windowBox]} pointerEvents={mode === 'drinks' ? 'auto' : 'none'}>
              <Animated.View style={[{ height: tall - HEAD - foot }, list]}>
                <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.listContent}>
                  {shelves.map((s) => {
                    const Art = drinkArt[s.art];
                    return (
                      <Glow key={s.id} label={s.name} hot={['#fff', '#fff']} grow={1.015} onPress={() => enter(s)} style={styles.row}>
                        <Art size={35} />
                        <Text style={styles.rowText}>{s.name}</Text>
                        <Icon sf="chevron.right.circle.fill" ion="chevron-forward-circle" size={17} color="#C6C5CB" />
                      </Glow>
                    );
                  })}
                </ScrollView>
              </Animated.View>
            </Animated.View>
            <Animated.View style={[styles.window, windowBox]} pointerEvents="none">
              <Haze amount={haze} />
            </Animated.View>

            <Animated.View style={[styles.foot, { height: foot }, footer]}>
              <Glow label="Date and time" hot={['#fff', '#fff']} onPress={tap} style={styles.when}>
                <Icon sf="calendar" ion="calendar" size={21} color="#8DB4FA" />
                <View style={styles.clock}>
                  <Icon sf="clock.fill" ion="time" size={20} color="#4C7DF2" />
                </View>
              </Glow>
              <View style={styles.segments}>
                <Animated.View style={[styles.thumb, { backgroundColor: theme.main }, thumb]} />
                <Glow label="Keypad" hot={PLAIN} onPress={() => turn('keys')} style={styles.segment}>
                  <Icon sf="number" ion="keypad" size={17} color={mode === 'keys' ? '#fff' : '#7D7C82'} weight="medium" />
                </Glow>
                <Glow label="Drinks" hot={PLAIN} onPress={() => turn('drinks')} style={styles.segment}>
                  <Icon sf="cup.and.saucer.fill" ion="cafe" size={20} color={mode === 'drinks' ? '#fff' : '#7D7C82'} />
                </Glow>
                <Glow label="Look up" hot={PLAIN} onPress={tap} style={styles.segment}>
                  <Icon sf="apple.intelligence" ion="aperture-outline" size={19} color="#7D7C82" />
                </Glow>
              </View>
              <Glow label="Log" hot={theme.hot} disabled={!ready} onPress={log} style={[styles.log, { backgroundColor: theme.main, opacity: ready ? 1 : 0.55 }]}>
                <Text style={styles.logText}>Log</Text>
              </Glow>
              <Haze amount={footHaze} />
            </Animated.View>
          </Animated.View>

          <GestureDetector gesture={back}>
            <Animated.View style={[styles.page, { height: tall }, over]} pointerEvents={shelf ? 'auto' : 'none'}>
              {shelf ? <DrinkPage shelf={shelf} width={W} foot={insets.bottom} onPick={choose} onCancel={leave} /> : null}
            </Animated.View>
          </GestureDetector>
          <View style={styles.grabber} pointerEvents="none" />
          <Haze amount={focus} />
        </Animated.View>

        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: theme.main }, dye]} pointerEvents="none">
          <Animated.View style={[StyleSheet.absoluteFill, lit]}>
            <LinearGradient colors={theme.hot} start={{ x: 0, y: 0.9 }} end={{ x: 1, y: 0.1 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </Animated.View>
        <Animated.View style={[styles.plus, plus]} pointerEvents="none">
          <View style={[styles.stroke, { width: 27, height: 4.6 }]} />
          <View style={[styles.stroke, { width: 4.6, height: 27 }]} />
        </Animated.View>
        {up ? null : (
          <Pressable
            style={StyleSheet.absoluteFill}
            onPress={show}
            onPressIn={() => held.set(withSpring(1, smooth(220)))}
            onPressOut={() => held.set(withSpring(0, smooth(500)))}
            accessibilityRole="button"
            accessibilityLabel="Log caffeine"
          />
        )}
      </Animated.View>
    </View>
  );
}

/** Near enough the width of a figure at 37pt: every digit is the same, a point is less than half of one. */
function measure(figure: string) {
  return figure.split('').reduce((w, c) => w + (c === '.' ? 9 : 22), 0);
}

/** What today comes to, and once something is entered, what it would come to and what's left of it by bedtime. */
function Summary({ total, amount, bedMg, width }: { total: number; amount: number; bedMg: number; width: number }) {
  const on = amount > 0;
  return (
    <View style={styles.summary}>
      <Animated.View style={[styles.now, { left: width / 2 - 50, transform: [{ translateX: on ? -51 : 0 }] }]}>
        <RollText width={100} height={24} size={16.5} weight="medium" color={ax.soft}>
          {`${trim(total)} mg`}
        </RollText>
      </Animated.View>
      <Animated.View style={[styles.arrow, { left: width / 2 - 21, opacity: on ? 1 : 0, transform: [{ scale: on ? 1 : 0.5 }] }]}>
        <Icon sf="arrow.right" ion="arrow-forward" size={12} color={ax.pink} weight="bold" />
      </Animated.View>
      <RollText width={110} height={24} size={16.5} color={ax.blue} align="leading" hidden={!on} style={[styles.then, { left: width / 2 + 13 }]}>
        {`${trim(total + amount)} mg`}
      </RollText>
      <Animated.View style={[styles.bed, { opacity: on ? 1 : 0 }]}>
        <View style={styles.bedMoon}>
          <SleepyMoon size={31} letters={false} />
        </View>
        <RollText width={92} height={16} size={12.5} weight="bold" color={ax.violet} align="leading" hidden={!on}>
          {`~ ${bedMg.toFixed(2)} mg`}
        </RollText>
        <Text style={styles.bedNote}>at bedtime</Text>
      </Animated.View>
    </View>
  );
}

function DrinkPage({ shelf, width, foot, onPick, onCancel }: { shelf: Shelf; width: number; foot: number; onPick: (d: Drink) => void; onCancel: () => void }) {
  const Art = drinkArt[shelf.art];
  return (
    <>
      <View style={styles.pageBack}>
        <Blobs scene="drinks" width={width} />
      </View>
      <View style={styles.pageHead}>
        <Text style={styles.pageTitle}>{shelf.title}</Text>
        <Art size={45} />
      </View>
      <View style={styles.pageLine} />
      <ScrollView showsVerticalScrollIndicator={false} style={[styles.pageScroll, { marginBottom: foot + 74 }]} contentContainerStyle={styles.pageList}>
        {shelf.drinks.map((d) => (
          // `onPick` has a haptic of its own, except when the touch was a swipe back: then there should be none.
          <Glow key={d.name} haptic={false} label={`${d.name}, ${d.mg} milligrams`} hot={['#fff', '#fff']} grow={1.015} onPress={() => onPick(d)} style={styles.item}>
            <Text style={styles.itemText}>{d.name}</Text>
            <Text style={styles.itemText}>{d.mg} mg</Text>
          </Glow>
        ))}
      </ScrollView>
      <View style={[styles.cancelSlot, { bottom: foot + 14 }]}>
        <Glow label="Cancel" hot={['#E9E8ED', '#E9E8ED']} grow={1.02} onPress={onCancel} style={styles.cancel}>
          <Text style={styles.itemText}>Cancel</Text>
        </Glow>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  shade: { backgroundColor: '#1C1A26' },
  shape: { position: 'absolute', overflow: 'hidden', borderCurve: 'continuous', backgroundColor: ax.sheet, borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  inside: { position: 'absolute', left: -1, top: -1, transformOrigin: 'left top' },
  grabber: { position: 'absolute', top: 6, alignSelf: 'center', width: 37, height: 5, borderRadius: 2.5, backgroundColor: '#A5A4AA' },
  plus: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  stroke: { position: 'absolute', borderRadius: 2.3, backgroundColor: '#FFF7EE' },

  head: { height: HEAD },
  summary: { position: 'absolute', left: 0, right: 0, top: 35, height: 24 },
  now: { position: 'absolute', transitionProperty: 'transform', transitionDuration: '380ms' },
  arrow: {
    position: 'absolute',
    top: 1,
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.4,
    borderStyle: 'dotted',
    borderColor: ax.pink,
    alignItems: 'center',
    justifyContent: 'center',
    transitionProperty: ['opacity', 'transform'],
    transitionDuration: '320ms',
  },
  then: { position: 'absolute' },
  bed: { position: 'absolute', left: 27, top: -2, transitionProperty: 'opacity', transitionDuration: '320ms' },
  bedMoon: { position: 'absolute', left: -3, top: 0, opacity: 0.45 },
  bedNote: { marginLeft: 25, marginTop: -1, color: ax.soft, fontSize: 9.5, fontWeight: '700', letterSpacing: 0.2 },
  closeSlot: { position: 'absolute', right: 30, top: 32 },
  close: { width: 31, height: 31, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D4D3D9' },
  figure: { position: 'absolute', left: 0, right: 0, top: 91, alignItems: 'center' },
  unit: { position: 'absolute', left: '50%', top: 25, color: ax.soft, fontSize: 13, fontWeight: '500' },
  chip: {
    position: 'absolute',
    top: 150,
    alignSelf: 'center',
    height: 29,
    borderRadius: 14.5,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 8,
    backgroundColor: ax.chip,
    overflow: 'hidden',
    transitionProperty: 'width',
    transitionDuration: '340ms',
  },
  chipText: { position: 'absolute', left: 11, top: 0 },
  keys: { position: 'absolute', left: -7, right: -7, top: HEAD },
  listContent: { paddingHorizontal: 12, paddingTop: 7, paddingBottom: 8, gap: 9 },
  row: {
    height: 67,
    borderRadius: 22,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 16,
    paddingRight: 17,
    backgroundColor: ax.card,
    overflow: 'hidden',
  },
  rowText: { flex: 1, marginLeft: 9, color: ax.soft, fontSize: 17, fontWeight: '500', letterSpacing: -0.2 },
  window: { position: 'absolute', left: 0, right: 0, top: HEAD, overflow: 'hidden' },

  foot: { position: 'absolute', left: 0, right: 0, top: 0, flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 36, paddingTop: 26 },
  when: { width: 58, height: 46, borderRadius: 23, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: ax.segment, overflow: 'hidden' },
  clock: { marginLeft: -7, borderRadius: 12, backgroundColor: '#fff' },
  segments: { height: 44, borderRadius: 22, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 1, marginTop: 1, backgroundColor: ax.segment },
  segment: { width: 45, height: 44, alignItems: 'center', justifyContent: 'center' },
  thumb: { position: 'absolute', left: 3, height: 39, borderRadius: 20 },
  log: { width: 63, height: 43, marginTop: 1, borderRadius: 21.5, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  logText: { color: '#fff', fontSize: 16.5, fontWeight: '700' },

  page: { position: 'absolute', left: 0, right: 0, top: 0, borderRadius: 44, borderCurve: 'continuous', backgroundColor: ax.bg, boxShadow: '-6px 0 24px rgba(40,30,60,0.16)' },
  pageBack: { ...StyleSheet.absoluteFill, borderRadius: 44, borderCurve: 'continuous', overflow: 'hidden' },
  pageHead: { height: 87, paddingLeft: 15, paddingRight: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  pageTitle: { color: ax.ink, fontSize: 22, fontWeight: '600', letterSpacing: -0.4 },
  pageLine: { height: 2, marginHorizontal: 15, borderRadius: 1, backgroundColor: 'rgba(120,118,130,0.10)' },
  pageScroll: { flex: 1 },
  pageList: { paddingHorizontal: 15, paddingTop: 16, paddingBottom: 8, gap: 8.5 },
  item: {
    height: 56,
    borderRadius: 20,
    borderCurve: 'continuous',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: 'rgba(240,239,244,0.86)',
    overflow: 'hidden',
  },
  itemText: { color: ax.soft, fontSize: 17, fontWeight: '500', letterSpacing: -0.2 },
  cancelSlot: { position: 'absolute', left: 15, right: 15 },
  cancel: { height: 55, borderRadius: 27.5, alignItems: 'center', justifyContent: 'center', backgroundColor: '#D3D2D8', overflow: 'hidden' },
});
