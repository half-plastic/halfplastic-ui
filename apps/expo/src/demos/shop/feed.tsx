import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import type { ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { Heart, Rating, T, TileFace } from './bits';
import { DRAWER, FEATURED, me, STORE, type Product } from './data';
import { cardHeight, tileInCard, tileOnScreen, tileSize } from './layout';
import { useStage } from './stage';
import { StoreSign } from './store-sign';
import { metrics, money, sh } from './theme';

/** How much smaller a card gets behind its product's page. */
const STEP_BACK = 0.096;
const NEXT = 15.8;

export function Feed() {
  const insets = useSafeAreaInsets();
  const { width: W } = useWindowDimensions();
  const scrollY = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    scrollY.set(e.contentOffset.y);
  });
  const first = insets.top + metrics.cardTop;
  const second = first + cardHeight(W, FEATURED.length / 2) + NEXT;

  return (
    <View style={StyleSheet.absoluteFill}>
      <LinearGradient colors={['#FCFCFC', '#FBFBFB', '#F1F1F3']} locations={[0, 0.12, 0.4]} style={StyleSheet.absoluteFill} />
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        contentInsetAdjustmentBehavior="never"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 1, paddingBottom: insets.bottom + 92 }}>
        <Animated.ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipRow}>
          <Pressable accessibilityRole="button" accessibilityLabel="Your account">
            <Image source={me} style={styles.me} contentFit="cover" />
          </Pressable>
          <Chip sf="bell.fill" ion="notifications" label="Notifications" bare dot />
          <Chip sf="tag.fill" ion="pricetag" label="Deals" />
          <Chip sf="checkmark.seal.fill" ion="checkmark-circle" label="Following" dot />
          <Chip sf="heart.fill" ion="heart" label="Saved" />
        </Animated.ScrollView>

        <Card
          id="0"
          products={FEATURED}
          top={first}
          scrollY={scrollY}
          colors={['#CDCAC1', '#C3BFB4', '#C9C5BD']}
          ink={sh.text}
          head={
            <>
              <StoreSign />
              <View style={styles.rating}>
                <Rating score={STORE.score} count={STORE.ratings} size={11.6} />
              </View>
              <Pressable hitSlop={12} accessibilityRole="button" accessibilityLabel={`More about ${STORE.name}`}>
                <Icon sf="ellipsis" ion="ellipsis-horizontal" size={20} color={sh.text} weight="bold" />
              </Pressable>
            </>
          }
        />
        <Card
          id="1"
          products={DRAWER}
          top={second}
          scrollY={scrollY}
          colors={['#7C4B45', '#84544D', '#7A4A44']}
          ink="#FFFFFF"
          head={
            <View style={styles.second}>
              <T size={16.4} weight="semibold" color="rgba(255,255,255,0.92)">
                Desk drawer
              </T>
              <T size={11.6} color="rgba(255,255,255,0.6)" style={styles.under}>
                Small steel things
              </T>
            </View>
          }
          style={{ marginTop: NEXT }}
        />
      </Animated.ScrollView>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(251,251,251,0.95)', 'rgba(251,251,251,0.75)', 'rgba(251,251,251,0)']}
        locations={[0, 0.6, 1]}
        style={[styles.top, { height: insets.top + 4 }]}
      />
    </View>
  );
}

type CardProps = {
  id: string;
  products: Product[];
  /** Its top on the screen with the feed at rest. */
  top: number;
  scrollY: SharedValue<number>;
  colors: [string, string, string];
  ink: string;
  head: ReactNode;
  style?: { marginTop: number };
};

function Card({ id, products, top, scrollY, colors, ink, head, style }: CardProps) {
  const { width: W } = useWindowDimensions();
  const { depth, hidden, open } = useStage();
  const side = tileSize(W);
  const prefix = `${id}:`;
  const back = useAnimatedStyle(() => ({
    transform: [{ scale: hidden.get().startsWith(prefix) ? 1 - STEP_BACK * Math.max(0, Math.min(1, depth.get())) : 1 }],
  }));
  return (
    <Animated.View style={[styles.card, { height: cardHeight(W, products.length / 2) }, style, back]}>
      <LinearGradient colors={colors} style={[StyleSheet.absoluteFill, styles.paper]} />
      <View style={styles.head}>{head}</View>
      {products.map((product, i) => {
        const at = tileInCard(i, W);
        const tile = prefix + product.id;
        return (
          <Tile
            key={product.id}
            product={product}
            size={side}
            tile={tile}
            hidden={hidden}
            style={{ left: at.x, top: at.y }}
            onPress={() => open(product, tile, tileOnScreen(i, W, top - scrollY.get()))}
          />
        );
      })}
      <Pressable style={styles.all} accessibilityRole="button" accessibilityLabel="Shop all">
        <T size={21.2} weight="semibold" color={ink}>
          Shop all
        </T>
        <Icon sf="arrow.right" ion="arrow-forward" size={13.5} color={ink} weight="semibold" />
      </Pressable>
    </Animated.View>
  );
}

type TileProps = {
  product: Product;
  size: number;
  tile: string;
  hidden: SharedValue<string>;
  style: { left: number; top: number };
  onPress: () => void;
};

/** A tile in a card; empty while its page is out. */
function Tile({ product, size, tile, hidden, style, onPress }: TileProps) {
  const seen = useAnimatedStyle(() => ({ opacity: hidden.get() === tile ? 0 : 1 }));
  return (
    <Animated.View style={[styles.tile, style, seen]}>
      <Pressable
        onPress={onPress}
        style={({ pressed }) => pressed && styles.pressed}
        accessibilityRole="button"
        accessibilityLabel={`${product.title}, ${money(product.price)}`}>
        <TileFace product={product} size={size} />
      </Pressable>
      <Heart product={product} />
    </Animated.View>
  );
}

function Chip({ sf, ion, label, bare, dot }: Pick<IconProps, 'sf' | 'ion'> & { label: string; bare?: boolean; dot?: boolean }) {
  return (
    <Pressable style={[styles.chip, bare && styles.bare]} accessibilityRole="button" accessibilityLabel={label}>
      <View>
        <Icon sf={sf} ion={ion} size={17.5} color="#111111" />
        {dot && <View style={styles.dot} />}
      </View>
      {!bare && (
        <T size={13.2} weight="semibold">
          {label}
        </T>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chips: { height: 54, flexGrow: 0 },
  chipRow: { paddingHorizontal: metrics.gutter, gap: 4.6 },
  me: { width: 39, height: 39, borderRadius: 19.5 },
  chip: {
    height: 39,
    borderRadius: 19.5,
    paddingHorizontal: 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4.5,
    backgroundColor: '#FEFEFE',
    boxShadow: '0 1px 8px rgba(0,0,0,0.035)',
  },
  bare: { width: 39, paddingHorizontal: 0, justifyContent: 'center' },
  dot: { position: 'absolute', right: -2, top: -2, width: 5.6, height: 5.6, borderRadius: 2.8, backgroundColor: '#E5292B' },
  card: { marginHorizontal: metrics.gutter },
  paper: { borderRadius: 27, borderCurve: 'continuous', boxShadow: '0 6px 22px rgba(0,0,0,0.07)' },
  head: { position: 'absolute', left: 16.5, right: 23, top: 0, height: 64, flexDirection: 'row', alignItems: 'center' },
  rating: { marginLeft: 'auto', marginRight: 20 },
  second: { alignSelf: 'flex-start', paddingTop: 16 },
  under: { marginTop: 3 },
  all: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: metrics.cardFoot + 2,
    paddingLeft: 16.5,
    paddingRight: 25,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tile: { position: 'absolute' },
  pressed: { opacity: 0.85 },
  top: { position: 'absolute', left: 0, right: 0, top: 0 },
});
