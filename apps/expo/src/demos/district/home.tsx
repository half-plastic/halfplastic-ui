import { BlurView } from 'expo-blur';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, useWindowDimensions, View, type ViewInstance } from 'react-native';
import Animated, { interpolate, useAnimatedScrollHandler, useAnimatedStyle, useSharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { hypeLabel, movies, spotlight, type Movie } from './data';
import { Glass, GlassCircle } from './glass';
import { HypeButton } from './hype';
import { ds, font } from './theme';

export type Rect = { x: number; y: number; width: number; height: number };

const SIDE = 16;
const GAP = 12;
const FILTERS = ['Hindi', 'English', 'New Releases'] as const;
type Filter = (typeof FILTERS)[number];

type Props = {
  onOpenMovie: (list: Movie[], index: number, from: Rect, source: ViewInstance | null) => void;
  onBook: (movie: Movie) => void;
  registerTile: (id: string, view: ViewInstance | null) => void;
  hyped: Set<string>;
  toggleHype: (id: string) => void;
};

/** District's Movies tab: spotlight carousel, then every movie in a grid. */
export function Home({ onOpenMovie, onBook, registerTile, hyped, toggleHype }: Props) {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [filter, setFilter] = useState<Filter | null>(null);
  const y = useSharedValue(0);
  const headerH = insets.top + 58;

  const list = movies.filter((m) => {
    if (filter === 'Hindi') return m.language === 'Hindi' || m.dubs.includes('Hindi');
    if (filter === 'English') return m.language === 'English';
    if (filter === 'New Releases') return m.releasing !== null || m.year >= 2024;
    return true;
  });
  const tileW = (W - SIDE * 2 - GAP) / 2;

  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });
  const barStyle = useAnimatedStyle(() => ({ opacity: interpolate(y.get(), [0, 40], [0, 1], 'clamp') }));

  const open = (m: Movie, from: ViewInstance | null) => {
    const i = list.indexOf(m);
    if (!from) return onOpenMovie(list, i, { x: W / 2 - 60, y: 300, width: 120, height: 180 }, null);
    from.measureInWindow((x, y0, width, height) => onOpenMovie(list, i, { x, y: y0, width, height }, from));
  };

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: headerH, paddingBottom: insets.bottom + 110 }}>
        {/* The glow District paints behind the top of the tab. */}
        <LinearGradient
          pointerEvents="none"
          colors={['#1D3C73', '#1A2547', 'rgba(20,19,22,0)']}
          style={[styles.glow, { top: -headerH - 200, height: headerH + 560 }]}
        />

        <Text style={[styles.h1, { marginTop: 18 }]}>In the Spotlight</Text>
        <Spotlight width={W} onOpen={(m, v) => open(m, v)} onBook={onBook} hyped={hyped} toggleHype={toggleHype} />

        <Text style={[styles.h1, { marginTop: 30 }]}>All movies</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
          <Pressable style={styles.chip} accessibilityRole="button" accessibilityLabel="Filters">
            <Icon sf="slider.horizontal.3" ion="options-outline" size={13} color={ds.text} />
            <Text style={styles.chipText}>Filters</Text>
            <Icon sf="chevron.down" ion="chevron-down" size={10} color={ds.text} weight="semibold" />
          </Pressable>
          {FILTERS.map((f) => {
            const on = filter === f;
            return (
              <Pressable key={f} onPress={() => setFilter(on ? null : f)} style={[styles.chip, on && styles.chipOn]}>
                <Text style={[styles.chipText, on && styles.chipTextOn]}>{f}</Text>
              </Pressable>
            );
          })}
        </ScrollView>

        <View style={styles.grid}>
          {list.map((m) => (
            <Tile
              key={m.id}
              movie={m}
              width={tileW}
              hyped={hyped.has(m.id)}
              onHype={() => toggleHype(m.id)}
              onOpen={(v) => open(m, v)}
              register={(v) => registerTile(m.id, v)}
            />
          ))}
        </View>
      </Animated.ScrollView>

      {/* header */}
      <View style={[styles.header, { height: headerH, paddingTop: insets.top + 6 }]}>
        <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, barStyle]}>
          <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={[StyleSheet.absoluteFill, styles.headerTint]} />
          <View style={styles.headerLine} />
        </Animated.View>
        <GlassCircle size={40} label="Home">
          <Icon sf="house" ion="home-outline" size={18} color={ds.text} />
        </GlassCircle>
        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.headerTitle}>Movies</Text>
          <Pressable hitSlop={8} style={styles.location} accessibilityRole="button" accessibilityLabel="Change location">
            <Text style={styles.headerSub}>Pocket C3</Text>
            <Icon sf="chevron.down" ion="chevron-down" size={9} color={ds.textSecondary} weight="semibold" />
          </Pressable>
        </View>
        <GlassCircle size={40} label="Profile">
          <Icon sf="person.fill" ion="person" size={18} color="#C9C8CE" />
        </GlassCircle>
      </View>

      <TabBar bottom={insets.bottom} />
    </View>
  );
}

function Spotlight({
  width,
  onOpen,
  onBook,
  hyped,
  toggleHype,
}: {
  width: number;
  onOpen: (m: Movie, v: ViewInstance | null) => void;
  onBook: (m: Movie) => void;
  hyped: Set<string>;
  toggleHype: (id: string) => void;
}) {
  const cardW = width - 84;
  const pitch = cardW + 12;
  const [page, setPage] = useState(0);
  const refs = useRef<Record<string, ViewInstance | null>>({});
  return (
    <View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        snapToInterval={pitch}
        decelerationRate="fast"
        disableIntervalMomentum
        contentContainerStyle={{ paddingHorizontal: (width - cardW) / 2, gap: 12, paddingTop: 16 }}
        onMomentumScrollEnd={(e) => setPage(Math.round(e.nativeEvent.contentOffset.x / pitch))}>
        {spotlight.map((m) => (
          <Pressable
            key={m.id}
            ref={(v) => {
              refs.current[m.id] = v;
            }}
            onPress={() => onOpen(m, refs.current[m.id] ?? null)}
            style={[styles.spot, { width: cardW, height: cardW * 1.42 }]}>
            <Image source={m.poster} style={StyleSheet.absoluteFill} contentFit="cover" transition={150} />
            <LinearGradient
              colors={['rgba(14,13,16,0)', 'rgba(14,13,16,0.75)', '#0E0D10']}
              locations={[0, 0.45, 1]}
              style={styles.spotFade}
            />
            <Glass style={styles.nowShowing} interactive={false}>
              <Text style={styles.nowShowingText}>{m.releasing ? 'Coming soon' : 'Now showing'}</Text>
            </Glass>
            <View style={styles.spotInfo}>
              <Text style={styles.spotTitle} numberOfLines={1}>
                {m.title}
              </Text>
              <View style={styles.spotTags}>
                {m.tags.map((t) => (
                  <View key={t} style={styles.spotTag}>
                    <Text style={styles.spotTagText}>{t}</Text>
                  </View>
                ))}
              </View>
              <View style={styles.spotActions}>
                <Pressable onPress={() => onBook(m)} style={styles.spotBook}>
                  <Text style={styles.spotBookText}>Book tickets</Text>
                </Pressable>
                <HypeButton size={34} on={hyped.has(m.id)} onPress={() => toggleHype(m.id)} />
              </View>
            </View>
          </Pressable>
        ))}
      </ScrollView>
      <View style={styles.dots}>
        {spotlight.map((m, i) => (
          <View key={m.id} style={[styles.dot, i === page && styles.dotOn]} />
        ))}
      </View>
    </View>
  );
}

function Tile({
  movie,
  width,
  hyped,
  onHype,
  onOpen,
  register,
}: {
  movie: Movie;
  width: number;
  hyped: boolean;
  onHype: () => void;
  onOpen: (v: ViewInstance | null) => void;
  register: (v: ViewInstance | null) => void;
}) {
  const self = useRef<ViewInstance | null>(null);
  return (
    <Pressable
      ref={(v) => {
        self.current = v;
        register(v);
      }}
      onPress={() => onOpen(self.current)}
      style={[styles.tile, { width }]}>
      <Image source={movie.poster} style={{ width, height: width * 1.32 }} contentFit="cover" transition={150} />
      <View style={styles.tileInfo}>
        <View style={{ flex: 1 }}>
          <Text style={styles.tileTitle} numberOfLines={2}>
            {movie.title}
          </Text>
          <Text style={styles.tileMeta} numberOfLines={1}>
            {movie.certificate} | {movie.language}
            {movie.dubs.length ? ` +${movie.dubs.length} more` : ''}
          </Text>
          <Text style={styles.tileHype}>{hypeLabel(movie.hype + (hyped ? 1 : 0))} are hyped!</Text>
        </View>
        <HypeButton size={30} on={hyped} onPress={onHype} />
      </View>
    </Pressable>
  );
}

const TABS = [
  { label: 'Movies', sf: 'movieclapper', ion: 'film-outline' },
  { label: 'Upcoming', sf: 'calendar', ion: 'calendar-outline' },
  { label: 'Theatres', sf: 'popcorn', ion: 'pizza-outline' },
  { label: 'Search', sf: 'magnifyingglass', ion: 'search' },
] as const;

/** Floating liquid-glass tab bar. Only Movies is built. */
function TabBar({ bottom }: { bottom: number }) {
  return (
    <View pointerEvents="box-none" style={[styles.tabWrap, { bottom: Math.max(bottom - 6, 12) }]}>
      <Glass style={styles.tabBar} interactive={false}>
        <View style={styles.tabRow}>
          {TABS.map((t, i) => (
            <Pressable
              key={t.label}
              style={[styles.tab, i === 0 && styles.tabOn]}
              accessibilityRole="button"
              accessibilityLabel={t.label}
              accessibilityState={{ selected: i === 0 }}>
              <Icon sf={t.sf} ion={t.ion} size={21} color={i === 0 ? ds.text : ds.textSecondary} />
              <Text style={[styles.tabText, i === 0 && { color: ds.text }]}>{t.label}</Text>
            </Pressable>
          ))}
        </View>
      </Glass>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ds.bg },
  glow: { position: 'absolute', left: 0, right: 0 },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: SIDE,
  },
  headerTint: { backgroundColor: 'rgba(20,19,22,0.55)' },
  headerLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    height: StyleSheet.hairlineWidth,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  headerTitle: { color: ds.text, fontFamily: font.semibold, fontSize: 17 },
  location: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 4, marginTop: 1 },
  headerSub: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 13.5 },
  h1: { color: ds.text, fontFamily: font.semibold, fontSize: 21, marginLeft: SIDE },
  chips: { paddingHorizontal: SIDE, gap: 8, paddingTop: 16, paddingBottom: 18 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    height: 34,
    paddingHorizontal: 13,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: ds.border,
    backgroundColor: ds.surface,
  },
  chipOn: { backgroundColor: ds.text, borderColor: ds.text },
  chipText: { color: ds.text, fontFamily: font.medium, fontSize: 13.5 },
  chipTextOn: { color: ds.bg },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: GAP, paddingHorizontal: SIDE },
  tile: {
    borderRadius: 14,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: ds.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: ds.border,
  },
  tileInfo: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, padding: 12, paddingRight: 10, minHeight: 96 },
  tileTitle: { color: ds.text, fontFamily: font.medium, fontSize: 16, lineHeight: 20 },
  tileMeta: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 12.5, marginTop: 4 },
  tileHype: { color: ds.hype, fontFamily: font.medium, fontSize: 12.5, marginTop: 3 },
  spot: {
    borderRadius: 22,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: ds.surface,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: ds.borderHi,
  },
  spotFade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: '55%' },
  nowShowing: { position: 'absolute', top: 12, right: 12, height: 28, paddingHorizontal: 12, borderRadius: 14 },
  nowShowingText: { color: ds.text, fontFamily: font.medium, fontSize: 12.5 },
  spotInfo: { position: 'absolute', left: 0, right: 0, bottom: 18, alignItems: 'center', paddingHorizontal: 14 },
  spotTitle: { color: ds.white, fontFamily: font.bold, fontSize: 26, textAlign: 'center' },
  spotTags: { flexDirection: 'row', gap: 6, marginTop: 10 },
  spotTag: {
    height: 24,
    paddingHorizontal: 10,
    borderRadius: 12,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.18)',
    backgroundColor: 'rgba(255,255,255,0.06)',
  },
  spotTagText: { color: '#D6D5DA', fontFamily: font.regular, fontSize: 12 },
  spotActions: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 14 },
  spotBook: { height: 36, paddingHorizontal: 18, borderRadius: 18, backgroundColor: ds.white, justifyContent: 'center' },
  spotBookText: { color: '#111', fontFamily: font.semibold, fontSize: 14 },
  dots: { flexDirection: 'row', justifyContent: 'center', gap: 5, marginTop: 14 },
  dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: '#4A4950' },
  dotOn: { width: 14, backgroundColor: ds.text },
  tabWrap: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  tabBar: { height: 62, borderRadius: 31, paddingHorizontal: 4 },
  tabRow: { flexDirection: 'row', alignItems: 'center', height: '100%' },
  tab: { width: 82, height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', gap: 3 },
  tabOn: { backgroundColor: 'rgba(255,255,255,0.1)' },
  tabText: { color: ds.textSecondary, fontFamily: font.medium, fontSize: 11 },
});
