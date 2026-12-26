import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnUI } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { apply, BRANDS, CATEGORIES, SORTS, START, type Filters, type Sort } from './data';
import { Grid } from './grid';
import { Header, SaleToggle } from './header';
import { Sheet, sheetHeight, type Group } from './sheet';
import { font, fontSources, GRID_IN, HEADER, LOADING_MS, metrics, SHEET_IN, SHEET_OUT, ss, VEIL, VEIL_IN, VEIL_OUT } from './theme';

/** How far you scroll one way before the header lets go, or comes back. */
const SLACK_DOWN = 300;
const SLACK_UP = 170;
const ANY = 'any';
const CATEGORY_OPTIONS = [{ id: ANY, label: 'ALL CATEGORIES' }, ...CATEGORIES.map((c) => ({ id: c as string, label: c as string }))];
const BRAND_OPTIONS = [{ id: ANY, label: 'ALL DESIGNERS' }, ...BRANDS.map((b) => ({ id: b as string, label: b as string }))];

export function SsenseScreen() {
  const [fontsLoaded] = useFonts(fontSources);
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const scroller = useAnimatedRef<Animated.ScrollView>();

  const [filters, setFilters] = useState<Filters>(START);
  const [sort, setSort] = useState<Sort>('new');
  const [saved, setSaved] = useState(false);
  const [open, setOpen] = useState<'sort' | 'filters' | null>(null);
  const [loading, setLoading] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);

  const headerTop = insets.top;
  // Far enough to take SALE ONLY with it.
  const hideBy = headerTop + HEADER + metrics.saleRow;

  const lastY = useSharedValue(0);
  const run = useSharedValue(0);
  const hidden = useSharedValue(0);
  const sortDown = useSharedValue(1);
  const filterDown = useSharedValue(1);
  const veil = useSharedValue(0);
  const grid = useSharedValue(1);
  const line = useSharedValue(0);

  const settle = () => {
    'worklet';
    const h = hidden.get();
    if (h > 0 && h < hideBy) hidden.set(withTiming(h > hideBy / 2 && lastY.get() > hideBy ? hideBy : 0, { duration: 180 }));
  };

  // The header holds still for a while, then rides up and down with the
  // products, point for point: it is scrolled away, not animated away.
  const onScroll = useAnimatedScrollHandler({
    onScroll: (e) => {
      const max = e.contentSize.height - e.layoutMeasurement.height;
      const y = Math.min(Math.max(0, e.contentOffset.y), Math.max(0, max));
      const dy = y - lastY.get();
      lastY.set(y);
      if (dy === 0) return;
      run.set(Math.sign(dy) === Math.sign(run.get()) ? run.get() + dy : dy);
      const h = hidden.get();
      const midway = h > 0 && h < hideBy;
      if (midway || run.get() > SLACK_DOWN || run.get() < -SLACK_UP || (dy < 0 && y < h)) {
        hidden.set(Math.min(hideBy, Math.max(0, h + dy)));
      }
    },
    onEndDrag: (e) => {
      if (Math.abs(e.velocity?.y ?? 0) < 0.05) settle();
    },
    onMomentumEnd: settle,
  });

  /** Swap the products out for "LOADING ITEMS", and bring the new ones back at the top. */
  const reload = () => {
    clearTimeout(timer.current);
    setLoading(true);
    grid.set(0);
    line.set(0);
    line.set(withTiming(1, { duration: LOADING_MS + 60 }));
    hidden.set(withTiming(0, { duration: 160 }));
    scheduleOnUI(() => {
      'worklet';
      scrollTo(scroller, 0, 0, false);
      lastY.set(0);
      run.set(0);
    });
    timer.current = setTimeout(() => {
      setLoading(false);
      grid.set(withDelay(30, withTiming(1, GRID_IN)));
    }, LOADING_MS);
  };

  const refine = (next: Partial<Filters>) => {
    Haptics.selectionAsync();
    setFilters({ ...filters, ...next });
    setSaved(false);
    reload();
  };

  const show = (which: 'sort' | 'filters') => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setOpen(which);
    (which === 'sort' ? sortDown : filterDown).set(withTiming(0, SHEET_IN));
    veil.set(withDelay(50, withTiming(VEIL, VEIL_IN)));
  };
  const close = () => {
    setOpen(null);
    sortDown.set(withTiming(1, SHEET_OUT));
    filterDown.set(withTiming(1, SHEET_OUT));
    veil.set(withTiming(0, VEIL_OUT));
  };

  const headerStyle = useAnimatedStyle(() => ({ transform: [{ translateY: -hidden.get() }] }));
  const gridStyle = useAnimatedStyle(() => ({ opacity: grid.get() }));
  const veilStyle = useAnimatedStyle(() => ({ opacity: veil.get() }));

  if (!fontsLoaded) return <View style={styles.root} />;

  const products = apply(filters, sort);
  const bottom = Math.max(insets.bottom, 16);
  const barBottom = metrics.tabBar + insets.bottom;

  const chooseSort = (id: string) => {
    close();
    if (id === sort) return;
    Haptics.selectionAsync();
    setSort(id as Sort);
    reload();
  };
  const chooseFilter = (label: string, id: string) => {
    const key = label === 'CATEGORY' ? 'category' : 'brand';
    const value = id === ANY ? null : id;
    close();
    if (value !== filters[key]) refine({ [key]: value });
  };
  const sortGroups: Group[] = [{ label: 'SORT BY', options: SORTS, selected: sort }];
  const filterGroups: Group[] = [
    { label: 'CATEGORY', options: CATEGORY_OPTIONS, selected: filters.category ?? ANY },
    { label: 'DESIGNER', options: BRAND_OPTIONS, selected: filters.brand ?? ANY },
  ];

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />

      <Animated.View style={[styles.gridBox, { bottom: barBottom }, gridStyle]} pointerEvents={loading ? 'none' : 'auto'}>
        <Animated.ScrollView
          ref={scroller}
          onScroll={onScroll}
          scrollEventThrottle={1}
          scrollIndicatorInsets={{ top: HEADER }}
          contentContainerStyle={{ paddingTop: headerTop + HEADER + metrics.saleRow + 8, paddingBottom: 60 }}>
          <Grid products={products} width={W} />
          {products.length === 0 ? <Text style={styles.none}>NO ITEMS MATCH THESE FILTERS</Text> : null}
        </Animated.ScrollView>
      </Animated.View>

      {loading ? <Loading line={line} /> : null}

      <Animated.View style={[styles.header, headerStyle]} pointerEvents="box-none">
        <Header
          top={headerTop}
          filters={filters}
          saved={saved}
          onDept={(dept) => dept !== filters.dept && refine({ dept })}
          onRemove={(key) => refine({ [key]: null } as Partial<Filters>)}
          onBrowse={() => show('filters')}
          onSave={() => {
            Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
            setSaved(true);
          }}
        />
        <SaleToggle on={filters.sale} onPress={() => refine({ sale: !filters.sale })} />
      </Animated.View>

      <TabBar bottom={insets.bottom} />
      <View style={[styles.bar, { bottom: barBottom + 14, left: (W - metrics.bar.width) / 2 }]}>
        <BarButton label="SORT BY" onPress={() => show('sort')} />
        <View style={styles.barGap} />
        <BarButton label="FILTERS" onPress={() => show('filters')} />
      </View>

      <Animated.View style={[StyleSheet.absoluteFill, styles.veil, veilStyle]} pointerEvents={open ? 'auto' : 'none'}>
        <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={close} accessibilityRole="button" accessibilityLabel="Close options" />
      </Animated.View>

      <Sheet groups={sortGroups} height={sheetHeight(sortGroups, bottom + 6)} down={sortDown} active={open === 'sort'} onSelect={(_, id) => chooseSort(id)} onClose={close} />
      <Sheet groups={filterGroups} height={sheetHeight(filterGroups, bottom + 6)} down={filterDown} active={open === 'filters'} onSelect={chooseFilter} onClose={close} />
    </View>
  );
}

/** A thin rule drawn out from the middle for as long as it takes. */
function Loading({ line }: { line: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ transform: [{ scaleX: line.get() }] }));
  return (
    <View style={styles.loading} pointerEvents="none">
      <Text style={styles.loadingText}>LOADING ITEMS</Text>
      <Animated.View style={[styles.loadingLine, style]} />
    </View>
  );
}

function BarButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.barButton, pressed && styles.barPressed]} accessibilityRole="button">
      <Text style={styles.barText}>{label}</Text>
    </Pressable>
  );
}

function TabBar({ bottom }: { bottom: number }) {
  return (
    <View style={[styles.tabs, { height: metrics.tabBar + bottom }]}>
      {['HOME', 'SHOP', 'PROFILE'].map((t, i) => (
        <Pressable key={t} hitSlop={12} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t} accessibilityState={{ selected: i === 0 }}>
          <Text style={styles.tabText}>{t}</Text>
          <View style={[styles.dot, i > 0 && styles.dotOff]} />
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ss.page },
  gridBox: { position: 'absolute', top: 0, left: 0, right: 0, overflow: 'hidden' },
  none: { marginTop: 110, textAlign: 'center', fontFamily: font.regular, fontSize: 10.5, color: ss.inkSoft },
  header: { position: 'absolute', top: 0, left: 0, right: 0 },
  loading: { position: 'absolute', top: '43%', left: 0, right: 0, alignItems: 'center' },
  loadingText: { fontFamily: font.regular, fontSize: 10.5, lineHeight: 13, letterSpacing: -0.15, color: ss.inkSoft },
  loadingLine: { marginTop: 8, width: 56, height: 1, backgroundColor: ss.ink },
  bar: { position: 'absolute', width: metrics.bar.width, height: metrics.bar.height, flexDirection: 'row' },
  barGap: { width: 1 },
  barButton: { flex: 1, backgroundColor: ss.ink, alignItems: 'center', justifyContent: 'center' },
  barPressed: { backgroundColor: ss.barPressed },
  barText: { fontFamily: font.regular, fontSize: 10.5, lineHeight: 13, letterSpacing: -0.15, color: ss.onBar },
  tabs: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 45,
    paddingTop: 15,
    backgroundColor: ss.page,
    borderTopWidth: StyleSheet.hairlineWidth * 2,
    borderTopColor: ss.line,
  },
  tab: { alignItems: 'center', width: 56 },
  tabText: { fontFamily: font.regular, fontSize: 10.5, lineHeight: 13, letterSpacing: -0.15, color: ss.inkSoft },
  dot: { marginTop: 3, width: 3.5, height: 3.5, borderRadius: 1.75, backgroundColor: ss.ink },
  dotOff: { opacity: 0 },
  veil: { backgroundColor: ss.page },
});
