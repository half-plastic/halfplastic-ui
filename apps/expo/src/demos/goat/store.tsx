import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo, useState } from 'react';
import { ScrollView, Share, StyleSheet, Text, View } from 'react-native';
import Animated, { useAnimatedScrollHandler, useAnimatedStyle, useSharedValue, type AnimatedRef, type SharedValue } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { collections, dollars, LAST, PER_PAGE, shoes, type Shoe } from './data';
import { Sky } from './lights';
import { Ring } from './ring';
import { mono, sans, SHOE_RATIO, type Layout } from './theme';

const PAGES = Math.ceil(shoes.length / PER_PAGE);
const ROW = 124.5;

type Props = {
  l: Layout;
  /** Off while a shoe's page covers it. */
  live: boolean;
  pager: AnimatedRef<Animated.ScrollView>;
  onOpen: (at: number) => void;
};

/** The blue page: collections along the top, the shoes nine at a time. */
export const Store = memo(function Store({ l, live, pager, onOpen }: Props) {
  const [playing, setPlaying] = useState(true);
  const page = useSharedValue(0);
  const onScroll = useAnimatedScrollHandler((e) => page.set(e.contentOffset.x / l.W));
  const turn = (by: number) => {
    const to = Math.min(PAGES - 1, Math.max(0, Math.round(page.get()) + by));
    pager.current?.scrollTo({ x: to * l.W, animated: true });
  };
  // The grid stands on the first row's soles; on a short screen the rows move up together.
  const row = Math.min(ROW, (l.H - l.bottom - l.top - 404) / 3);
  const soles = l.top + 308;
  return (
    // Kept a view of its own: folded away and brought back as `live` changes, it would drop the sky, which is only drawn once.
    <View style={StyleSheet.absoluteFill} collapsable={false} accessibilityElementsHidden={!live}>
      <Sky width={l.W} height={l.H} />
      <Header top={l.top + 17} />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={[styles.strip, { top: l.top + 81 }]}
        contentContainerStyle={styles.stripRow}>
        {collections.map((c, i) => (
          <Pressable
            key={c.label}
            style={styles.thumb}
            accessibilityRole="button"
            accessibilityLabel={i === 0 ? `${c.label}, ${playing ? 'pause' : 'play'}` : c.label}
            onPress={i === 0 ? () => setPlaying((p) => !p) : undefined}>
            <Image source={c.picture} style={StyleSheet.absoluteFill} contentFit="cover" />
            <View style={styles.thumbGlass} />
            {i === 0 ? <Ring playing={playing && live} /> : <Text style={styles.thumbText}>{c.title}</Text>}
          </Pressable>
        ))}
      </ScrollView>
      <Text style={[styles.title, { top: l.top + 203 }]} accessibilityRole="header">
        VANS PEARLIZED
      </Text>

      <Animated.ScrollView
        ref={pager}
        horizontal
        pagingEnabled
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsHorizontalScrollIndicator={false}
        style={[styles.grid, { top: soles - 66, height: row * 3 + 24 }]}>
        {Array.from({ length: PAGES }, (_, p) => (
          <View key={p} style={{ width: l.W }}>
            {shoes.slice(p * PER_PAGE, (p + 1) * PER_PAGE).map((shoe, i) => (
              <Tile
                key={shoe.id}
                shoe={shoe}
                at={p * PER_PAGE + i}
                left={l.W / 2 + ((i % 3) - 1) * l.column - l.column / 2}
                top={Math.floor(i / 3) * row}
                price={81.6 - Math.max(0, 100 - row) * 0.8}
                l={l}
                onOpen={onOpen}
              />
            ))}
          </View>
        ))}
      </Animated.ScrollView>

      <View style={[styles.dots, { top: soles + row * 2 + 61 }]} pointerEvents="none">
        {Array.from({ length: PAGES }, (_, i) => (
          <Dot key={i} at={i} page={page} />
        ))}
      </View>
      <Controls bottom={l.bottom} onTurn={turn} />
      <Tabs bottom={l.bottom + 4.6} />
      {/* From the clear sky under the first column to the shoe beside it. */}
    </View>
  );
});

function Header({ top }: { top: number }) {
  return (
    <View style={[styles.header, { top }]}>
      <LinearGradient colors={['rgba(255,255,255,0.17)', 'rgba(255,255,255,0.09)', 'rgba(255,255,255,0)']} locations={[0, 0.16, 0.36]} style={StyleSheet.absoluteFill} />
      <View style={styles.headerRim} />
      {/* Pressed into the bar: a pale edge with the letter itself over it, half a point lower. */}
      <Text style={[styles.brand, styles.brandEdge]} accessibilityElementsHidden importantForAccessibility="no">
        Skate
      </Text>
      <Text style={styles.brand} accessibilityRole="header">
        Skate
      </Text>
      <Pressable style={styles.menu} hitSlop={8} accessibilityRole="button" accessibilityLabel="Menu">
        <Icon sf="text.alignleft" ion="menu" size={13.5} color="#D5DBE8" weight="bold" />
      </Pressable>
    </View>
  );
}

type TileProps = { shoe: Shoe; at: number; left: number; top: number; price: number; l: Layout; onOpen: (at: number) => void };

const Tile = memo(function Tile({ shoe, at, left, top, price, l, onOpen }: TileProps) {
  const height = l.tile * SHOE_RATIO;
  return (
    <Pressable
      style={[styles.tile, { left, top, width: l.column }]}
      accessibilityRole="button"
      accessibilityLabel={`${shoe.name}, from ${dollars(shoe.from)}, ${at + 1} of ${LAST + 1}`}
      onPress={() => onOpen(at)}>
      <Image source={shoe.small} style={{ position: 'absolute', left: (l.column - l.tile) / 2, top: 66 - height, width: l.tile, height }} contentFit="fill" priority="high" />
      {shoe.date ? (
        <View style={[styles.badge, { top: shoe.date.includes('\n') ? 20.5 : 27, height: shoe.date.includes('\n') ? 31.5 : 19 }]}>
          <Text style={styles.badgeText}>{shoe.date}</Text>
        </View>
      ) : null}
      <View style={[styles.price, { top: price }]}>
        <Text style={styles.priceText}>${shoe.from}</Text>
      </View>
    </Pressable>
  );
});

function Dot({ at, page }: { at: number; page: SharedValue<number> }) {
  // Changes hands as the page crosses the middle.
  const on = useAnimatedStyle(() => ({ opacity: Math.min(1, Math.max(0.38, 1.9 - 1.8 * Math.abs(page.get() - at))) }));
  return <Animated.View style={[styles.dot, on]} />;
}

function Round({ sf, ion, label, size = 15, style, onPress }: Pick<IconProps, 'sf' | 'ion' | 'size'> & { label: string; style: object; onPress?: () => void }) {
  return (
    <Pressable style={[styles.round, styles.smoke, style]} hitSlop={4} accessibilityRole="button" accessibilityLabel={label} onPress={onPress}>
      <Icon sf={sf} ion={ion} size={size} color="#fff" weight="bold" />
    </Pressable>
  );
}

function Controls({ bottom, onTurn }: { bottom: number; onTurn: (by: number) => void }) {
  const [music, setMusic] = useState(false);
  const low = bottom + 68;
  return (
    <>
      <Round sf="arrowshape.turn.up.right.fill" ion="arrow-redo" label="Share" size={15} style={{ left: 21, bottom: low }} onPress={() => Share.share({ message: 'Vans Pearlized on GOAT' }).catch(() => {})} />
      <Round
        sf={music ? 'music.note' : 'music.note.slash'}
        ion={music ? 'musical-notes' : 'volume-mute'}
        label={music ? 'Turn music off' : 'Turn music on'}
        size={17}
        style={{ left: 69, bottom: low }}
        onPress={() => setMusic((m) => !m)}
      />
      <View style={[styles.shopRow, { bottom: low }]} pointerEvents="box-none">
        <Pressable style={[styles.shop, styles.smoke]} accessibilityRole="button" accessibilityLabel="Shop store">
          <Text style={styles.shopText}>SHOP STORE</Text>
        </Pressable>
      </View>
      <Round sf="arrowtriangle.up.fill" ion="caret-up" label="Previous page" size={12} style={{ right: 16, bottom: low + 46.5 }} onPress={() => onTurn(-1)} />
      <Round sf="arrowtriangle.down.fill" ion="caret-down" label="Next page" size={12} style={{ right: 16, bottom: low }} onPress={() => onTurn(1)} />
    </>
  );
}

const TABS = ['STORES', 'STYLES', 'SEARCH', 'SELL', 'PROFILE'];

/** Only Stores has a screen here; the others just take the highlight. */
function Tabs({ bottom }: { bottom: number }) {
  const [tab, setTab] = useState(0);
  return (
    <View style={[styles.tabs, styles.smoke, { bottom }]}>
      <LinearGradient colors={['rgba(20,32,42,0.1)', 'rgba(20,32,42,0)']} style={[StyleSheet.absoluteFill, styles.tabsShade]} />
      {TABS.map((t, i) => (
        <Pressable key={t} style={styles.tab} accessibilityRole="tab" accessibilityLabel={t.toLowerCase()} accessibilityState={{ selected: tab === i }} onPress={() => setTab(i)}>
          <Text style={[styles.tabText, tab === i && styles.tabOn]}>{t}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    position: 'absolute',
    left: 16,
    right: 15,
    height: 53,
    borderRadius: 26.5,
    borderCurve: 'continuous',
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,14,0.34)',
  },
  headerRim: {
    ...StyleSheet.absoluteFill,
    borderRadius: 26.5,
    borderCurve: 'continuous',
    boxShadow: 'inset 0px 0px 9px rgba(255,255,255,0.12), inset 0px -1px 0.5px rgba(255,235,220,0.09)',
  },
  brand: { fontFamily: sans.semibold, fontSize: 22.1, letterSpacing: 0.05, color: '#3C61A6' },
  brandEdge: { position: 'absolute', color: 'rgba(205,216,238,0.72)', transform: [{ translateX: -0.4 }, { translateY: -0.7 }] },
  menu: { position: 'absolute', right: 34, width: 22, height: 30, alignItems: 'center', justifyContent: 'center' },
  strip: { position: 'absolute', left: 0, right: 0, height: 96.5 },
  stripRow: { paddingHorizontal: 16, gap: 10.4 },
  thumb: { width: 72, height: 96.5, borderRadius: 7.5, borderCurve: 'continuous', overflow: 'hidden', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(0,4,28,0.2)' },
  thumbGlass: {
    ...StyleSheet.absoluteFill,
    borderRadius: 7.5,
    borderCurve: 'continuous',
    boxShadow: 'inset 0px 5px 11px rgba(255,255,255,0.13), inset 0px 0px 4px rgba(255,255,255,0.1), inset 0px -0.7px 0.5px rgba(255,255,255,0.13)',
  },
  thumbText: { fontFamily: sans.semibold, fontSize: 9.35, lineHeight: 12.8, textAlign: 'center', color: 'rgba(255,255,255,0.8)' },
  title: { position: 'absolute', left: 16, fontSize: 15, lineHeight: 20, color: '#fff', ...mono.medium },
  grid: { position: 'absolute', left: 0, right: 0 },
  tile: { position: 'absolute', height: 118 },
  badge: { position: 'absolute', left: 5.2, width: 31.5, borderRadius: 5.5, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(4,14,30,0.52)' },
  badgeText: { fontSize: 9.8, lineHeight: 9.8, textAlign: 'center', color: 'rgba(255,255,255,0.6)', ...mono.medium },
  price: { position: 'absolute', alignSelf: 'center', height: 27.7, minWidth: 55.5, paddingHorizontal: 12, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(255,255,255,0.115)' },
  priceText: { fontSize: 13, color: '#E4F0FF', ...mono.semibold },
  dots: { position: 'absolute', alignSelf: 'center', flexDirection: 'row', gap: 4 },
  dot: { width: 5, height: 5, borderRadius: 2.5, backgroundColor: '#fff' },
  smoke: { backgroundColor: 'rgba(62,76,88,0.37)', boxShadow: '0px 2px 8px rgba(50,80,110,0.16)' },
  round: { position: 'absolute', width: 37.5, height: 37.5, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  shopRow: { position: 'absolute', left: 0, right: 0, alignItems: 'center' },
  shop: { width: 101.5, height: 37.5, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  shopText: { fontSize: 11, color: 'rgba(255,255,255,0.88)', ...mono.medium },
  tabs: { position: 'absolute', left: 16, right: 15, height: 48, borderRadius: 24, borderCurve: 'continuous', flexDirection: 'row', paddingHorizontal: 31 },
  tabsShade: { borderRadius: 24, overflow: 'hidden' },
  tab: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  tabText: { fontSize: 10, color: 'rgba(255,255,255,0.32)', ...mono.medium },
  tabOn: { color: '#fff', ...mono.semibold },
});
