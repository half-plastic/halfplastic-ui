import { useEffect, useState } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { RoundIcon, Stars, T } from './bits';
import type { Product } from './data';
import { useStage, type OpenPage } from './stage';
import { money, sh } from './theme';

export function SaveAndShare({ product, onShare }: { product: Product; onShare: () => void }) {
  const { saved, toggleSaved, unlessSwiped } = useStage();
  const on = saved.has(product.id);
  return (
    <View style={styles.pair}>
      <RoundIcon
        sf={on ? 'heart.fill' : 'heart'}
        ion={on ? 'heart' : 'heart-outline'}
        size={20}
        label={on ? 'Remove from saved' : 'Save'}
        onPress={unlessSwiped(() => toggleSaved(product.id))}
      />
      <RoundIcon sf="square.and.arrow.up" ion="share-outline" size={23} label="Share" onPress={unlessSwiped(onShare)} />
    </View>
  );
}

type BuyProps = {
  page: OpenPage;
  /** The middle of the picture with the page at its top. */
  pictureCentre: number;
  scrollY: SharedValue<number>;
};

/** Ratings, price, quantity and the two buttons. */
export function Buy({ page, pictureCentre, scrollY }: BuyProps) {
  const { product, id } = page;
  const { addToCart, buyNow, adding, unlessSwiped } = useStage();
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [count, setCount] = useState(1);
  const busy = adding === id;

  // The card rises a little above the middle of the picture, or from the top of the screen if the picture has scrolled off.
  const add = () => addToCart(page, count, { x: W / 2, y: Math.max(insets.top + 110, pictureCentre - 15 - scrollY.get()) });

  return (
    <View>
      {product.ratings ? (
        <Pressable style={styles.ratings} accessibilityRole="button" accessibilityLabel={`${product.ratings} ratings`}>
          <Stars size={16.6} pitch={15.4} />
          <T size={13.8} style={styles.count}>
            {product.ratings} ratings
          </T>
          <Icon sf="chevron.right" ion="chevron-forward" size={9.5} color={sh.text} weight="semibold" />
        </Pressable>
      ) : null}
      <View style={[styles.bought, { marginTop: product.ratings ? 10.5 : 6.8 }]}>
        <T size={10} weight="semibold">
          {product.bought}+ bought in past month
        </T>
      </View>
      <T size={17.4} weight="semibold" line={24} style={styles.price}>
        {money(product.price)}
      </T>
      <T size={11.6} weight="semibold" line={16} style={styles.quantity}>
        Quantity
      </T>
      <View style={styles.stepper}>
        <Pressable
          disabled={count === 1}
          onPress={unlessSwiped(() => setCount((n) => Math.max(1, n - 1)))}
          style={styles.step}
          accessibilityRole="button"
          accessibilityLabel="One fewer">
          <Icon sf="minus" ion="remove" size={15} color={count === 1 ? '#C9C9C9' : sh.text} weight="medium" />
        </Pressable>
        <View style={styles.number} accessibilityLabel={`Quantity ${count}`}>
          <T size={13.2} weight="medium" center>
            {count}
          </T>
        </View>
        <Pressable
          onPress={unlessSwiped(() => setCount((n) => Math.min(99, n + 1)))}
          style={styles.step}
          accessibilityRole="button"
          accessibilityLabel="One more">
          <Icon sf="plus" ion="add" size={17.4} color={sh.text} weight="medium" />
        </Pressable>
      </View>

      <Pressable
        disabled={busy}
        onPress={unlessSwiped(add)}
        style={({ pressed }) => [styles.button, styles.add, busy && styles.busy, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityState={{ busy }}
        accessibilityLabel="Add to cart">
        {busy ? (
          <Spinner />
        ) : (
          <T size={14.4} weight="semibold" color="#FFFFFF">
            Add to cart
          </T>
        )}
      </Pressable>
      <Pressable
        disabled={busy}
        onPress={unlessSwiped(() => buyNow(product, count))}
        style={({ pressed }) => [styles.button, styles.now, busy && styles.busy, pressed && styles.pressed]}
        accessibilityRole="button"
        accessibilityLabel="Buy now">
        <T size={14.4} weight="semibold" color={busy ? '#B4B8BE' : '#FFFFFF'}>
          Buy now
        </T>
      </Pressable>
    </View>
  );
}

/** Two thirds of a ring, going round. */
export function Spinner({ color = '#8C9094', size = 15 }: { color?: string; size?: number }) {
  const turn = useSharedValue(0);
  useEffect(() => {
    turn.set(withRepeat(withTiming(360, { duration: 950, easing: Easing.linear }), -1));
  }, [turn]);
  const style = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.get()}deg` }] }));
  return (
    <Animated.View
      style={[{ width: size, height: size, borderRadius: size / 2, borderWidth: 2.8, borderColor: color, borderTopColor: 'transparent' }, style]}
    />
  );
}

const styles = StyleSheet.create({
  pair: { position: 'absolute', right: 0, top: -5, flexDirection: 'row', gap: 4 },
  ratings: { height: 20, flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start' },
  count: { marginLeft: 5, marginRight: 5 },
  bought: { alignSelf: 'flex-start', height: 14.6, borderRadius: 7.3, paddingHorizontal: 5, justifyContent: 'center', backgroundColor: sh.chip },
  price: { marginTop: 14 },
  quantity: { marginTop: 24 },
  stepper: {
    marginTop: 6.5,
    alignSelf: 'flex-start',
    width: 106,
    height: 39,
    borderRadius: 19.5,
    borderWidth: 1,
    borderColor: '#EBEBEB',
    flexDirection: 'row',
    alignItems: 'center',
  },
  step: { width: 38, height: 37, alignItems: 'center', justifyContent: 'center' },
  number: { flex: 1, alignItems: 'center' },
  button: { height: 49.6, borderRadius: 24.8, alignItems: 'center', justifyContent: 'center' },
  add: { marginTop: 24, backgroundColor: sh.purple },
  busy: { backgroundColor: '#ECEFF3' },
  now: { marginTop: 9.2, backgroundColor: sh.black },
  pressed: { opacity: 0.85 },
});
