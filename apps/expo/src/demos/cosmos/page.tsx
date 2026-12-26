import { Image } from 'expo-image';
import { useEffect, useMemo, useRef, type ComponentType, type ReactNode } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  interpolate,
  scrollTo,
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnUI } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Dots, Price, T } from './bits';
import { moreLike, type Item } from './data';
import type { Flight } from './flight';
import { masonry, type Rect } from './layout';
import { useStage } from './stage';
import { Tile } from './tile';
import { co, FOLD, HEADER_H, MARGIN, RADIUS, WORDS_H } from './theme';

/** The buttons fold when the picture has this much left under the header, the thumbnail comes with this much. */
const FOLD_AT = 33;
const SWAP_AT = 8;
const PULL = 90;
const FLICK = 500;
/** How many of the pictures below are there from the start; the rest wait for the landing. */
const FIRST = 4;

type Props = {
  id: number;
  item: Item;
  from: Rect;
  flight: Flight;
  landed: boolean;
  /** What lets this page open others over itself. */
  Layer: ComponentType<{ below: SharedValue<boolean>; children: ReactNode }>;
};

export function Page({ id, item, from, flight, landed, Layer }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { up, push } = useStage();
  const { x, y, w, p, tile, held, restX, restY, restW, launch, back } = flight;
  const restH = Math.round(restW * item.ratio);
  const { placed, height } = useMemo(() => masonry(moreLike(item), W), [item, W]);

  const scroller = useAnimatedRef<Animated.ScrollView>();
  const scrollY = useSharedValue(0);
  const at = useSharedValue(0);
  const folded = useSharedValue(false);
  const swap = useSharedValue(0);

  // Leaves the tile once the picture is really there to see.
  const launched = useRef(false);
  const go = () => {
    if (launched.current) return;
    launched.current = true;
    scheduleOnUI(launch, from, item.id);
  };
  useEffect(() => {
    push({
      id,
      item,
      toTop: () =>
        scheduleOnUI(() => {
          'worklet';
          scrollTo(scroller, 0, 0, true);
        }),
    });
    const t = setTimeout(go, 160);
    return () => clearTimeout(t);
    // Once, as the page arrives.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const goBack = () =>
    scheduleOnUI(() => {
      'worklet';
      back(0, scrollY.get() < 0.5);
    });

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      scrollY.set(e.contentOffset.y);
    },
  });
  const onSwipe = useAnimatedScrollHandler((e) => {
    at.set(e.contentOffset.x / restW);
  });
  /** How much of the picture is left under the header. */
  const left = restY + restH - insets.top - HEADER_H;
  useAnimatedReaction(
    () => scrollY.get() > left - FOLD_AT,
    (now, before) => {
      if (before === null || now === before) return;
      folded.set(now);
      up.set(withSpring(now ? 1 : 0, FOLD));
    },
  );
  useAnimatedReaction(
    () => scrollY.get() > left - SWAP_AT,
    (now, before) => {
      if (before === null || now === before) return;
      swap.set(withTiming(now ? 1 : 0, { duration: 170 }));
    },
  );

  // Alongside the page's own scrolling: takes the picture only when the page is at its top.
  const holding = useSharedValue(false);
  const scroll = useNativeGesture({});
  const pull = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: 8,
    failOffsetX: [-14, 14],
    onActivate: () => {
      'worklet';
      holding.set(false);
    },
    onUpdate: (e) => {
      'worklet';
      if (!holding.get()) {
        if (scrollY.get() > 0.5) return;
        holding.set(true);
        flight.take(e.absoluteX, e.absoluteY);
        return;
      }
      flight.drag(e.absoluteX, e.absoluteY);
    },
    onDeactivate: (e) => {
      'worklet';
      if (!holding.get()) return;
      holding.set(false);
      if ((e.translationY > PULL && e.velocityY > -FLICK) || e.velocityY > FLICK) flight.goHome(e.velocityX, e.velocityY);
      else flight.settle(e.velocityX, e.velocityY);
    },
  });
  const edge = usePanGesture({
    hitSlop: { left: 0, width: 28 },
    activeOffsetX: 8,
    failOffsetY: [-20, 20],
    onUpdate: (e) => {
      'worklet';
      flight.dragSlide(e.translationX);
    },
    onDeactivate: (e) => {
      'worklet';
      flight.dropSlide(e.translationX, e.velocityX);
    },
  });

  /** The picture's height on screen: it uncrops from the tile's shape to the page's as it grows. */
  const h = useDerivedValue(() => {
    const t = tile.get();
    return w.get() * interpolate(p.get(), [0, 1], [t.height / t.width, item.ratio], 'clamp');
  });
  const still = useAnimatedProps(() => ({ scrollEnabled: !held.get() }));
  const paper = useAnimatedStyle(() => ({ opacity: p.get() }));
  const frame = useAnimatedStyle(() => {
    const k = w.get() / restW;
    const r = interpolate(p.get(), [0, 0.6], [RADIUS, 0], 'clamp');
    return {
      height: h.get() / k,
      borderRadius: r / k,
      transform: [{ translateX: x.get() - restX }, { translateY: y.get() - restY }, { scale: k }],
    };
  });
  const centred = useAnimatedStyle(() => ({ transform: [{ translateY: (h.get() / (w.get() / restW) - restH) / 2 }] }));
  // A picture swiped on from the first hands back to it on the way home.
  const cover = useAnimatedStyle(() => ({ opacity: at.get() > 0.5 ? interpolate(p.get(), [0.1, 0.6], [1, 0], 'clamp') : 0 }));

  // The words keep their size and hang off the picture's corners.
  const dotsStyle = useAnimatedStyle(() => ({
    opacity: p.get() * p.get(),
    transform: [{ translateX: x.get() + w.get() / 2 - W / 2 }, { translateY: y.get() + h.get() - restY - restH }],
  }));
  const wordsStyle = useAnimatedStyle(() => ({
    opacity: p.get() * p.get(),
    transform: [{ translateX: x.get() - restX }, { translateY: y.get() + h.get() - restY - restH }],
  }));
  const shopStyle = useAnimatedStyle(() => ({
    opacity: p.get() * p.get(),
    transform: [{ translateX: x.get() + w.get() - restX - restW }, { translateY: y.get() + h.get() - restY - restH }],
  }));
  const gridStyle = useAnimatedStyle(() => ({
    opacity: p.get() * p.get(),
    transform: [{ translateY: interpolate(p.get(), [0, 1], [30, 0], 'clamp') }],
  }));

  const pageStyle = useAnimatedStyle(flight.page);
  const headerStyle = useAnimatedStyle(() => ({ opacity: p.get() }));
  const nameStyle = useAnimatedStyle(() => ({ opacity: 1 - swap.get() }));
  const thumbStyle = useAnimatedStyle(() => ({ opacity: swap.get() }));

  const pages = item.pictures.length;

  return (
    <GestureDetector gesture={edge}>
      <Animated.View style={[styles.fill, pageStyle]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.paper, paper]} />
        <Layer below={folded}>
          <GestureDetector gesture={pull}>
            <View style={styles.fill}>
              <GestureDetector gesture={scroll}>
                <Animated.ScrollView
                  ref={scroller}
                  animatedProps={still}
                  onScroll={onScroll}
                  scrollEventThrottle={16}
                  bounces={false}
                  contentInsetAdjustmentBehavior="never"
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{ height: Math.max(H, restY + restH + WORDS_H + height + insets.bottom + 70) }}>
                  <Animated.View style={[styles.grid, { top: restY + restH + WORDS_H }, gridStyle]}>
                    {(landed ? placed : placed.slice(0, FIRST)).map(({ item: other, rect }) => (
                      <Tile
                        key={other.id}
                        item={other}
                        width={rect.width}
                        height={rect.height}
                        style={{ position: 'absolute', left: rect.x, top: rect.y }}
                      />
                    ))}
                  </Animated.View>

                  <Animated.View pointerEvents="none" style={[styles.dots, { top: restY + restH + 12 }, dotsStyle]}>
                    {pages > 1 && <Dots count={pages} at={at} />}
                  </Animated.View>
                  <Animated.View style={[styles.words, { top: restY + restH + 25 }, wordsStyle]}>
                    <T size={17.8} weight="medium" numberOfLines={1}>
                      {item.title}
                    </T>
                    <View style={styles.line}>
                      <T size={15.4} color={co.soft} numberOfLines={1}>
                        {item.price ? `${item.maker} · ` : `Saved in ${item.maker}`}
                      </T>
                      {item.price && <Price now={item.price} was={item.was} size={15.4} gap={8} />}
                    </View>
                  </Animated.View>
                  {item.price && (
                    <Animated.View style={[styles.shopAt, { top: restY + restH + 33 }, shopStyle]}>
                      <Pressable
                        style={[styles.shop, { backgroundColor: item.color }]}
                        hitSlop={8}
                        accessibilityRole="button"
                        accessibilityLabel={`Shop ${item.title}`}>
                        <T size={14} weight="semibold" color="#FFFFFF">
                          Shop
                        </T>
                        <Icon sf="arrow.up.right" ion="arrow-up" size={12} color="#FFFFFF" weight="semibold" />
                      </Pressable>
                    </Animated.View>
                  )}

                  <Animated.View style={[styles.picture, { left: restX, top: restY, width: restW }, frame]}>
                    <Animated.View style={[{ width: restW, height: restH }, centred]}>
                      <Animated.ScrollView
                        horizontal
                        pagingEnabled
                        bounces={false}
                        scrollEnabled={pages > 1}
                        scrollsToTop={false}
                        showsHorizontalScrollIndicator={false}
                        scrollEventThrottle={16}
                        onScroll={onSwipe}>
                        {item.pictures.map((source, i) => (
                          <Image
                            key={i}
                            source={source}
                            style={{ width: restW, height: restH }}
                            contentFit="cover"
                            onDisplay={i === 0 ? go : undefined}
                          />
                        ))}
                      </Animated.ScrollView>
                      {pages > 1 && (
                        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, cover]}>
                          <Image source={item.pictures[0]} style={StyleSheet.absoluteFill} contentFit="cover" />
                        </Animated.View>
                      )}
                    </Animated.View>
                  </Animated.View>
                </Animated.ScrollView>
              </GestureDetector>

              <Animated.View pointerEvents="box-none" style={[styles.header, { height: insets.top + HEADER_H }, headerStyle]}>
                <Pressable
                  onPress={goBack}
                  style={styles.back}
                  hitSlop={6}
                  accessibilityRole="button"
                  accessibilityLabel="Back">
                  <Icon sf="chevron.left" ion="chevron-back" size={19} color={co.text} weight="medium" />
                </Pressable>
                <Animated.View pointerEvents="none" style={[styles.middle, nameStyle]}>
                  <Text style={[styles.mark, item.mark ?? styles.plain]} numberOfLines={1}>
                    {item.header ?? item.maker}
                  </Text>
                </Animated.View>
                <Animated.View pointerEvents="none" style={[styles.middle, thumbStyle]}>
                  <Image source={item.pictures[0]} style={styles.thumb} contentFit="cover" />
                </Animated.View>
              </Animated.View>
            </View>
          </GestureDetector>
        </Layer>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  paper: { backgroundColor: co.bg },
  picture: { position: 'absolute', overflow: 'hidden', transformOrigin: 'top left', backgroundColor: co.hold },
  dots: { position: 'absolute', left: 0, right: 0 },
  words: { position: 'absolute', left: MARGIN, right: 116, gap: 3 },
  line: { flexDirection: 'row' },
  shopAt: { position: 'absolute', right: MARGIN },
  shop: { width: 84, height: 36, borderRadius: 18, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center' },
  grid: { position: 'absolute', left: 0, right: 0 },
  header: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: co.bg },
  back: {
    position: 'absolute',
    left: MARGIN,
    bottom: HEADER_H - 51.5,
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: co.round,
    paddingRight: 2,
  },
  middle: { position: 'absolute', left: 70, right: 70, bottom: HEADER_H - 54.5, height: 50, alignItems: 'center', justifyContent: 'center' },
  mark: { color: '#111111' },
  plain: { fontFamily: 'Cosmos-500', fontSize: 16 },
  thumb: { width: 30, height: 35, borderRadius: RADIUS },
});

