import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { Packshot } from './art';
import { Skeleton } from './bits';
import { brands, productById, productsFor, subcategories, type Product } from './data';
import { Glass, GlassCircle } from './glass';
import { ProductTile, useTiles, type OpenProduct, type Rect } from './product-tile';
import { bk } from './theme';

export const RAIL_W = 86;
const GRID_PAD = 12;
const GRID_GAP = 12;
const LOAD_MS = 650;

type Props = {
  title: string;
  onBack: () => void;
  onOpenProduct: OpenProduct;
};

/** A category: subcategory rail on the left, two-column product grid on the right. */
export function Listing({ title, onBack, onOpenProduct }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const [sub, setSub] = useState(subcategories[0].id);
  const [loading, setLoading] = useState(true);

  const headerH = insets.top + 54;
  const chipsH = 46;
  const tileW = Math.floor((width - RAIL_W - GRID_PAD * 2 - GRID_GAP) / 2);
  const list = productsFor(subcategories.find((s) => s.id === sub)!.tag);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), LOAD_MS);
    return () => clearTimeout(t);
  }, [sub]);

  const pick = (id: string) => {
    if (id === sub) return;
    setLoading(true);
    setSub(id);
  };

  const { register, measure } = useTiles();
  const open = (p: Product, from: Rect) => onOpenProduct(list, list.indexOf(p), from, measure);

  const rows: Product[][] = [];
  for (let i = 0; i < list.length; i += 2) rows.push(list.slice(i, i + 2));

  return (
    <View style={styles.root}>
      {/* rail */}
      <ScrollView
        style={styles.rail}
        contentContainerStyle={{ paddingTop: headerH + 4, paddingBottom: insets.bottom + 40 }}
        showsVerticalScrollIndicator={false}>
        {subcategories.map((s) => {
          const on = s.id === sub;
          return (
            <Pressable key={s.id} onPress={() => pick(s.id)} style={styles.railItem} accessibilityRole="tab" accessibilityState={{ selected: on }}>
              <View style={[styles.railCircle, on && styles.railCircleOn]}>
                <Packshot product={productById[s.art]} size={42} />
              </View>
              <Text style={[styles.railLabel, on && styles.railLabelOn]} numberOfLines={2}>
                {s.name}
              </Text>
              {on && <View style={styles.railBar} />}
            </Pressable>
          );
        })}
      </ScrollView>
      <View style={[styles.railDivider, { top: headerH }]} />

      {/* grid */}
      <ScrollView
        style={styles.grid}
        contentContainerStyle={{ paddingTop: headerH + chipsH + 8, paddingBottom: insets.bottom + 60 }}
        showsVerticalScrollIndicator={false}>
        {loading ? (
          <GridSkeleton tileW={tileW} />
        ) : (
          <Animated.View key={sub} entering={FadeIn.duration(200)}>
            {rows.map((row, i) => (
              <View key={i}>
                <View style={styles.row}>
                  {row.map((p) => (
                    <ProductTile key={p.id} product={p} width={tileW} onOpen={open} register={register} />
                  ))}
                </View>
                {i === 1 && <ShopByBrands />}
              </View>
            ))}
            {rows.length < 2 && <ShopByBrands />}
          </Animated.View>
        )}
      </ScrollView>

      {/* header + chips float over the content */}
      <LinearGradient
        pointerEvents="none"
        colors={['#FFFFFF', 'rgba(255,255,255,0.92)', 'rgba(255,255,255,0)']}
        locations={[0, 0.6, 1]}
        style={[styles.headerFade, { height: headerH + 30 }]}
      />
      <View style={[styles.header, { paddingTop: insets.top + 2 }]}>
        <GlassCircle onPress={onBack} label="Back" appearDelay={120}>
          <Icon sf="chevron.left" ion="chevron-back" size={19} color={bk.text} weight="medium" />
        </GlassCircle>
        <Glass style={styles.titlePill} outerStyle={styles.titlePillOuter} appearDelay={160} label={title}>
          <View style={styles.titleInner}>
            <View style={{ flex: 1 }}>
              <Text style={styles.title} numberOfLines={1}>
                {title.replace('\n', ' ')}
              </Text>
              <Text style={styles.subtitle} numberOfLines={1}>
                <Text style={styles.subtitleStrong}>Delivering to Home: </Text>Floor 1st, 6315, Pocket C3
              </Text>
            </View>
            <Icon sf="arrowtriangle.down.fill" ion="caret-down" size={8} color={bk.text} />
          </View>
        </Glass>
        <GlassCircle label="Share" appearDelay={200}>
          <Icon sf="square.and.arrow.up" ion="share-outline" size={18} color={bk.text} weight="medium" />
        </GlassCircle>
        <GlassCircle label="Search" appearDelay={240}>
          <Icon sf="magnifyingglass" ion="search" size={18} color={bk.text} weight="medium" />
        </GlassCircle>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.chips, { top: headerH + 6, left: RAIL_W }]}
        contentContainerStyle={styles.chipsInner}>
        {[
          { label: 'Filters', sf: 'slider.horizontal.3' as const },
          { label: 'Sort', sf: 'arrow.up.arrow.down' as const },
          { label: 'Price' },
          { label: 'Brand' },
          { label: 'Diet Preference' },
        ].map((c, i) => (
          <Glass key={c.label} style={styles.chip} appearDelay={260 + i * 40} label={c.label} onPress={() => {}}>
            <View style={styles.chipInner}>
              {c.sf && <Icon sf={c.sf} ion="options-outline" size={12} color={bk.text} />}
              <Text style={styles.chipText}>{c.label}</Text>
              <Icon sf="arrowtriangle.down.fill" ion="caret-down" size={7} color={bk.text} />
            </View>
          </Glass>
        ))}
      </ScrollView>
    </View>
  );
}

function ShopByBrands() {
  return (
    <View style={styles.brands}>
      <Text style={styles.brandsTitle}>Shop by brands</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.brandsRow}>
        {brands.map((b) => (
          <Pressable key={b.name} style={styles.brand} accessibilityRole="button" accessibilityLabel={b.name}>
            <View style={[styles.brandTile, { backgroundColor: b.color }]}>
              <Text style={[styles.brandMark, { color: b.fg }]} numberOfLines={1} adjustsFontSizeToFit>
                {b.name}
              </Text>
            </View>
            <Text style={styles.brandName}>{b.name}</Text>
          </Pressable>
        ))}
      </ScrollView>
    </View>
  );
}

function GridSkeleton({ tileW }: { tileW: number }) {
  return (
    <View>
      {[0, 1, 2].map((r) => (
        <View key={r} style={styles.row}>
          {[0, 1].map((c) => (
            <View key={c} style={{ width: tileW }}>
              <Skeleton w={tileW} h={tileW * 1.22} r={12} />
              <Skeleton w="45%" h={9} style={{ marginTop: 10 }} />
              <Skeleton w="35%" h={14} style={{ marginTop: 6 }} />
              <Skeleton w="90%" h={10} style={{ marginTop: 8 }} />
              <Skeleton w="70%" h={10} style={{ marginTop: 5 }} />
            </View>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  rail: { position: 'absolute', left: 0, top: 0, bottom: 0, width: RAIL_W },
  railItem: { alignItems: 'center', paddingVertical: 8, paddingHorizontal: 4 },
  railCircle: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: '#F1F2F4',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  railCircleOn: { backgroundColor: '#D9EDDC' },
  railLabel: { color: '#4A4A4A', fontSize: 11, textAlign: 'center', marginTop: 5, lineHeight: 13.5 },
  railLabelOn: { color: bk.text, fontWeight: '700' },
  railBar: {
    position: 'absolute',
    right: 0,
    top: 8,
    bottom: 8,
    width: 4,
    borderTopLeftRadius: 4,
    borderBottomLeftRadius: 4,
    backgroundColor: bk.green,
  },
  railDivider: { position: 'absolute', left: RAIL_W, bottom: 0, width: StyleSheet.hairlineWidth, backgroundColor: '#E2E2E2' },
  grid: { position: 'absolute', left: RAIL_W, right: 0, top: 0, bottom: 0 },
  row: { flexDirection: 'row', paddingHorizontal: GRID_PAD, gap: GRID_GAP, marginBottom: 18 },
  headerFade: { position: 'absolute', left: 0, right: 0, top: 0 },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    gap: 8,
  },
  titlePillOuter: { flex: 1 },
  titlePill: { height: 44, borderRadius: 22 },
  titleInner: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 16, paddingRight: 14, gap: 8, alignSelf: 'stretch' },
  title: { color: bk.text, fontSize: 13, fontWeight: '700' },
  subtitle: { color: '#4A4A4A', fontSize: 11.5, marginTop: 1 },
  subtitleStrong: { color: '#1F6E43', fontWeight: '700' },
  chips: { position: 'absolute', right: 0, height: 40 },
  chipsInner: { paddingHorizontal: 12, gap: 8, alignItems: 'center' },
  chip: { height: 32, borderRadius: 16 },
  chipInner: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, height: 32 },
  chipText: { color: bk.text, fontSize: 12.5, fontWeight: '500' },
  brands: { backgroundColor: bk.brandBand, paddingTop: 14, paddingBottom: 16, marginBottom: 18 },
  brandsTitle: { color: bk.text, fontSize: 16, fontWeight: '800', marginLeft: 12, marginBottom: 12 },
  brandsRow: { paddingHorizontal: 12, gap: 12 },
  brand: { alignItems: 'center', width: 64 },
  brandTile: {
    width: 60,
    height: 60,
    borderRadius: 12,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 5,
  },
  brandMark: { fontSize: 13, fontWeight: '900', fontStyle: 'italic' },
  brandName: { color: '#4A4A4A', fontSize: 11, marginTop: 6 },
});
