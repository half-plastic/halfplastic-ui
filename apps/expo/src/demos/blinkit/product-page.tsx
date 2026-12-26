import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Animated, {
  FadeOut,
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { DISPLAY_CORNER_RADIUS } from '@/utils/display-corner-radius';
import { HeroPack, HeroSlide, slideIsDark } from './art';
import { Dots, Eta, offPercent, Skeleton, Stars, VegMark } from './bits';
import { AddToCart } from './cart';
import { brandByName, shelvesFor, type Product } from './data';
import { GlassCircle } from './glass';
import { ProductTile, useTiles, type OpenProduct } from './product-tile';
import { bk } from './theme';

/** Scroll past this and the card snaps out to fill the screen... */
const EXPAND_AT = 36;
/** ...and back above this it snaps back into a card. */
const COLLAPSE_AT = 6;
/** Pull down this far from the top and let go to dismiss. */
const DISMISS_PULL = -80;
/** On-screen corner radius of a collapsed card. */
export const CARD_RADIUS = 24;
const EXPAND_SPRING = { duration: 420, dampingRatio: 1 } as const;

type Props = {
  product: Product;
  index: number;
  width: number;
  height: number;
  /** Collapsed card scale. */
  cardScale: number;
  /** Collapsed card's vertical offset (scaled about its centre). */
  cardY: number;
  /** Neighbours move this far aside while the active card expands. */
  push: number;
  active: SharedValue<number>;
  expand: SharedValue<number>;
  expanded: SharedValue<boolean>;
  loading: boolean;
  /** Build the parts you have to scroll or swipe to see: the shelves and the other pictures. */
  full: boolean;
  /** The pack is on screen, so the card can start zooming out of its tile. */
  onPackDisplay: () => void;
  onClose: () => void;
  onExpandedChange: (expanded: boolean) => void;
  onOpenProduct: OpenProduct;
};

/**
 * One product, laid out as a full-screen page. Collapsed it's drawn scaled
 * down into a card (so every measurement inside is the expanded one × the
 * card scale, exactly like Blinkit); scroll the content and it snaps to fill
 * the screen, its corners landing under the display's own.
 */
export const ProductPage = memo(function ProductPage({
  product,
  index,
  width,
  height,
  cardScale,
  cardY,
  push,
  active,
  expand,
  expanded,
  loading,
  full,
  onPackDisplay,
  onClose,
  onExpandedChange,
  onOpenProduct,
}: Props) {
  const insets = useSafeAreaInsets();
  const [unitIndex, setUnitIndex] = useState(product.defaultUnit);
  const [slide, setSlide] = useState(0);
  // Once built they stay, or they'd be rebuilt on the way back.
  const [built, setBuilt] = useState(full);
  if (full && !built) setBuilt(true);
  const scrollY = useSharedValue(0);
  const unit = product.units[unitIndex];
  const brand = brandByName[product.brand];
  const shelves = shelvesFor(product);
  const heroH = Math.round(width * 1.02);
  const radiusCollapsed = CARD_RADIUS / cardScale;

  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const y = e.contentOffset.y;
      scrollY.set(y);
      if (active.get() !== index) return;
      if (!expanded.get() && y > EXPAND_AT) {
        expanded.set(true);
        expand.set(withSpring(1, EXPAND_SPRING));
        scheduleOnRN(onExpandedChange, true);
      } else if (expanded.get() && y < COLLAPSE_AT) {
        expanded.set(false);
        expand.set(withSpring(0, EXPAND_SPRING));
        scheduleOnRN(onExpandedChange, false);
      }
    },
    onEndDrag: (e) => {
      if (!expanded.get() && e.contentOffset.y < DISMISS_PULL) scheduleOnRN(onClose);
    },
  });

  const pageStyle = useAnimatedStyle(() => {
    const a = active.get();
    const e = expand.get();
    const mine = a === index ? e : 0;
    const s = cardScale + (1 - cardScale) * mine;
    return {
      borderRadius: radiusCollapsed + (DISPLAY_CORNER_RADIUS - radiusCollapsed) * mine,
      transform: [
        { translateX: a === index ? 0 : Math.sign(index - a) * e * push },
        { translateY: cardY * (1 - mine) },
        { scale: s },
      ],
    };
  });

  // Past the top the pictures stretch up to fill the gap, so a hard fling
  // back up never bounces the bare page into view.
  const heroStyle = useAnimatedStyle(() => {
    const over = Math.max(0, -scrollY.get());
    return { transform: [{ translateY: -over / 2 }, { scale: 1 + over / heroH }] };
  });

  const buttonsStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return { transform: [{ translateY: interpolate(e, [0, 1], [14, insets.top + 1]) }] };
  });
  const fadeStyle = useAnimatedStyle(() => ({ opacity: active.get() === index ? expand.get() : 0 }));
  const titleStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return {
      opacity: interpolate(e, [0.5, 1], [0, 1], 'clamp'),
      transform: [{ translateX: interpolate(e, [0, 1], [-8, 0]) }],
    };
  });
  const barStyle = useAnimatedStyle(() => {
    const e = active.get() === index ? expand.get() : 0;
    return { paddingBottom: interpolate(e, [0, 1], [18, insets.bottom + 10]) };
  });

  const off = offPercent(unit.price, unit.mrp);

  return (
    <Animated.View style={[styles.page, { width, height }, pageStyle]}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 140 + insets.bottom }}>
        {/* hero carousel */}
        <View style={{ height: heroH }}>
          <Animated.View style={[{ height: heroH }, heroStyle]}>
            <LinearGradient colors={product.hero} style={StyleSheet.absoluteFill} />
            <ScrollView
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              onMomentumScrollEnd={(e) => setSlide(Math.round(e.nativeEvent.contentOffset.x / width))}>
              {/* the other pictures wait for the card to land, so the flight only decodes one */}
              {product.slides.map((_, i) =>
                i === 0 || (built && !loading) ? (
                  <HeroSlide key={i} product={product} index={i} width={width} height={heroH} />
                ) : (
                  <View key={i} style={{ width }} />
                ),
              )}
            </ScrollView>
          </Animated.View>
          <LinearGradient
            pointerEvents="none"
            colors={['rgba(243,244,251,0)', bk.pageBg]}
            style={styles.heroFade}
          />
          <View pointerEvents="none" style={styles.heroMeta}>
            <View style={{ width: 40 }}>
              {product.ad && (
                <View style={styles.ad}>
                  <Text style={styles.adText}>Ad</Text>
                </View>
              )}
            </View>
            {product.slides.length > 1 && (
              <Dots count={product.slides.length} active={slide} hero={slideIsDark(product, slide) ? 'onDark' : 'onLight'} />
            )}
            <View style={{ width: 40, alignItems: 'flex-end' }}>
              <VegMark size={15} />
            </View>
          </View>
        </View>

        {/* key facts */}
        <View style={styles.facts}>
          <Fact label="Flavour" value={product.flavour} />
          <Fact label="Shelf Life" value={product.shelfLife} />
          <Pressable style={styles.details} accessibilityRole="button" accessibilityLabel="View details">
            <Text style={styles.detailsText}>View{'\n'}details</Text>
          </Pressable>
        </View>

        {/* title, units, brand */}
        <View style={styles.card}>
          <View style={styles.metaRow}>
            <Eta size={12} />
            <View style={styles.metaDivider} />
            <Stars rating={product.rating} size={12} />
            <Text style={styles.metaCount}>{product.ratings}</Text>
          </View>
          <Text style={styles.title}>{product.name}</Text>
          <Text style={styles.selectUnit}>Select Unit</Text>
          {/* with nothing to scroll it lets go of the swipe, which then moves the cards */}
          <ScrollView
            horizontal
            alwaysBounceHorizontal={false}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.units}
            style={styles.unitsScroll}>
            {product.units.map((u, i) => {
              const on = i === unitIndex;
              const uo = offPercent(u.price, u.mrp);
              return (
                <Pressable key={u.weight} onPress={() => setUnitIndex(i)} style={[styles.unit, on && styles.unitOn]}>
                  <Text style={styles.unitWeight}>{u.weight}</Text>
                  <View style={styles.unitPriceRow}>
                    <Text style={styles.unitPrice}>₹{u.price}</Text>
                    {u.mrp > u.price && (
                      <Text style={styles.unitMrp}>
                        MRP <Text style={styles.strike}>₹{u.mrp}</Text>
                      </Text>
                    )}
                  </View>
                  {uo > 0 && <Text style={styles.unitOff}>{uo}% OFF on MRP</Text>}
                  <Text style={styles.unitPer}>{u.perUnit}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          {/* ticket notches between the unit picker and the brand row */}
          <View style={styles.perforation}>
            <View style={[styles.notch, { left: -8 }]} />
            <View style={styles.dash} />
            <View style={[styles.notch, { right: -8 }]} />
          </View>
          <Pressable style={styles.brandRow} accessibilityRole="button" accessibilityLabel={`Explore all ${product.brand} products`}>
            <View style={[styles.brandLogo, { backgroundColor: brand.color }]}>
              <Text style={[styles.brandLogoText, { color: brand.fg }]} numberOfLines={1} adjustsFontSizeToFit>
                {brand.name}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.brandName}>{product.brand}</Text>
              <Text style={styles.brandSub}>Explore all products</Text>
            </View>
            <Icon sf="chevron.right" ion="chevron-forward" size={14} color={bk.text} weight="medium" />
          </Pressable>
        </View>

        <Pressable style={[styles.card, styles.rowCard]} accessibilityRole="button" accessibilityLabel="72 hours only replacement">
          <Icon sf="arrow.triangle.2.circlepath" ion="refresh" size={18} color="#4A4A4A" />
          <Text style={styles.rowCardText}>72 hours only replacement</Text>
          <Icon sf="chevron.right" ion="chevron-forward" size={14} color={bk.text} weight="medium" />
        </Pressable>

        {built && (
          <>
            <Shelf title="Similar products" items={shelves.similar} onOpenProduct={onOpenProduct} />
            <Shelf title="Top products in this category" items={shelves.top} onOpenProduct={onOpenProduct} seeAll />
          </>
        )}
      </Animated.ScrollView>

      {loading && (
        <Animated.View exiting={FadeOut.duration(260)} style={[StyleSheet.absoluteFill, styles.skeleton]} pointerEvents="none">
          <View style={{ height: heroH * 0.92 }}>
            <HeroPack product={product} width={width} onDisplay={onPackDisplay} />
          </View>
          <View style={{ paddingHorizontal: 20, gap: 10 }}>
            <View style={{ flexDirection: 'row', gap: 6 }}>
              <Skeleton w={30} h={9} r={5} />
              <Skeleton w={30} h={9} r={5} />
              <Skeleton w={30} h={9} r={5} />
            </View>
            <Text style={styles.title}>{product.name}</Text>
            <Skeleton w={60} h={12} />
            <Skeleton w={40} h={12} />
            <Skeleton w="45%" h={12} style={{ marginTop: 20 }} />
          </View>
        </Animated.View>
      )}

      {/* header that materialises once the card fills the screen */}
      <Animated.View pointerEvents="none" style={[styles.headerFade, { height: insets.top + 78 }, fadeStyle]}>
        <LinearGradient
          colors={['#FFFFFF', 'rgba(255,255,255,0.94)', 'rgba(255,255,255,0)']}
          locations={[0, 0.55, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>
      <Animated.View style={[styles.buttons, buttonsStyle]} pointerEvents="box-none">
        <GlassCircle onPress={onClose} label="Close">
          <Icon sf="chevron.down" ion="chevron-down" size={19} color={bk.text} weight="medium" />
        </GlassCircle>
        <Animated.Text style={[styles.headerTitle, titleStyle]} numberOfLines={1}>
          {product.name}
        </Animated.Text>
        <View style={styles.buttonsRight}>
          <GlassCircle label="Wishlist">
            <Icon sf="heart" ion="heart-outline" size={18} color={bk.text} weight="medium" />
          </GlassCircle>
          <GlassCircle label="Search">
            <Icon sf="magnifyingglass" ion="search" size={18} color={bk.text} weight="medium" />
          </GlassCircle>
          <GlassCircle label="Share">
            <Icon sf="square.and.arrow.up" ion="share-outline" size={18} color={bk.text} weight="medium" />
          </GlassCircle>
        </View>
      </Animated.View>

      {/* bottom bar */}
      <View style={styles.bar}>
        <BlurView intensity={40} tint="light" style={StyleSheet.absoluteFill} />
        <View style={[StyleSheet.absoluteFill, styles.barTint]} />
        <Animated.View style={[styles.barInner, barStyle]}>
          <View style={{ flex: 1 }}>
            <Text style={styles.barWeight}>{unit.weight}</Text>
            <View style={styles.unitPriceRow}>
              <Text style={styles.barPrice}>₹{unit.price}</Text>
              {off > 0 && (
                <Text style={styles.barMrp}>
                  MRP <Text style={styles.strike}>₹{unit.mrp}</Text>
                </Text>
              )}
            </View>
            <Text style={styles.barTax}>Inclusive of all taxes</Text>
          </View>
          <AddToCart id={`${product.id}:${unitIndex}`} />
        </Animated.View>
      </View>

    </Animated.View>
  );
});

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.fact}>
      <Text style={styles.factLabel}>{label}</Text>
      <View style={styles.factValueWrap}>
        <Text style={styles.factValue} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.75}>
          {value}
        </Text>
      </View>
    </View>
  );
}

function Shelf({
  title,
  items,
  onOpenProduct,
  seeAll,
}: {
  title: string;
  items: Product[];
  onOpenProduct: OpenProduct;
  seeAll?: boolean;
}) {
  const { register, measure } = useTiles();
  return (
    <View style={[styles.card, styles.shelf]}>
      <Text style={styles.shelfTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.shelfRow}>
        {items.map((p, i) => (
          <ProductTile
            key={p.id}
            product={p}
            width={112}
            onOpen={(_, from) => onOpenProduct(items, i, from, measure)}
            register={register}
          />
        ))}
      </ScrollView>
      {seeAll && (
        <Pressable style={styles.seeAll} accessibilityRole="button" accessibilityLabel="See all products">
          <Text style={styles.seeAllText}>See all products</Text>
          <Icon sf="arrowtriangle.right.fill" ion="caret-forward" size={7} color={bk.text} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: bk.pageBg, overflow: 'hidden', borderCurve: 'continuous' },
  heroFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 56 },
  heroMeta: {
    position: 'absolute',
    left: 16,
    right: 16,
    bottom: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  ad: { alignSelf: 'flex-start', backgroundColor: 'rgba(60,60,67,0.6)', borderRadius: 5, paddingHorizontal: 6, paddingVertical: 2 },
  adText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700' },
  facts: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, marginTop: -50 },
  fact: {
    flex: 1,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: bk.chip,
    borderWidth: 1,
    borderColor: '#E4E4EC',
    overflow: 'hidden',
  },
  factLabel: { color: '#5C5F6B', fontSize: 13.5, paddingHorizontal: 11, paddingVertical: 5 },
  factValueWrap: { backgroundColor: '#FFFFFF', paddingHorizontal: 11, paddingVertical: 7, borderTopLeftRadius: 8, borderTopRightRadius: 8 },
  factValue: { color: bk.text, fontSize: 14.5, fontWeight: '600' },
  details: {
    width: 80,
    borderRadius: 10,
    borderCurve: 'continuous',
    backgroundColor: bk.greenSoft,
    borderWidth: 1,
    borderColor: '#9BD39B',
    alignItems: 'center',
    justifyContent: 'center',
  },
  detailsText: { color: bk.green, fontSize: 12.5, fontWeight: '700', textAlign: 'center' },
  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 14,
    marginTop: 12,
    borderRadius: 18,
    borderCurve: 'continuous',
    padding: 18,
  },
  metaRow: { flexDirection: 'row', alignItems: 'center' },
  metaDivider: { width: 1, height: 14, backgroundColor: '#D8D8D8', marginHorizontal: 12 },
  metaCount: { color: '#5C5F6B', fontSize: 12.5, marginLeft: 5 },
  title: { color: bk.text, fontSize: 21, fontWeight: '700', lineHeight: 27, marginTop: 12 },
  selectUnit: { color: bk.text, fontSize: 16, fontWeight: '600', marginTop: 18 },
  unitsScroll: { marginHorizontal: -18, marginTop: 12 },
  units: { paddingHorizontal: 18, gap: 10 },
  unit: {
    width: 130,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: '#DCDCE2',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  unitOn: { borderColor: bk.green, borderWidth: 1.5, backgroundColor: bk.greenSoft },
  unitWeight: { color: bk.text, fontSize: 15 },
  unitPriceRow: { flexDirection: 'row', alignItems: 'baseline', marginTop: 3 },
  unitPrice: { color: bk.text, fontSize: 17, fontWeight: '800' },
  unitMrp: { color: '#5C5F6B', fontSize: 12.5, marginLeft: 5 },
  strike: { textDecorationLine: 'line-through' },
  unitOff: { color: bk.blue, fontSize: 12.5, fontWeight: '700', marginTop: 2 },
  unitPer: { color: '#5C5F6B', fontSize: 13, marginTop: 2 },
  perforation: { height: 30, marginHorizontal: -18, justifyContent: 'center' },
  notch: { position: 'absolute', top: 7, width: 16, height: 16, borderRadius: 8, backgroundColor: bk.pageBg },
  dash: { height: 1, marginHorizontal: 16, backgroundColor: '#EFEFF3' },
  brandRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  brandLogo: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 3 },
  brandLogoText: { fontSize: 11, fontWeight: '900', fontStyle: 'italic' },
  brandName: { color: bk.text, fontSize: 15.5, fontWeight: '600' },
  brandSub: { color: '#5C5F6B', fontSize: 13.5, marginTop: 2 },
  rowCard: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 20 },
  rowCardText: { flex: 1, color: bk.text, fontSize: 15, fontWeight: '500' },
  shelf: { paddingHorizontal: 0 },
  shelfTitle: { color: bk.text, fontSize: 20, fontWeight: '800', marginLeft: 16, marginBottom: 14 },
  shelfRow: { paddingHorizontal: 14, gap: 10 },
  seeAll: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    marginHorizontal: 14,
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: bk.pageBg,
  },
  seeAllText: { color: bk.text, fontSize: 14, fontWeight: '600' },
  headerFade: { position: 'absolute', left: 0, right: 0, top: 0 },
  buttons: {
    position: 'absolute',
    left: 14,
    right: 15,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: { flex: 1, color: bk.text, fontSize: 17, fontWeight: '700', marginLeft: 10, marginRight: 8 },
  buttonsRight: { flexDirection: 'row', gap: 11 },
  bar: { position: 'absolute', left: 0, right: 0, bottom: 0, overflow: 'hidden' },
  barTint: { backgroundColor: 'rgba(250,250,252,0.72)' },
  barInner: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 18, paddingTop: 14 },
  barWeight: { color: '#3A3A3A', fontSize: 13.5 },
  barPrice: { color: bk.text, fontSize: 17, fontWeight: '800' },
  barMrp: { color: '#5C5F6B', fontSize: 13, marginLeft: 6 },
  barTax: { color: '#6B6B6B', fontSize: 12.5, marginTop: 2 },
  skeleton: { backgroundColor: '#FFFFFF' },
});
