import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import type { Product } from './data';
import { ProductPage } from './product-page';
import type { MeasureTile, OpenProduct, Rect } from './product-tile';
import { bk } from './theme';

/** Collapsed cards sit this far in from each side... */
const SIDE = 20;
/** ...with this gap between neighbours. */
const GAP = 8;
const OPEN = { duration: 520, dampingRatio: 0.92 } as const;
const CLOSE = { duration: 320, easing: Easing.bezier(0.4, 0, 0.2, 1) } as const;
const LOAD_MS = 600;
/** Longest the flight waits for the card's picture. */
const PICTURE_WAIT_MS = 250;
/**
 * Cards kept built on each side of the current one, so a run of quick swipes
 * never gets to one that isn't there yet.
 */
const REACH = 3;
/** Once landed, the cards further out are added one step at a time. */
const REACH_STEP_MS = 120;
/** A card has to stay current this long before the ones beside it get their shelves. */
const SETTLE_MS = 200;

type Props = {
  /** Handed back to `onExpandedChange` and `onClosed`. */
  id: number;
  list: Product[];
  index: number;
  from: Rect;
  measureTile: MeasureTile;
  onExpandedChange: (id: number, expanded: boolean) => void;
  /** A product on one of the page's shelves was tapped. */
  onOpenProduct: OpenProduct;
  onClosed: (id: number) => void;
};

/**
 * Product cards you can swipe between. The whole pager zooms out of the
 * tapped tile; each card is a full-screen page drawn scaled down, and the
 * active one snaps up to fill the screen once you scroll into it.
 */
export function ProductPager({ id, list, index, from, measureTile, onExpandedChange, onOpenProduct, onClosed }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardScale = (W - SIDE * 2) / W;
  const pitch = W - SIDE * 2 + GAP;
  const pad = (W - pitch) / 2;
  const top = insets.top + 16;
  const cardY = top - (H * (1 - cardScale)) / 2;

  const presented = useSharedValue(0);
  const shown = useSharedValue(false);
  const leaving = useSharedValue(false);
  const origin = useSharedValue(from);
  const active = useSharedValue(index);
  const expand = useSharedValue(0);
  const expanded = useSharedValue(false);
  const [current, setCurrent] = useState(index);
  const [settled, setSettled] = useState(index);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [ready, setReady] = useState(false);
  const [closing, setClosing] = useState(false);
  // Neighbours mount once the card has landed, so the flight's first frames
  // aren't spent building more than one page.
  const [reach, setReach] = useState(0);

  // The card opens over the tile, so it stays out of sight until its picture
  // is drawn; otherwise the pack blinks out for a frame or two.
  useEffect(() => {
    const t = setTimeout(() => setReady(true), PICTURE_WAIT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!ready) return;
    shown.set(true);
    // Wait two frames for the page to be on screen before starting the clock,
    // otherwise the spring is already part-way through when it first draws.
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        presented.set(withSpring(1, OPEN, (done) => done && scheduleOnRN(setReach, 1)));
      });
    });
    const t = setTimeout(() => setLoading(false), LOAD_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [ready, presented, shown]);

  useEffect(() => {
    if (reach === 0 || reach === REACH) return;
    const t = setTimeout(() => setReach(reach + 1), REACH_STEP_MS);
    return () => clearTimeout(t);
  }, [reach]);

  useEffect(() => {
    const t = setTimeout(() => setSettled(current), SETTLE_MS);
    return () => clearTimeout(t);
  }, [current]);

  const expandedChange = (v: boolean) => {
    setIsExpanded(v);
    onExpandedChange(id, v);
  };

  const close = async () => {
    if (closing) return;
    setClosing(true);
    leaving.set(true);
    expanded.set(false);
    expand.set(withTiming(0, CLOSE));
    onExpandedChange(id, false);
    const product = list[active.get()];
    const rect = product ? await measureTile(product.id) : null;
    // Off-screen tile (or none): shrink into the middle instead.
    origin.set(
      rect && rect.y > -rect.height && rect.y < H && rect.x > -rect.width / 2 && rect.x < W - rect.width / 2
        ? rect
        : { x: W * 0.3, y: H * 0.35, width: W * 0.4, height: W * 0.5 },
    );
    presented.set(withTiming(0, CLOSE, (done) => done && scheduleOnRN(onClosed, id)));
  };

  const count = list.length;
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const at = Math.min(count - 1, Math.max(0, Math.round(e.contentOffset.x / pitch)));
      if (at === active.get()) return;
      active.set(at);
      // As the card crosses the middle, not when the scroll ends: catch it
      // mid-glide with the next swipe and it never does.
      scheduleOnRN(setCurrent, at);
    },
  });

  // The card's top-centre travels from the tile's top-centre; scale goes
  // from tile width to card width. Everything else in the pager rides along.
  const pagerStyle = useAnimatedStyle(() => {
    const p = presented.get();
    const r = origin.get();
    const k0 = r.width / (W - SIDE * 2);
    const tx0 = r.x + r.width / 2 - W / 2;
    const ty0 = r.y - H / 2 - k0 * (top - H / 2);
    return {
      // No fade on the way in: liquid glass won't draw under a translucent
      // parent, and the card starts exactly over the tile anyway. Only the
      // last moment of the flight home dissolves into the tile.
      opacity: leaving.get() ? interpolate(p, [0, 0.18], [0, 1], 'clamp') : 1,
      transform: [
        // Parked off screen, not transparent: glass won't draw under a see-through parent.
        { translateX: tx0 * (1 - p) + (shown.get() ? 0 : W * 3) },
        { translateY: ty0 * (1 - p) },
        { scale: k0 + (1 - k0) * p },
      ],
    };
  });
  const backdropStyle = useAnimatedStyle(() => ({ opacity: presented.get() }));

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents={closing ? 'none' : 'auto'}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdropStyle]} />
      <Animated.View style={[StyleSheet.absoluteFill, pagerStyle]}>
        <Animated.ScrollView
          horizontal
          onScroll={onScroll}
          scrollEventThrottle={16}
          scrollEnabled={!isExpanded}
          snapToInterval={pitch}
          decelerationRate="fast"
          disableIntervalMomentum
          showsHorizontalScrollIndicator={false}
          contentOffset={{ x: index * pitch, y: 0 }}
          contentContainerStyle={{ paddingHorizontal: pad }}>
          {list.map((p, i) => (
            <View key={p.id} style={[styles.slot, { width: pitch, height: H }]}>
              {Math.abs(i - current) <= reach ? (
                <View style={[styles.pageAnchor, { left: (pitch - W) / 2, width: W, height: H }]}>
                  <ProductPage
                    product={p}
                    index={i}
                    width={W}
                    height={H}
                    cardScale={cardScale}
                    cardY={cardY}
                    push={SIDE + GAP}
                    active={active}
                    expand={expand}
                    expanded={expanded}
                    loading={loading && i === index}
                    full={Math.abs(i - settled) <= 1}
                    onPackDisplay={() => setReady(true)}
                    onClose={close}
                    onExpandedChange={expandedChange}
                    onOpenProduct={onOpenProduct}
                  />
                </View>
              ) : null}
            </View>
          ))}
        </Animated.ScrollView>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  backdrop: { backgroundColor: bk.pagerBg },
  slot: { overflow: 'visible' },
  pageAnchor: { position: 'absolute', top: 0 },
});
