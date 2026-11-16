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

import type { Movie } from './data';
import type { Rect } from './home';
import { MoviePage } from './movie-page';
import { ds } from './theme';

/** Collapsed cards sit this far in from each side... */
const SIDE = 20;
/** ...with this gap between neighbours. */
const GAP = 8;
const OPEN = { duration: 520, dampingRatio: 0.92 } as const;
const CLOSE = { duration: 320, easing: Easing.bezier(0.4, 0, 0.2, 1) } as const;
const LOAD_MS = 650;

type Props = {
  list: Movie[];
  index: number;
  from: Rect;
  /** Where the tile for `id` is now, so the card can fly home into it. */
  measureTile: (id: string) => Promise<Rect | null>;
  onBook: (movie: Movie) => void;
  hyped: Set<string>;
  toggleHype: (id: string) => void;
  /** Something is pushed on top: stop the trailer. */
  covered: boolean;
  onClosed: () => void;
};

/**
 * Movie cards you can swipe between, the same mechanics as the Blinkit
 * product cards (District is built by the same team): the pager zooms out of
 * the tapped poster, each card is a full-screen page drawn scaled down, and
 * the active one snaps up to fill the screen once you scroll into it. The
 * difference is the hero: a muted trailer that plays on the card you're on.
 */
export function MoviePager({ list, index, from, measureTile, onBook, hyped, toggleHype, covered, onClosed }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const cardScale = (W - SIDE * 2) / W;
  const pitch = W - SIDE * 2 + GAP;
  const pad = (W - pitch) / 2;
  const top = insets.top + 16;
  const cardY = top - (H * (1 - cardScale)) / 2;

  const presented = useSharedValue(0);
  const leaving = useSharedValue(false);
  const origin = useSharedValue(from);
  const active = useSharedValue(index);
  const expand = useSharedValue(0);
  const expanded = useSharedValue(false);
  const [current, setCurrent] = useState(index);
  const [isExpanded, setIsExpanded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [closing, setClosing] = useState(false);
  const [landed, setLanded] = useState(false);
  const [muted, setMuted] = useState(true);

  useEffect(() => {
    let raf = requestAnimationFrame(() => {
      raf = requestAnimationFrame(() => {
        presented.set(withSpring(1, OPEN, (done) => done && scheduleOnRN(setLanded, true)));
      });
    });
    const t = setTimeout(() => setLoading(false), LOAD_MS);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(t);
    };
  }, [presented]);

  const close = async () => {
    if (closing) return;
    setClosing(true);
    leaving.set(true);
    expanded.set(false);
    expand.set(withTiming(0, CLOSE));
    const id = list[active.get()]?.id;
    const rect = id ? await measureTile(id) : null;
    origin.set(
      rect && rect.y > -rect.height && rect.y < H
        ? rect
        : { x: W * 0.3, y: H * 0.35, width: W * 0.4, height: W * 0.6 },
    );
    presented.set(withTiming(0, CLOSE, (done) => done && scheduleOnRN(onClosed)));
  };

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      active.set(Math.round(e.contentOffset.x / pitch));
    },
    onMomentumEnd: (e) => {
      scheduleOnRN(setCurrent, Math.round(e.contentOffset.x / pitch));
    },
  });

  const pagerStyle = useAnimatedStyle(() => {
    const p = presented.get();
    const r = origin.get();
    const k0 = r.width / (W - SIDE * 2);
    const tx0 = r.x + r.width / 2 - W / 2;
    const ty0 = r.y - H / 2 - k0 * (top - H / 2);
    return {
      // Glass won't draw under a translucent parent, so only the last moment
      // of the flight home fades.
      opacity: leaving.get() ? interpolate(p, [0, 0.18], [0, 1], 'clamp') : 1,
      transform: [{ translateX: tx0 * (1 - p) }, { translateY: ty0 * (1 - p) }, { scale: k0 + (1 - k0) * p }],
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
          {list.map((m, i) => (
            <View key={m.id} style={[styles.slot, { width: pitch, height: H }]}>
              {i === index || (landed && Math.abs(i - current) <= 1) ? (
                <View style={[styles.pageAnchor, { left: (pitch - W) / 2, width: W, height: H }]}>
                  <MoviePage
                    movie={m}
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
                    playing={landed && !closing && !covered && i === current}
                    muted={muted}
                    onToggleMute={() => setMuted((v) => !v)}
                    hyped={hyped.has(m.id)}
                    onHype={() => toggleHype(m.id)}
                    onBook={() => onBook(m)}
                    onClose={close}
                    onExpandedChange={setIsExpanded}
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
  backdrop: { backgroundColor: ds.pagerBg },
  slot: { overflow: 'visible' },
  pageAnchor: { position: 'absolute', top: 0 },
});
