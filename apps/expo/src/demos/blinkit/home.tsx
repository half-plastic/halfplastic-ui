import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { RefreshControl, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { TileArt } from './art';
import { sections, type Category } from './data';
import { Glass, GlassCircle, GlassPane } from './glass';
import { bk } from './theme';

const SIDE = 12;
const COL_GAP = 9;
const SEARCH_H = 49;
/** Search bar top, below the safe area, before scrolling. */
const INTRO_H = 78;
/** The yellow block ends this far below the search bar, on a hard edge. */
const INTRO_TAIL = 14;

type Props = { onOpenCategory: (c: Category) => void };

/**
 * The Categories tab: yellow delivery header, a search bar that pins to the
 * top as the grid scrolls under it, and a floating glass tab bar.
 */
export function Home({ onOpenCategory }: Props) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  const tile = Math.floor((width - SIDE * 2 - COL_GAP * 3) / 4);
  const y = useSharedValue(0);
  const searchTop = insets.top + INTRO_H;

  // Pinned, the search rides right up under the status bar, as in Blinkit.
  const pinTop = insets.top - 2;
  const introH = searchTop + SEARCH_H + INTRO_TAIL;

  const [refreshing, setRefreshing] = useState(false);
  const refresh = () => {
    setRefreshing(true);
    setTimeout(() => setRefreshing(false), 1200);
  };

  // The content is inset by the header's height (so the native refresh
  // spinner appears in the gap under it), so offsets start at -introH.
  const onScroll = useAnimatedScrollHandler((e) => {
    const sy = e.contentOffset.y + introH;
    y.set(sy);
  });

  // Header and search move with the page, but not past the top (a pull
  // down slides the content under them instead). The search then sticks.
  // Around the pin point the header crossfades into the glass pane behind it,
  // rather than sliding its edge across the pane (which shows as a step).
  const pinAt = searchTop - pinTop;
  const headerStyle = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [pinAt - 20, pinAt + 10], [1, 0], 'clamp'),
    transform: [{ translateY: -Math.max(0, y.get()) }],
  }));
  // The delivery row fades out over the first ~40pt of scroll, so it's gone
  // before it reaches the status bar (measured off the reference).
  const introFade = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [0, 40], [1, 0], 'clamp'),
  }));
  // ...and the whole header washes toward white as it goes (≈30% white by
  // 18pt of scroll in the reference), taking the search's glass with it.
  const veil = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [0, 18, 80], [0, 0.3, 0.75], 'clamp'),
  }));
  // The header's drop shadow is for the page at rest; it's gone before the
  // header's edge reaches the glass pane, where it would read as a line.
  const shadowFade = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [20, 60], [1, 0], 'clamp'),
  }));
  const searchStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(pinTop, searchTop - Math.max(0, y.get())) }],
  }));

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        automaticallyAdjustContentInsets={false}
        contentInsetAdjustmentBehavior="never"
        contentInset={{ top: introH }}
        contentOffset={{ x: 0, y: -introH }}
        scrollIndicatorInsets={{ top: introH }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} tintColor="#8A8A8A" />}
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}>

        {sections.map((s) => (
          <View key={s.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{s.title}</Text>
            <View style={[styles.grid, { gap: COL_GAP }]}>
              {s.items.map((c) => (
                <Pressable key={c.id} onPress={() => onOpenCategory(c)} style={{ width: tile }} accessibilityRole="button">
                  {({ pressed }) => (
                    <>
                      <View style={[styles.tile, { width: tile, height: tile }, pressed && styles.pressed]}>
                        <TileArt category={c} size={tile * 0.84} />
                      </View>
                      <Text style={styles.tileLabel} numberOfLines={2}>
                        {c.name}
                      </Text>
                    </>
                  )}
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        <View style={styles.footer}>
          <Text style={styles.footerLine}>India’s last{'\n'}minute app ❤️</Text>
          <Text style={styles.footerMark}>blinkit</Text>
        </View>
      </Animated.ScrollView>

      {/* FAKE native header edge. halfplastic ui embeds each demo inside a host
          app's route, so it can't use a real native navigation bar, which is
          the only place iOS draws its "hard" scroll edge. In your own app, use
          the native one instead (Expo SDK 58: a native stack screen with a
          transparent header and `scrollEdgeEffects: { top: 'hard' }`, search in
          the header); see the notes on `GlassPane` in ./glass.tsx.
          Here, a glass pane sits behind the pinned search, under the header, and
          the header crossfades into it around the pin point. */}
      <GlassPane height={pinTop + SEARCH_H + 12} />

      {/* The header sits over the scroll view: it scrolls away with the page,
          but never follows a pull past the top, so the page slides under it.
          Only its buttons take touches; a drag anywhere else scrolls the page. */}
      <Animated.View pointerEvents="box-none" style={[styles.header, headerStyle]}>
          {/* sampled down the reference: yellow into cream, cut off on a hard edge */}
          <LinearGradient
            pointerEvents="box-none"
            colors={['#F7C440', '#F9CE5F', '#FAE3A9', '#FEF3DA', '#FBF5E5']}
            locations={[0, (insets.top - 7) / introH, (insets.top + 73) / introH, (insets.top + 103) / introH, 1]}
            style={[styles.intro, { paddingTop: insets.top + 1, height: introH }]}>
            <Animated.View pointerEvents="box-none" style={[styles.introRow, introFade]}>
              <View pointerEvents="box-none" style={{ flex: 1 }}>
                <Text style={styles.kicker}>Blinkit in</Text>
                <View style={styles.etaRow}>
                  <Text style={styles.eta}>8 minutes</Text>
                  <View style={styles.allDay}>
                    <Icon sf="clock" ion="time-outline" size={10} color="#3A3A3A" />
                    <Text style={styles.allDayText}>24/7</Text>
                  </View>
                </View>
                <Pressable style={styles.addressRow} hitSlop={{ bottom: 8 }} accessibilityRole="button" accessibilityLabel="Change address">
                  <Text style={styles.address} numberOfLines={1}>
                    <Text style={styles.addressStrong}>HOME</Text> - Floor 1st, 6315, Pocket C3
                  </Text>
                  <Icon sf="arrowtriangle.down.fill" ion="caret-down" size={7} color={bk.text} />
                </Pressable>
              </View>
              <View>
                <GlassCircle size={38} label="Wallet" appearDelay={60}>
                  <Icon sf="wallet.bifold.fill" ion="wallet" size={17} color="#3A3A3A" />
                </GlassCircle>
                <Text style={styles.walletText}>₹0</Text>
              </View>
              <GlassCircle size={38} label="Profile" appearDelay={90}>
                <Icon sf="person.fill" ion="person" size={17} color={bk.text} />
              </GlassCircle>
            </Animated.View>
            <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.veil, veil]} />
          </LinearGradient>
          <Animated.View pointerEvents="none" style={[styles.introShadow, { top: introH }, shadowFade]}>
            <LinearGradient colors={SHADOW} style={StyleSheet.absoluteFill} />
          </Animated.View>
      </Animated.View>

      {/* pinned search */}
      <Animated.View style={[styles.searchRow, searchStyle]}>
        <Glass style={styles.search} outerStyle={styles.searchOuter} label="Search" appearDelay={100}>
          <View style={styles.searchInner}>
            <Icon sf="magnifyingglass" ion="search" size={19} color="#000000" weight="semibold" />
            <Text style={styles.searchText} numberOfLines={1}>
              Search for atta, dal, coke and more
            </Text>
          </View>
        </Glass>
        <GlassCircle size={SEARCH_H} label="Voice search" appearDelay={150}>
          <Icon sf="waveform" ion="mic-outline" size={23} color="#9A9A9A" weight="medium" />
        </GlassCircle>
      </Animated.View>

      <TabBar bottom={insets.bottom} />
    </View>
  );
}

/** Soft drop shadow under a hard-edged header, sampled: ~9% black fading out over ~20pt. */
const SHADOW = ['rgba(0,0,0,0.09)', 'rgba(0,0,0,0.035)', 'rgba(0,0,0,0)'] as const;

const TABS = [
  { label: 'Home', sf: 'house' as const, ion: 'home-outline' as const },
  { label: 'Categories', sf: 'square.grid.2x2.fill' as const, ion: 'grid' as const },
  { label: 'Print', sf: 'printer' as const, ion: 'print-outline' as const },
  { label: 'Ambulance', sf: 'cross.case' as const, ion: 'medkit-outline' as const },
];

function TabBar({ bottom }: { bottom: number }) {
  return (
    <View style={[styles.tabBar, { bottom: Math.max(bottom - 8, 12) }]} pointerEvents="box-none">
      <Glass style={styles.tabs} appearDelay={80} interactive={false}>
        <View style={styles.tabsInner}>
          {TABS.map((t) => {
            const on = t.label === 'Categories';
            return (
              <Pressable
                key={t.label}
                style={[styles.tab, on && styles.tabOn]}
                accessibilityRole="button"
                accessibilityLabel={t.label}
                accessibilityState={{ selected: on }}>
                <Icon sf={t.sf} ion={t.ion} size={19} color={bk.text} />
                <Text style={[styles.tabLabel, on && styles.tabLabelOn]}>{t.label}</Text>
              </Pressable>
            );
          })}
        </View>
      </Glass>
      <GlassCircle size={58} label="Bistro" appearDelay={140}>
        <Text style={styles.bistro}>bistro↗</Text>
      </GlassCircle>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FFFFFF' },
  intro: { paddingHorizontal: SIDE },
  introRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  kicker: { color: bk.text, fontSize: 11.5, fontWeight: '800' },
  etaRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 1 },
  eta: { color: bk.text, fontSize: 27, fontWeight: '900', letterSpacing: -0.4 },
  allDay: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 10,
    backgroundColor: 'rgba(255,255,255,0.45)',
  },
  allDayText: { color: '#3A3A3A', fontSize: 10, fontWeight: '700' },
  addressRow: { flexDirection: 'row', alignItems: 'center', gap: 5, marginTop: 2 },
  address: { color: bk.text, fontSize: 14.5, flexShrink: 1 },
  addressStrong: { fontWeight: '800' },
  walletText: { position: 'absolute', bottom: -11, alignSelf: 'center', fontSize: 9, fontWeight: '700', color: bk.text },
  section: { marginTop: 12, paddingHorizontal: SIDE },
  header: { position: 'absolute', left: 0, right: 0, top: 0 },
  veil: { backgroundColor: '#FFFFFF' },
  introShadow: { position: 'absolute', left: 0, right: 0, height: 22 },
  sectionTitle: { color: bk.text, fontSize: 17, fontWeight: '800', marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 16 },
  tile: {
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: bk.tileBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { transform: [{ scale: 0.96 }] },
  tileLabel: { color: '#262626', fontSize: 12.5, textAlign: 'center', marginTop: 6, lineHeight: 15.5 },
  footer: { paddingHorizontal: 20, paddingTop: 40, paddingBottom: 20 },
  footerLine: { color: '#C9C9C9', fontSize: 40, fontWeight: '900', lineHeight: 44, letterSpacing: -0.6 },
  footerMark: { color: '#CFCFCF', fontSize: 20, fontWeight: '900', marginTop: 24 },
  searchRow: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  searchOuter: { flex: 1 },
  search: { height: SEARCH_H, borderRadius: SEARCH_H / 2 },
  searchInner: { flex: 1, alignSelf: 'stretch', flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, gap: 10 },
  searchText: { color: '#141414', fontSize: 15.5, fontWeight: '500', flex: 1 },
  tabBar: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tabs: { flex: 1, height: 62, borderRadius: 31 },
  tabsInner: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 },
  tab: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabOn: { backgroundColor: 'rgba(0,0,0,0.07)' },
  tabLabel: { color: bk.text, fontSize: 10, fontWeight: '500' },
  tabLabelOn: { fontWeight: '700' },
  bistro: { color: bk.text, fontSize: 11, fontWeight: '900', fontStyle: 'italic' },
});
