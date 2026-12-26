import { BottomSheet, RNHostView } from '@expo/ui';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import { GestureHandlerRootView, ScrollView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, withDelay, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { GesturePressable as Pressable } from '@/components/pressable';
import { HeartIcon, Shot, Stars, T } from './bits';
import { SUGGESTIONS, type Product } from './data';
import { Spinner } from './page-buy';
import { sheetModifiers } from './sheet-modifiers';
import { useStage } from './stage';
import { money, sh } from './theme';

/** How much of the screen it covers. */
const FRACTION = 0.68;
/**
 * A sheet that isn't full height floats: the system lays it out as wide as the
 * screen, then draws it a little smaller. Sizes in here are before that.
 */
const DRAWN = 0.96;
const HEAD = 80.5;
/** As high as its contents and the bit of room under the button; the safe area comes on top. */
const FOOT = 119;
const INSET = 15.6;
const GAP = 9.8;
const ABOUT = 80;
const FIRST = 4;

type Props = {
  open: boolean;
  onClose: () => void;
  /** It covers what is behind it. */
  onUp: () => void;
  onOrdered: () => void;
};

/** The system's own sheet, floating a little off the edges, with the cart in it. */
export function CartSheet({ open, onClose, onUp, onOrdered }: Props) {
  const { height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  // The system adds the safe area at the bottom to the height it is asked for.
  const tall = Math.round((H * FRACTION) / DRAWN - insets.bottom);
  return (
    <BottomSheet
      isPresented={open}
      onDismiss={onClose}
      showDragIndicator={false}
      snapPoints={[{ height: tall }]}
      contentPadding={0}
      modifiers={sheetModifiers}
      containerColor="#FDFDFD">
      <RNHostView>
        <GestureHandlerRootView style={{ height: tall }}>
          <Content onClose={onClose} onUp={onUp} onOrdered={onOrdered} />
        </GestureHandlerRootView>
      </RNHostView>
    </BottomSheet>
  );
}

function Content({ onClose, onUp, onOrdered }: Omit<Props, 'open'>) {
  const { width: W } = useWindowDimensions();
  const { cart } = useStage();
  // Only what shows at first; the rest follows once the sheet is up.
  const [all, setAll] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => {
      setAll(true);
      onUp();
    }, 550);
    return () => clearTimeout(t);
    // Once, as the sheet comes up.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const [order, setOrder] = useState<'cart' | 'sending' | 'placed'>('cart');
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const side = (W - INSET * 2 - GAP) / 2;
  const { progress, missing } = cart;
  const bar = useAnimatedStyle(() => ({ width: withDelay(60, withSpring(W * progress, { mass: 1, stiffness: 220, damping: 28 })) }));

  const checkout = () => {
    setOrder('sending');
    timer.current = setTimeout(() => {
      setOrder('placed');
      timer.current = setTimeout(onOrdered, 1100);
    }, 900);
  };

  return (
    <View style={styles.fill}>
      <View style={styles.head}>
        <T size={17.2} weight="semibold">
          {missing > 0 ? `Add ${money(missing)} for free shipping` : 'Shipping is on the house'}
        </T>
        <Pressable onPress={onClose} hitSlop={8} style={styles.close} accessibilityRole="button" accessibilityLabel="Close">
          <Icon sf="xmark" ion="close" size={13} color="#111111" weight="bold" />
        </Pressable>
        <View style={styles.track} />
        <Animated.View style={[styles.bar, bar]} />
      </View>

      <ScrollView style={styles.fill} contentContainerStyle={[styles.grid, { minHeight: (SUGGESTIONS.length / 2) * (side + ABOUT) + 12 }]} indicatorStyle="black">
        {(all ? SUGGESTIONS : SUGGESTIONS.slice(0, FIRST)).map((product) => (
          <Suggestion key={product.id} product={product} side={side} />
        ))}
      </ScrollView>

      <View style={styles.foot}>
        <View style={styles.sum}>
          <View>
            <View style={styles.line}>
              <T size={13.9} weight="semibold" line={18}>
                In your cart
              </T>
              <View style={styles.badge}>
                <T size={11.8} weight="semibold">
                  {cart.count}
                </T>
              </View>
            </View>
            <T size={13.7} color={sh.faint} line={20}>
              {money(cart.total)}
            </T>
          </View>
          <Pressable style={styles.thumb} accessibilityRole="button" accessibilityLabel="See your cart">
            {cart.last && <Shot product={cart.last} size={38.5} />}
          </Pressable>
        </View>
        <Pressable
          onPress={checkout}
          disabled={order !== 'cart' || cart.count === 0}
          style={[styles.checkout, order === 'sending' && styles.sending]}
          accessibilityRole="button"
          accessibilityLabel={order === 'placed' ? 'Order placed' : 'Continue to checkout'}>
          {order === 'sending' ? (
            <Spinner />
          ) : (
            <>
              {order === 'placed' && <Icon sf="checkmark" ion="checkmark" size={13} color="#FFFFFF" weight="bold" />}
              <T size={14.7} weight="semibold" color="#FFFFFF">
                {order === 'placed' ? 'Order placed' : 'Continue to checkout'}
              </T>
            </>
          )}
        </Pressable>
      </View>
    </View>
  );
}

/** One tap puts it in the cart, and the bar above moves along. */
function Suggestion({ product, side }: { product: Product; side: number }) {
  const { cart, saved, toggleSaved } = useStage();
  const inCart = cart.lines.find((l) => l.product.id === product.id)?.count ?? 0;
  const on = saved.has(product.id);
  return (
    <View style={{ width: side }}>
      <Pressable onPress={() => cart.add(product)} accessibilityRole="button" accessibilityLabel={`Add ${product.title}, ${money(product.price)}`}>
        <View style={[styles.square, { width: side, height: side }]}>
          <Shot product={product} size={side} />
          {inCart > 0 && (
            <View style={styles.inCart}>
              <T size={10.8} weight="semibold" color="#FFFFFF">
                {inCart} in cart
              </T>
            </View>
          )}
        </View>
        <View style={styles.about}>
          <T size={11.8} weight="semibold" line={18.1} numberOfLines={1}>
            {product.title}
          </T>
          <View style={styles.stars}>
            <Stars size={12.6} pitch={11.8} />
            <T size={11.8} style={styles.count}>
              ({product.ratings ?? 0})
            </T>
          </View>
          <T size={11.8} weight="semibold" line={18.1}>
            {money(product.price)}
          </T>
        </View>
      </Pressable>
      <Pressable
        onPress={() => toggleSaved(product.id)}
        hitSlop={6}
        style={[styles.heart, { top: side - 9 - 31.3 }]}
        accessibilityRole="button"
        accessibilityState={{ selected: on }}
        accessibilityLabel={on ? `Remove ${product.title} from saved` : `Save ${product.title}`}>
        <HeartIcon on={on} />
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  head: { height: HEAD + 1.5, paddingLeft: 16.4, paddingRight: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 5 },
  close: { width: 38.5, height: 38.5, borderRadius: 19.25, backgroundColor: '#F3F3F5', alignItems: 'center', justifyContent: 'center' },
  track: { position: 'absolute', left: 0, right: 0, bottom: 1, height: 1, backgroundColor: '#EFEFEF' },
  bar: { position: 'absolute', left: 0, bottom: 0, height: 3, borderTopRightRadius: 1.5, borderBottomRightRadius: 1.5, backgroundColor: '#161616' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', columnGap: GAP, paddingHorizontal: INSET, paddingTop: 12 },
  square: { borderRadius: 22, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: sh.tile },
  inCart: { position: 'absolute', left: 10, top: 10, height: 17, borderRadius: 8.5, paddingHorizontal: 7, justifyContent: 'center', backgroundColor: sh.purple },
  heart: {
    position: 'absolute',
    right: 9,
    width: 31.3,
    height: 31.3,
    borderRadius: 15.65,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: sh.heart,
  },
  about: { height: ABOUT, paddingHorizontal: 4.8, paddingTop: 4.8 },
  stars: { height: 18.1, flexDirection: 'row', alignItems: 'center' },
  count: { marginLeft: 3 },
  foot: { height: FOOT, borderTopWidth: 1, borderColor: '#EEEEEE', backgroundColor: '#FDFDFD', paddingHorizontal: INSET + 0.5 },
  sum: { height: 63, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  line: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  badge: { minWidth: 15.5, height: 15.5, borderRadius: 7.75, paddingHorizontal: 4, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F1F1F3' },
  thumb: { width: 40.5, height: 40.5, borderRadius: 20.25, borderWidth: 1, borderColor: '#EDEDED', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  checkout: { height: 43.4, borderRadius: 21.7, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: sh.purple },
  sending: { backgroundColor: '#ECEFF3' },
});
