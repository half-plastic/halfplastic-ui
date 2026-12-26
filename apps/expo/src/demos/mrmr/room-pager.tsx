import { useEffect, useImperativeHandle, useRef, useState, type ReactNode, type Ref } from 'react';
import { StyleSheet, useWindowDimensions, View, type LayoutChangeEvent } from 'react-native';
import Animated, {
  Extrapolation,
  interpolate,
  scrollTo,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { mr } from './theme';

export type PagerHandle = { goTo: (index: number) => void };

export type PagerTab = { key: string; title: string; unread?: boolean };

type Props = {
  tabs: PagerTab[];
  initial: number;
  /** Fires once a page has settled (after a swipe or a tap on a tab). */
  onSettle: (index: number) => void;
  renderPage: (index: number) => ReactNode;
  ref?: Ref<PagerHandle>;
};

const STRIP_H = 42;

function tick() {
  Haptics.selectionAsync();
}

/**
 * The room tabs: a strip of room names over full-width pages you swipe
 * between, Pinterest style.
 *
 * Everything that moves during a swipe runs on the UI thread off the pages'
 * scroll offset: the underline slides and stretches between tab widths, the
 * labels brighten as their page comes in, and the strip scrolls along to keep
 * the underline centred. React only hears about it once a page settles.
 */
export function RoomPager({ tabs, initial, onSettle, renderPage, ref }: Props) {
  const { width: W } = useWindowDimensions();
  const n = tabs.length;
  const inputs = tabs.map((_, i) => i);

  const pagerRef = useAnimatedRef<Animated.ScrollView>();
  const stripRef = useAnimatedRef<Animated.ScrollView>();

  /** Page position, 0…n-1, fractional mid-swipe. */
  const pos = useSharedValue(initial);
  const xs = useSharedValue<number[]>(inputs.map((i) => 16 + i * 90));
  const ws = useSharedValue<number[]>(inputs.map(() => 80));
  const stripContent = useSharedValue(0);
  const stripX = useSharedValue(0);
  /** Strip offset error when a move began, decayed to 0 as the move completes. */
  const from = useSharedValue({ p: initial, err: 0, span: 1 });
  const dragging = useSharedValue(false);

  const layouts = useRef<{ x: number; w: number }[]>([]);
  const settled = useRef(initial);

  // Pages mount lazily: the one you open on and its neighbours straight away,
  // the rest once the push animation is done.
  const [mountAll, setMountAll] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setMountAll(true), 520);
    return () => clearTimeout(t);
  }, []);

  /** Strip offset that centres the underline at page position p. */
  const ideal = (p: number) => {
    'worklet';
    const x = n > 1 ? interpolate(p, inputs, xs.get(), Extrapolation.CLAMP) : xs.get()[0];
    const w = n > 1 ? interpolate(p, inputs, ws.get(), Extrapolation.CLAMP) : ws.get()[0];
    return Math.min(Math.max(0, x + w / 2 - W / 2), Math.max(0, stripContent.get() - W));
  };

  const beginMove = (span: number) => {
    'worklet';
    const p = pos.get();
    from.set({ p, err: stripX.get() - ideal(p), span: Math.max(1, span) });
  };

  const settle = (i: number) => {
    if (i === settled.current) return;
    settled.current = i;
    onSettle(i);
  };

  const pageScroll = useAnimatedScrollHandler({
    onBeginDrag: () => {
      dragging.set(true);
      beginMove(1);
    },
    onScroll: (e) => {
      const p = e.contentOffset.x / W;
      pos.set(p);
      // Follow along, bleeding off whatever offset the strip had been
      // scrolled to by hand so it never jumps.
      const f = from.get();
      const t = Math.min(1, Math.abs(p - f.p) / f.span);
      scrollTo(stripRef, ideal(p) + f.err * (1 - t), 0, false);
    },
    onEndDrag: (e) => {
      const i = Math.round(e.contentOffset.x / W);
      // Let go exactly on a page: no momentum phase will follow.
      if (Math.abs(e.contentOffset.x - i * W) < 1) {
        dragging.set(false);
        scheduleOnRN(settle, i);
      }
    },
    onMomentumEnd: (e) => {
      dragging.set(false);
      scheduleOnRN(settle, Math.round(e.contentOffset.x / W));
    },
  });

  const stripScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      stripX.set(e.contentOffset.x);
    },
  });

  // A selection tick as each new page takes over mid-swipe.
  useAnimatedReaction(
    () => Math.round(pos.get()),
    (cur, prev) => {
      if (prev !== null && cur !== prev && dragging.get()) scheduleOnRN(tick);
    },
  );

  const goTo = (i: number) => {
    const target = Math.max(0, Math.min(n - 1, i));
    scheduleOnUI(() => {
      'worklet';
      beginMove(Math.abs(target - pos.get()));
      scrollTo(pagerRef, target * W, 0, true);
    });
    settle(target);
  };

  useImperativeHandle(ref, () => ({ goTo }));

  const onTabLayout = (i: number, e: LayoutChangeEvent) => {
    const { x, width } = e.nativeEvent.layout;
    layouts.current[i] = { x, w: width };
    if (layouts.current.filter(Boolean).length < n) return;
    xs.set(layouts.current.map((l) => l.x));
    ws.set(layouts.current.map((l) => l.w));
  };

  const underline = useAnimatedStyle(() => {
    const p = pos.get();
    const x = n > 1 ? interpolate(p, inputs, xs.get(), Extrapolation.CLAMP) : xs.get()[0];
    const w = n > 1 ? interpolate(p, inputs, ws.get(), Extrapolation.CLAMP) : ws.get()[0];
    return { width: w, transform: [{ translateX: x }] };
  });

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        ref={stripRef}
        horizontal
        showsHorizontalScrollIndicator={false}
        onScroll={stripScroll}
        scrollEventThrottle={16}
        onContentSizeChange={(w) => {
          stripContent.set(w);
          // First layout: start with the opening tab in view.
          if (initial > 0 && stripX.get() === 0) {
            scheduleOnUI(() => {
              'worklet';
              scrollTo(stripRef, ideal(initial), 0, false);
            });
          }
        }}
        style={styles.strip}
        contentContainerStyle={styles.stripContent}>
        {tabs.map((t, i) => (
          <Tab key={t.key} index={i} title={t.title} unread={t.unread} pos={pos} onPress={() => goTo(i)} onLayout={(e) => onTabLayout(i, e)} />
        ))}
        <Animated.View pointerEvents="none" style={[styles.underline, underline]} />
      </Animated.ScrollView>

      <Animated.ScrollView
        ref={pagerRef}
        horizontal
        pagingEnabled
        bounces={false}
        directionalLockEnabled
        showsHorizontalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentOffset={{ x: initial * W, y: 0 }}
        onScroll={pageScroll}
        scrollEventThrottle={16}
        style={styles.pages}>
        {tabs.map((t, i) => (
          <View key={t.key} style={{ width: W }}>
            {mountAll || Math.abs(i - initial) <= 1 ? renderPage(i) : null}
          </View>
        ))}
      </Animated.ScrollView>
    </View>
  );
}

type TabProps = {
  index: number;
  title: string;
  unread?: boolean;
  pos: SharedValue<number>;
  onPress: () => void;
  onLayout: (e: LayoutChangeEvent) => void;
};

function Tab({ index, title, unread, pos, onPress, onLayout }: TabProps) {
  // Brightens as its page slides in.
  const label = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(pos.get() - index), [0, 1], [1, 0.55], Extrapolation.CLAMP),
  }));
  return (
    <Pressable onPress={onPress} onLayout={onLayout} style={styles.tab} hitSlop={{ top: 6, bottom: 6 }}>
      <Animated.Text style={[styles.tabText, unread && styles.tabUnread, label]} numberOfLines={1}>
        {title}
      </Animated.Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  strip: { flexGrow: 0, height: STRIP_H, backgroundColor: mr.bg, zIndex: 2 },
  stripContent: { paddingHorizontal: 4, alignItems: 'center' },
  tab: { paddingHorizontal: 16, height: STRIP_H, justifyContent: 'center', alignItems: 'center', paddingBottom: 6 },
  tabText: { color: mr.text, fontSize: 14, fontWeight: '600' },
  // Colour only: a weight change would resize the label and nudge the strip.
  tabUnread: { color: mr.pink },
  underline: { position: 'absolute', left: 0, bottom: 2, height: 2, borderRadius: 1, backgroundColor: mr.text },
  pages: { flex: 1 },
});
