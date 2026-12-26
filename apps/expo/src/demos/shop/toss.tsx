import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, interpolate, useAnimatedStyle, useSharedValue, withDelay, withSequence, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { cartCentre } from './bar-places';
import { Shot } from './bits';
import type { Product } from './data';
import { FLY, RISE, TOSS } from './theme';

/** Side of the card once it lies in the cart. */
const IN_CART = 8.5;
/** Where in the round button the basket is, from the button's middle: the card comes in over its edge and drops. */
const RIM = { x: -2, y: -7 };
const BASKET = { x: 1.2, y: -0.6 };

/** The values behind one add to cart. Nothing here is React state, so the page keeps its own pace. */
export function useToss() {
  /** The page it was started from; its picture steps aside for the card. */
  const id = useSharedValue(-1);
  const picture = useSharedValue(1);
  const alpha = useSharedValue(0);
  const rise = useSharedValue(0);
  const fly = useSharedValue(0);
  const sink = useSharedValue(0);
  /** Scale of the cart button. */
  const bump = useSharedValue(1);
  const from = useSharedValue({ x: 0, y: 0 });

  const start = (pageId: number, centre: { x: number; y: number }, landed: () => void) => {
    'worklet';
    id.set(pageId);
    from.set(centre);
    alpha.set(0);
    rise.set(0);
    fly.set(0);
    sink.set(0);
    rise.set(withDelay(TOSS.rise, withSpring(1, RISE)));
    alpha.set(withDelay(TOSS.rise, withTiming(1, { duration: TOSS.fade })));
    picture.set(
      withSequence(
        withDelay(TOSS.rise, withTiming(0, { duration: 220 })),
        withDelay(TOSS.fly + TOSS.refill - TOSS.rise - 220, withTiming(1, { duration: 16 })),
      ),
    );
    fly.set(
      withDelay(
        TOSS.fly,
        withTiming(1, { duration: TOSS.flight, easing: FLY }, (done) => {
          if (done) scheduleOnRN(landed);
        }),
      ),
    );
    sink.set(withDelay(TOSS.fly + TOSS.flight - 30, withTiming(1, { duration: 130, easing: Easing.out(Easing.back(2)) })));
    bump.set(
      withDelay(
        TOSS.bump,
        withSequence(
          withTiming(1.32, { duration: 135, easing: Easing.out(Easing.quad) }),
          withTiming(1, { duration: 145, easing: Easing.inOut(Easing.quad) }),
        ),
      ),
    );
  };

  /** The count takes the card's place in the basket. */
  const clear = () => {
    'worklet';
    alpha.set(0);
    id.set(-1);
    picture.set(1);
  };

  return { id, picture, alpha, rise, fly, sink, bump, from, start, clear };
}

export type Toss = ReturnType<typeof useToss>;

/** The white card that carries the product from its page into the cart. Lies over everything. */
export function TossCard({ toss, product }: { toss: Toss; product: Product | null }) {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { alpha, rise, fly, sink, bump, from } = toss;
  const side = W / 2;
  const cart = cartCentre(W, H, insets.bottom);

  const style = useAnimatedStyle(() => {
    const f = fly.get();
    const s = sink.get();
    const b = bump.get();
    const o = from.get();
    const toX = cart.x + (RIM.x + (BASKET.x - RIM.x) * s) * b;
    const toY = cart.y + (RIM.y + (BASKET.y - RIM.y) * s) * b;
    // It gets small a little sooner than it gets there.
    const shrink = 1 + (IN_CART / side - 1) * Math.pow(f, 0.8);
    return {
      opacity: alpha.get(),
      transform: [
        { translateX: o.x + (toX - o.x) * f - side / 2 },
        { translateY: o.y + (toY - o.y) * f - side / 2 },
        { scale: interpolate(rise.get(), [0, 1], [0.62, 1]) * shrink * b },
      ],
    };
  });
  const shade = useAnimatedStyle(() => ({ opacity: interpolate(fly.get(), [0.5, 0.95], [1, 0], 'clamp') }));

  return (
    <Animated.View pointerEvents="none" style={[styles.card, { width: side, height: side }, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
      <View style={[StyleSheet.absoluteFill, styles.face]}>{product && <Shot product={product} size={side} />}</View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: { position: 'absolute', left: 0, top: 0 },
  shade: { borderRadius: 10, borderCurve: 'continuous', boxShadow: '0 8px 30px rgba(0,0,0,0.13)' },
  face: { borderRadius: 10, borderCurve: 'continuous', backgroundColor: '#FDFDFD', overflow: 'hidden' },
});
