import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FlatList, ScrollView, StyleSheet, View, type ScrollViewInstance } from 'react-native';
import Animated, { Easing, FadeOut, interpolateColor, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, withRepeat, withSpring, withTiming } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { RoundButton, T } from './bits';
import { CATEGORIES, homesFor, regionName, type CategoryId, type Listing, type Trip } from './data';
import { ListingCard } from './listing';
import { ab, at, ramp, TRADE } from './theme';
import type { Screen } from './use-search';

type Row = { kind: 'home'; listing: Listing } | { kind: 'title'; text: string };

interface Props {
  screen: Screen;
  trip: Trip;
  category: CategoryId;
  loading: boolean;
  /** The search is over it. */
  covered: boolean;
  onCategory: (id: CategoryId) => void;
}

const AnimatedList = Animated.createAnimatedComponent(FlatList<Row>);

/** The page the search opens over: categories, homes, tabs. */
export function Home({ screen, trip, category, loading, covered, onCategory }: Props) {
  const [total, setTotal] = useState(true);
  const [saved, setSaved] = useState<string[]>([]);
  const save = useCallback((id: string) => setSaved((all) => (all.includes(id) ? all.filter((s) => s !== id) : [...all, id])), []);
  const list = useRef<FlatList<Row>>(null);
  const y = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });
  const rows = useMemo(() => {
    const { found, others } = homesFor(trip, category);
    const out: Row[] = found.map((listing) => ({ kind: 'home', listing }));
    if (others.length) out.push({ kind: 'title', text: 'More homes, further away' }, ...others.map((listing): Row => ({ kind: 'home', listing })));
    if (trip.region !== 'flexible') out.unshift({ kind: 'title', text: `${found.length} ${found.length === 1 ? 'home' : 'homes'} in ${regionName(trip.region)}` });
    return out;
  }, [trip, category]);
  // New homes start from the top; it happens under the shimmer.
  useEffect(() => {
    if (loading) list.current?.scrollToOffset({ offset: 0, animated: false });
  }, [loading]);

  const edge = useAnimatedStyle(() => ({ opacity: ramp(y.get(), 0, 16) }));
  const width = screen.width - at.margin * 2;
  const listTop = screen.top + at.list;
  return (
    <View style={StyleSheet.absoluteFill} accessibilityElementsHidden={covered} importantForAccessibility={covered ? 'no-hide-descendants' : 'auto'}>
      <AnimatedList
        ref={list}
        data={rows}
        keyExtractor={(row) => (row.kind === 'home' ? row.listing.id : row.text)}
        renderItem={({ item }) =>
          item.kind === 'title' ? (
            <T size={18} weight="semibold" accessibilityRole="header" style={styles.section}>
              {item.text}
            </T>
          ) : (
            <View style={styles.item}>
              <ListingCard listing={item.listing} width={width} stay={trip.stay} total={total} saved={saved.includes(item.listing.id)} onSave={save} />
            </View>
          )
        }
        ListHeaderComponent={<TotalPrice on={total} onChange={setTotal} />}
        onScroll={onScroll}
        scrollEventThrottle={16}
        windowSize={5}
        initialNumToRender={2}
        showsVerticalScrollIndicator={false}
        contentInsetAdjustmentBehavior="never"
        contentContainerStyle={{ paddingTop: listTop, paddingBottom: screen.bottom + at.tabBar + 56, paddingHorizontal: at.margin }}
      />
      {loading ? <Skeleton top={listTop} width={width} /> : null}
      <View style={[styles.header, { height: screen.top + at.header }]}>
        <Animated.View style={[styles.edge, edge]} />
        <RoundButton label="Filters" size={41} icon={{ sf: 'slider.horizontal.3', ion: 'options-outline', size: 17, weight: 'medium' }} style={[styles.filter, { top: screen.top + 6.5 }]} />
        <Categories picked={category} onPick={onCategory} top={screen.top + 66} />
      </View>
      <Pressable style={[styles.map, { bottom: screen.bottom + at.tabBar + 28 }]} accessibilityRole="button" accessibilityLabel="Map">
        <T weight="semibold" color="#FFFFFF">
          Map
        </T>
        <Icon sf="map.fill" ion="map" size={16} color="#FFFFFF" />
      </Pressable>
      <TabBar bottom={screen.bottom} />
    </View>
  );
}

/* The categories, with a line that slides under the picked one. */
const FIRST = { x: 0, w: 55 };
function Categories({ picked, onPick, top }: { picked: CategoryId; onPick: (id: CategoryId) => void; top: number }) {
  const scroll = useRef<ScrollViewInstance>(null);
  const places = useRef<Partial<Record<CategoryId, { x: number; w: number }>>>({});
  const slots = useRef<Partial<Record<CategoryId, number>>>({});
  const x = useSharedValue(FIRST.x);
  const w = useSharedValue(FIRST.w);
  const go = (id: CategoryId, animated: boolean) => {
    const slot = slots.current[id];
    const place = places.current[id];
    if (slot === undefined || !place) return;
    x.set(animated ? withSpring(slot + place.x, TRADE) : slot + place.x);
    w.set(animated ? withSpring(place.w, TRADE) : place.w);
    if (animated) scroll.current?.scrollTo({ x: Math.max(0, slot - 110), animated: true });
  };
  const line = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }], width: w.get() }));
  return (
    <ScrollView ref={scroll} horizontal showsHorizontalScrollIndicator={false} style={[styles.categories, { top }]} contentContainerStyle={styles.categoriesIn}>
      {CATEGORIES.map((c) => {
        const on = c.id === picked;
        const color = on ? ab.text : ab.soft;
        return (
          <Pressable
            key={c.id}
            onPress={() => {
              go(c.id, true);
              onPick(c.id);
            }}
            onLayout={(e) => {
              slots.current[c.id] = e.nativeEvent.layout.x;
              if (on) go(c.id, false);
            }}
            style={styles.category}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            accessibilityLabel={c.name}>
            <View style={styles.categoryIcon}>
              {c.under ? (
                <>
                  <Icon {...c.icon} size={23} color={color} weight="medium" />
                  <View style={styles.waves}>
                    <Icon {...c.under} size={22} color={color} weight="medium" />
                  </View>
                </>
              ) : (
                <Icon {...c.icon} size={27} color={color} />
              )}
            </View>
            <T
              size={12}
              weight="semibold"
              color={color}
              onLayout={(e) => {
                places.current[c.id] = { x: e.nativeEvent.layout.x, w: e.nativeEvent.layout.width };
                if (on) go(c.id, false);
              }}>
              {c.name}
            </T>
          </Pressable>
        );
      })}
      <Animated.View style={[styles.underline, line]} />
    </ScrollView>
  );
}

/** The switch above the homes: black, with a tick on its knob. */
function TotalPrice({ on, onChange }: { on: boolean; onChange: (on: boolean) => void }) {
  const t = useSharedValue(on ? 1 : 0);
  const track = useAnimatedStyle(() => ({ backgroundColor: interpolateColor(t.get(), [0, 1], ['#B0B0B0', ab.dark]) }));
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: t.get() * 16 }] }));
  const tick = useAnimatedStyle(() => ({ opacity: t.get() }));
  return (
    <Pressable
      onPress={() => {
        t.set(withSpring(on ? 0 : 1, TRADE));
        onChange(!on);
      }}
      style={styles.total}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      accessibilityLabel="Display total price, includes all fees, before taxes">
      <View style={styles.totalText}>
        <T size={15} weight="medium" line={20}>
          Display total price
        </T>
        <T size={14} line={20} color={ab.soft}>
          Includes all fees, before taxes
        </T>
      </View>
      <Animated.View style={[styles.track, track]}>
        <Animated.View style={[styles.knob, knob]}>
          <Animated.View style={tick}>
            <Icon sf="checkmark" ion="checkmark" size={12} color={ab.text} weight="medium" />
          </Animated.View>
        </Animated.View>
      </Animated.View>
    </Pressable>
  );
}

/** Grey shapes of two homes with a light passing over them, while a search is on. */
function Skeleton({ top, width }: { top: number; width: number }) {
  const t = useSharedValue(0);
  useEffect(() => {
    t.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.inOut(Easing.quad) }), -1));
  }, [t]);
  const sweep = useAnimatedStyle(() => ({ transform: [{ translateX: (t.get() * 2.4 - 1.2) * width }] }));
  const shape = (style: object) => (
    <View style={[styles.bone, style]}>
      <Animated.View style={[StyleSheet.absoluteFill, { width }, sweep]}>
        <LinearGradient colors={['rgba(255,255,255,0)', 'rgba(255,255,255,0.75)', 'rgba(255,255,255,0)']} start={{ x: 0, y: 0.5 }} end={{ x: 1, y: 0.5 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </View>
  );
  return (
    <Animated.View exiting={FadeOut.duration(260)} style={[StyleSheet.absoluteFill, styles.skeleton, { paddingTop: top }]} accessibilityLabel="Loading homes">
      {shape({ height: 72, borderRadius: 12, marginBottom: 25 })}
      {[0, 1].map((i) => (
        <View key={i} style={styles.item}>
          {shape({ height: (width * 327) / 344, borderRadius: 12 })}
          {shape({ height: 14, width: width * 0.52, marginTop: 15 })}
          {shape({ height: 14, width: width * 0.34, marginTop: 8 })}
          {shape({ height: 14, width: width * 0.42, marginTop: 8 })}
        </View>
      ))}
    </Animated.View>
  );
}

const TABS = [
  { name: 'Explore', sf: 'magnifyingglass', ion: 'search' },
  { name: 'Wishlists', sf: 'heart', ion: 'heart-outline' },
  { name: 'Trips' },
  { name: 'Messages', sf: 'bubble.middle.bottom', ion: 'chatbox-outline' },
  { name: 'Profile', sf: 'person.crop.circle', ion: 'person-circle-outline' },
] as const;

function TabBar({ bottom }: { bottom: number }) {
  return (
    <View style={[styles.tabBar, { height: bottom + at.tabBar }]}>
      {TABS.map((tab, i) => {
        const color = i === 0 ? ab.pink : '#717171';
        return (
          <Pressable key={tab.name} style={styles.tab} accessibilityRole="tab" accessibilityState={{ selected: i === 0 }} accessibilityLabel={tab.name}>
            {'sf' in tab ? (
              <Icon sf={tab.sf} ion={tab.ion} size={26} color={color} weight={i === 0 ? 'semibold' : 'regular'} />
            ) : (
              <Image contentFit="contain" source={require('@/assets/airbnb/mark.webp')} tintColor={color} style={styles.mark} />
            )}
            <T size={10} weight={i === 0 ? 'semibold' : 'medium'} color={color}>
              {tab.name}
            </T>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  header: { position: 'absolute', left: 0, right: 0, top: 0, backgroundColor: ab.page },
  edge: { position: 'absolute', left: 0, right: 0, bottom: 0, height: StyleSheet.hairlineWidth, backgroundColor: ab.line },
  filter: { position: 'absolute', right: at.margin },
  categories: { position: 'absolute', left: 0, right: 0, height: 59 },
  categoriesIn: { paddingHorizontal: 19.5, gap: 16 },
  category: { minWidth: 64, alignItems: 'center', paddingTop: 1, height: 59 },
  categoryIcon: { height: 27, alignItems: 'center', justifyContent: 'center', marginBottom: 2 },
  waves: { height: 9, marginTop: -3, justifyContent: 'center', overflow: 'hidden' },
  underline: { position: 'absolute', left: 0, bottom: 0, height: 2, backgroundColor: ab.text },
  total: {
    height: 73,
    marginBottom: 24,
    borderRadius: 12,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: ab.line,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 15,
    paddingRight: 15,
  },
  totalText: { flex: 1, gap: 2 },
  track: { width: 48, height: 32, borderRadius: 16, padding: 2 },
  knob: { width: 28, height: 28, borderRadius: 14, backgroundColor: '#FFFFFF', alignItems: 'center', justifyContent: 'center' },
  section: { marginBottom: 16 },
  item: { marginBottom: 40 },
  map: {
    position: 'absolute',
    alignSelf: 'center',
    height: 41,
    borderRadius: 20.5,
    paddingHorizontal: 20.5,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    backgroundColor: ab.dark,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  tabBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    backgroundColor: ab.page,
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: ab.line,
  },
  tab: { flex: 1, height: at.tabBar, alignItems: 'center', paddingTop: 8, gap: 2.5 },
  mark: { width: 26, height: 22, marginVertical: 2 },
  skeleton: { backgroundColor: ab.page, paddingHorizontal: at.margin },
  bone: { backgroundColor: '#EDECEE', borderRadius: 4, overflow: 'hidden' },
});
