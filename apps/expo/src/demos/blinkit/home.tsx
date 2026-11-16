import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { TileArt } from './art';
import { sections, type Category } from './data';
import { Glass, GlassCircle } from './glass';
import { bk } from './theme';

const SIDE = 12;
const COL_GAP = 9;
const SEARCH_H = 46;
/** Header block above the search bar (below the safe area). */
const INTRO_H = 92;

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

  const onScroll = useAnimatedScrollHandler((e) => {
    y.set(e.contentOffset.y);
  });

  // Search rides up with the page until it reaches the top, then sticks.
  const searchStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.max(insets.top + 6, searchTop - y.get()) }],
  }));
  const pinnedBg = useAnimatedStyle(() => ({
    opacity: interpolate(y.get(), [INTRO_H - 30, INTRO_H - 6], [0, 1], 'clamp'),
  }));

  return (
    <View style={styles.root}>
      <Animated.ScrollView
        onScroll={onScroll}
        scrollEventThrottle={16}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: insets.bottom + 110 }}>
        <LinearGradient
          colors={[bk.yellow, bk.yellowMid, bk.yellowSoft, bk.yellowFade, '#FFFFFF']}
          locations={[0, 0.3, 0.6, 0.85, 1]}
          style={[styles.intro, { paddingTop: insets.top + 6, height: searchTop + SEARCH_H + 34 }]}>
          <View style={styles.introRow}>
            <View style={{ flex: 1 }}>
              <Text style={styles.kicker}>Blinkit in</Text>
              <View style={styles.etaRow}>
                <Text style={styles.eta}>8 minutes</Text>
                <View style={styles.allDay}>
                  <Icon sf="clock" ion="time-outline" size={10} color="#3A3A3A" />
                  <Text style={styles.allDayText}>24/7</Text>
                </View>
              </View>
              <View style={styles.addressRow}>
                <Text style={styles.address} numberOfLines={1}>
                  <Text style={styles.addressStrong}>HOME</Text> - Floor 1st, 6315, Pocket C3
                </Text>
                <Icon sf="arrowtriangle.down.fill" ion="caret-down" size={7} color={bk.text} />
              </View>
            </View>
            <View style={styles.wallet}>
              <Icon sf="wallet.bifold.fill" ion="wallet" size={17} color="#3A3A3A" />
              <Text style={styles.walletText}>₹0</Text>
            </View>
            <View style={styles.profile}>
              <Icon sf="person.fill" ion="person" size={17} color={bk.text} />
            </View>
          </View>
        </LinearGradient>

        {sections.map((s) => (
          <View key={s.title} style={styles.section}>
            <Text style={styles.sectionTitle}>{s.title}</Text>
            <View style={[styles.grid, { gap: COL_GAP }]}>
              {s.items.map((c) => (
                <Pressable key={c.id} onPress={() => onOpenCategory(c)} style={{ width: tile }} accessibilityRole="button">
                  {({ pressed }) => (
                    <>
                      <View style={[styles.tile, { width: tile, height: tile }, pressed && styles.pressed]}>
                        <TileArt emoji={c.emoji} size={tile * 0.84} />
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

      {/* pinned search */}
      <Animated.View pointerEvents="none" style={[styles.pinnedBg, { height: insets.top + SEARCH_H + 14 }, pinnedBg]} />
      <Animated.View style={[styles.searchRow, searchStyle]}>
        <View style={styles.search}>
          <Icon sf="magnifyingglass" ion="search" size={18} color={bk.text} weight="medium" />
          <Text style={styles.searchText} numberOfLines={1}>
            Search for atta, dal, coke and more
          </Text>
        </View>
        <GlassCircle size={SEARCH_H} label="Voice search" appearDelay={150}>
          <Icon sf="waveform" ion="mic-outline" size={18} color="#8C8C8C" />
        </GlassCircle>
      </Animated.View>

      <TabBar bottom={insets.bottom} />
    </View>
  );
}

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
              <View key={t.label} style={[styles.tab, on && styles.tabOn]}>
                <Icon sf={t.sf} ion={t.ion} size={19} color={bk.text} />
                <Text style={[styles.tabLabel, on && styles.tabLabelOn]}>{t.label}</Text>
              </View>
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
  wallet: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  walletText: { position: 'absolute', bottom: -9, fontSize: 9, fontWeight: '700', color: bk.text },
  profile: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  section: { marginTop: 14, paddingHorizontal: SIDE },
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
  pinnedBg: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 2 },
  },
  searchRow: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    top: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  search: {
    flex: 1,
    height: SEARCH_H,
    borderRadius: SEARCH_H / 2,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#EDEDED',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    gap: 10,
  },
  searchText: { color: '#5E5E5E', fontSize: 14.5, flex: 1 },
  tabBar: { position: 'absolute', left: 20, right: 20, flexDirection: 'row', alignItems: 'center', gap: 8 },
  tabs: { flex: 1, height: 62, borderRadius: 31 },
  tabsInner: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 5 },
  tab: { flex: 1, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center', gap: 2 },
  tabOn: { backgroundColor: 'rgba(0,0,0,0.07)' },
  tabLabel: { color: bk.text, fontSize: 10, fontWeight: '500' },
  tabLabelOn: { fontWeight: '700' },
  bistro: { color: bk.text, fontSize: 11, fontWeight: '900', fontStyle: 'italic' },
});
