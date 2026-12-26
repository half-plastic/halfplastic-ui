import { Image } from 'expo-image';
import { useEffect, useRef, useState } from 'react';
import { Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureDetector, useNativeGesture, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  useAnimatedProps,
  useAnimatedReaction,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  interpolate,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { HeartIcon, Rating, Shot, T, TileFace } from './bits';
import { STORE } from './data';
import { useFlight } from './flight';
import { Details } from './page-details';
import { Buy, SaveAndShare } from './page-buy';
import { useStage, type OpenPage } from './stage';
import { StoreInitials } from './store-sign';
import { metrics, money, sh } from './theme';

const PULL = 90;
const FLICK = 500;

type Props = {
  page: OpenPage;
  /** Lies straight over the feed, which steps back for it. */
  first: boolean;
  /** Hands over a way to send the page home. */
  register: (id: number, close: () => void) => () => void;
  onLeaving: (id: number) => void;
  /** Taken hold of on its way home, so it is open again. */
  onCaught: (id: number) => void;
  onGone: (id: number) => void;
};

/** A product's page: one card that grows out of its tile and goes back into it, everything in it to scale. */
export function Page({ page, first, register, onLeaving, onCaught, onGone }: Props) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { product, from, id, tile } = page;
  const { depth, grip, hidden, toss, saved, swiped, orders } = useStage();
  const flight = useFlight(from);
  const { w, h, cx, y, p, face, solid, shown, held, leaving } = flight;
  const side = W - metrics.gutter * 2;
  const scrollY = useSharedValue(0);

  const gone = () => {
    'worklet';
    if (hidden.get() === tile) hidden.set('');
    scheduleOnRN(onGone, id);
  };
  const goHome = (vx: number, vy: number) => {
    'worklet';
    if (leaving.get()) return;
    hidden.set(tile);
    flight.goHome(vx, vy, gone);
    scheduleOnRN(onLeaving, id);
  };

  // Lifts off once the tile's picture has been drawn on this side too.
  const launched = useRef(false);
  const onReady = () => {
    if (launched.current) return;
    launched.current = true;
    scheduleOnUI(() => {
      'worklet';
      hidden.set(tile);
      flight.launch();
    });
  };
  // The foot of the page is a long way below the edge of the screen and can wait until the page has landed.
  const [landed, setLanded] = useState(false);
  useEffect(() => {
    const t = [setTimeout(onReady, 160), setTimeout(() => setLanded(true), 620)];
    return () => t.forEach(clearTimeout);
    // Once; the first in case the picture never says it is there.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(
    () =>
      register(id, () =>
        scheduleOnUI(() => {
          'worklet';
          goHome(0, 0);
        }),
      ),
    // The way home doesn't change while the page is up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  useAnimatedReaction(
    () => p.get(),
    (now) => {
      if (first) depth.set(now);
    },
  );

  useAnimatedReaction(
    () => solid.get(),
    (now, before) => {
      if (now !== before) grip.set(now);
    },
  );

  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });

  // Alongside the page's own scrolling: takes the card only while the page is at its top.
  const holding = useSharedValue(false);
  const scroll = useNativeGesture({});
  const take = (x: number, y: number) => {
    'worklet';
    holding.set(true);
    swiped.set(true);
    if (leaving.get()) scheduleOnRN(onCaught, id);
    flight.take(x, y);
  };
  const touched = () => {
    'worklet';
    swiped.set(false);
  };
  const drop = (vx: number, vy: number, dx: number, dy: number) => {
    'worklet';
    if (!holding.get()) return;
    holding.set(false);
    held.set(false);
    const far = Math.max(dx, dy) > PULL && Math.max(vx, vy) > -FLICK;
    if (far || Math.max(vx, vy) > FLICK) goHome(vx, vy);
    else flight.settle(vx, vy);
  };
  const pull = usePanGesture({
    simultaneousWith: scroll,
    activeOffsetY: 8,
    failOffsetX: [-14, 14],
    onBegin: touched,
    onUpdate: (e) => {
      'worklet';
      if (!holding.get()) {
        if (scrollY.get() > 0.5) return;
        take(e.absoluteX, e.absoluteY);
        return;
      }
      flight.drag(e.absoluteX, e.absoluteY);
    },
    onDeactivate: (e) => {
      'worklet';
      drop(e.velocityX, e.velocityY, 0, e.translationY);
    },
  });
  const edge = usePanGesture({
    hitSlop: { left: 0, width: 28 },
    activeOffsetX: 8,
    failOffsetY: [-20, 20],
    onUpdate: (e) => {
      'worklet';
      if (!holding.get()) {
        take(e.absoluteX, e.absoluteY);
        return;
      }
      flight.drag(e.absoluteX, e.absoluteY);
    },
    onDeactivate: (e) => {
      'worklet';
      drop(e.velocityX, e.velocityY, e.translationX, 0);
    },
  });

  const still = useAnimatedProps(() => ({ scrollEnabled: !held.get() && !leaving.get() }));
  const dim = useAnimatedStyle(() => ({ opacity: interpolate(p.get(), [0, 1], [0, 0.14], 'clamp') }));
  const card = useAnimatedStyle(() => {
    const k = w.get() / W;
    return {
      height: h.get() / k,
      transform: [{ translateX: shown.get() ? cx.get() - w.get() / 2 : W * 3 }, { translateY: y.get() }, { scale: k }],
    };
  });
  const round = useAnimatedStyle(() => ({
    // Square once it fills the screen, whose own corners take over.
    borderRadius: p.get() > 0.9995 ? 0 : interpolate(p.get(), [0, 0.35, 0.9, 1], [metrics.tileRadius, 26, 36, DISPLAY_CORNER_RADIUS], 'clamp') / (w.get() / W),
  }));
  const shadow = useAnimatedStyle(() => ({ opacity: interpolate(p.get(), [0, 0.3, 0.92, 1], [0, 1, 1, 0], 'clamp') }));
  const body = useAnimatedStyle(() => ({ opacity: Math.max(solid.get(), interpolate(p.get(), [0.05, 0.2, 0.42, 0.62], [0, 0.35, 0.72, 1], 'clamp')) }));
  const cover = useAnimatedStyle(() => ({ opacity: face.get() }));
  // The heart keeps its size and its place in the card's corner, and only fades.
  const heart = useAnimatedStyle(() => {
    const k = w.get() / W;
    return { opacity: interpolate(p.get(), [0, 0.45], [1, 0], 'clamp'), right: 11.3 / k, bottom: 11.3 / k, transform: [{ scale: 1 / k }] };
  });
  const shot = useAnimatedStyle(() => ({ opacity: toss.id.get() === id ? toss.picture.get() : 1 }));

  const pictureCentre = insets.top + metrics.pictureTop + side / 2;

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.dim, dim]} />
      <GestureDetector gesture={edge}>
        <Animated.View style={[styles.card, { width: W }, card]}>
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.shadow, round, shadow]} />
          <Animated.View style={[StyleSheet.absoluteFill, styles.clip, round]}>
            <Animated.View style={[styles.body, { width: W, height: H }, body]}>
              <GestureDetector gesture={pull}>
                <View style={styles.fill}>
                  <GestureDetector gesture={scroll}>
                    <Animated.ScrollView
                      animatedProps={still}
                      onScroll={onScroll}
                      scrollEventThrottle={16}
                      contentInsetAdjustmentBehavior="never"
                      showsVerticalScrollIndicator={false}
                      contentContainerStyle={{ paddingTop: insets.top + 9, paddingBottom: insets.bottom + 96 }}>
                      <View style={styles.header}>
                        <Pressable style={styles.store} accessibilityRole="button" accessibilityLabel={STORE.name}>
                          <StoreInitials />
                          <View style={styles.names}>
                            <T size={13.9} weight="semibold" line={18}>
                              {STORE.name}
                            </T>
                            <Rating score={STORE.score} count={STORE.ratings} size={11.8} />
                          </View>
                        </Pressable>
                        <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel="More" style={styles.more}>
                          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={23.5} color={sh.text} weight="bold" />
                        </Pressable>
                      </View>

                      <Animated.ScrollView
                        horizontal
                        style={{ height: side, marginTop: 8 }}
                        snapToInterval={side + metrics.gap}
                        decelerationRate="fast"
                        scrollsToTop={false}
                        showsHorizontalScrollIndicator={false}
                        contentContainerStyle={styles.pictures}>
                        <View style={[styles.picture, { width: side, height: side }]}>
                          <Animated.View style={shot}>
                            <Shot product={product} size={side} />
                          </Animated.View>
                        </View>
                        <Image source={product.detail} style={[styles.picture, { width: side, height: side }]} contentFit="cover" />
                      </Animated.ScrollView>
                      <View style={styles.info}>
                        <View style={styles.title}>
                          <T size={15.2} weight="semibold" line={24}>
                            {product.title}
                          </T>
                          <SaveAndShare
                            product={product}
                            onShare={() => Share.share({ message: `${product.title}, ${money(product.price)} at ${STORE.name}` }).catch(() => {})}
                          />
                        </View>
                        <Buy key={orders} page={page} pictureCentre={pictureCentre} scrollY={scrollY} />
                      </View>
                      <Details product={product} pageId={id} foot={landed} />
                    </Animated.ScrollView>
                  </GestureDetector>
                </View>
              </GestureDetector>
            </Animated.View>
            <Animated.View pointerEvents="none" style={[styles.face, { transform: [{ scale: W / from.width }] }, cover]}>
              <TileFace
                product={product}
                size={from.width}
                tag={first}
                onDisplay={onReady}
              />
            </Animated.View>
            <Animated.View pointerEvents="none" style={[styles.heart, heart]}>
              <HeartIcon on={saved.has(product.id)} />
            </Animated.View>
          </Animated.View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  dim: { backgroundColor: '#000000' },
  card: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' },
  shadow: { borderCurve: 'continuous', boxShadow: '0 6px 34px rgba(0,0,0,0.28)' },
  clip: { overflow: 'hidden', borderCurve: 'continuous' },
  body: { position: 'absolute', left: 0, top: 0, backgroundColor: sh.page },
  face: { position: 'absolute', left: 0, top: 0, transformOrigin: 'top left' },
  heart: {
    position: 'absolute',
    transformOrigin: 'bottom right',
    width: 31.3,
    height: 31.3,
    borderRadius: 15.65,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: sh.heart,
  },
  header: { height: 42, marginHorizontal: metrics.gutter, flexDirection: 'row', alignItems: 'center' },
  store: { flexDirection: 'row', alignItems: 'center' },
  names: { marginLeft: 9.2 },
  more: { marginLeft: 'auto', marginRight: 12 },
  pictures: { paddingHorizontal: metrics.gutter, gap: metrics.gap },
  picture: { borderRadius: 11, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#F4F4F4' },
  info: { marginHorizontal: metrics.gutter },
  title: { marginTop: 29, paddingRight: 104 },
});
