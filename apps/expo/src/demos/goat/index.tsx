import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedRef, useSharedValue, withSpring } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import * as Haptics from '@/utils/haptics';
import { LAST, PER_PAGE } from './data';
import { Page } from './page';
import { Store } from './store';
import { fontSources, SLIDE, STEP, useLayout } from './theme';

/** How long a price takes to come in once you stop on a shoe. */
const PRICE = 380;
const WARM = 700;

/**
 * GOAT's Skate store: a blue page of shoes, and a black one that slides up over
 * it with the shoe you tapped. The black page is always there, below the
 * screen, with every shoe in its pager, so nothing loads on the way.
 */
export function GoatScreen() {
  const [ready] = useFonts(fontSources);
  const l = useLayout();
  const [open, setOpen] = useState(false);
  const [at, setAt] = useState(0);
  const [priced, setPriced] = useState<ReadonlySet<number>>(() => new Set());

  const grid = useAnimatedRef<Animated.ScrollView>();
  const pager = useAnimatedRef<Animated.ScrollView>();
  const strip = useAnimatedRef<Animated.ScrollView>();
  const y = useSharedValue(l.H);
  const current = useSharedValue(0);
  /** Lays the page over the grid, too faint to see, until it has been drawn once. Without it the first opening stutters. */
  const warming = useSharedValue(true);
  useEffect(() => {
    if (!ready) return;
    const t = setTimeout(() => warming.set(false), WARM);
    return () => clearTimeout(t);
  }, [ready, warming]);

  // A shoe you stop on gets its price, and so do the two next to it. One you race past keeps a bare “Buy Now”.
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => setPriced((p) => new Set([...p, at - 1, at, at + 1])), PRICE);
    return () => clearTimeout(t);
  }, [at, open]);

  const raf = useRef(0);
  useEffect(() => () => cancelAnimationFrame(raf.current), []);

  const onOpen = (i: number) => {
    // Set first, so that the two scrolls below count as already there and don't tick.
    current.set(i);
    warming.set(false);
    setAt(i);
    setPriced((p) => (p.has(i) ? p : new Set([...p, i])));
    setOpen(true);
    pager.current?.scrollTo({ y: i * l.pitch, animated: false });
    strip.current?.scrollTo({ y: i * STEP, animated: false });
    // Off once the page has become this shoe's.
    cancelAnimationFrame(raf.current);
    raf.current = requestAnimationFrame(() => {
      raf.current = requestAnimationFrame(() => y.set(withSpring(0, SLIDE)));
    });
  };

  const leave = (i: number) => {
    setOpen(false);
    // The grid turns to the shoe you ended on while it is still out of sight.
    grid.current?.scrollTo({ x: Math.floor(i / PER_PAGE) * l.W, animated: false });
  };
  const onRelease = (gone: boolean, velocity: number) => {
    'worklet';
    y.set(withSpring(gone ? l.H : 0, { ...SLIDE, velocity }));
    if (gone) scheduleOnRN(leave, current.get());
  };
  const onClose = () => {
    cancelAnimationFrame(raf.current);
    leave(current.get());
    y.set(withSpring(l.H, SLIDE));
  };

  const cross = (i: number) => {
    Haptics.selectionAsync();
    setAt(Math.min(LAST, i));
  };
  const onCross = (i: number) => {
    'worklet';
    scheduleOnRN(cross, i);
  };

  if (!ready) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar style="light" />
      <Store l={l} live={!open} pager={grid} onOpen={onOpen} />
      <Page l={l} open={open} at={at} priced={priced} y={y} warming={warming} current={current} pager={pager} strip={strip} onCross={onCross} onRelease={onRelease} onClose={onClose} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#00000A', overflow: 'hidden' },
});
