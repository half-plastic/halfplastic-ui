import { Image } from 'expo-image';
import { GlassContainer, GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, use, useState, type ComponentProps, type ReactNode } from 'react';
import { Share, StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedReaction, useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable, type PressableProps } from '@/components/pressable';
import { T } from './bits';
import { me } from './data';
import { useStage } from './stage';
import { co } from './theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();
const AnimatedGlass = Animated.createAnimatedComponent(GlassView);

const SIDE = 20;
const SIZE = 61;
const SAVE_W = 164;
const BETWEEN = 7.5;
/** Pieces this close run into one drop. Less than the gaps, so at rest they stay apart. */
const MERGE = 6;

type Place = { x: number; w: number };

function mix(t: number, a: number, b: number) {
  'worklet';
  return a + (b - a) * t;
}

/**
 * The one bar. In the shop it is the tab bar and search; as a page opens the
 * tabs shrink into Save, search becomes More and Share comes out of the tabs'
 * left end; further down the page the three run together into a way back up.
 */
export function Bar({ onShop }: { onShop: () => void }) {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { bar, up, pages, saved, toggleSaved } = useStage();
  const page = pages.at(-1);
  const open = !!page;
  const isSaved = !!page && saved.has(page.item.id);
  const [folded, setFolded] = useState(false);
  useAnimatedReaction(
    () => up.get() > 0.5,
    (now, before) => {
      if (before !== null && now !== before) scheduleOnRN(setFolded, now);
    },
  );

  const middle = (W - SIZE) / 2;
  const first = (W - SIZE * 2 - SAVE_W - BETWEEN * 2) / 2;
  const tabsW = W - SIDE * 2 - SIZE - 11;
  const share = usePiece(bar, up, { x: SIDE, w: SIZE }, { x: first, w: SIZE }, middle);
  const main = usePiece(bar, up, { x: SIDE, w: tabsW }, { x: first + SIZE + BETWEEN, w: SAVE_W }, middle);
  const more = usePiece(bar, up, { x: W - SIDE - SIZE, w: SIZE }, { x: first + SIZE + SAVE_W + BETWEEN * 2, w: SIZE }, middle);

  const inShop = useAnimatedStyle(() => ({ opacity: interpolate(bar.get(), [0, 0.55], [1, 0], 'clamp') }));
  const onPage = useAnimatedStyle(() => ({
    opacity: interpolate(bar.get(), [0.35, 1], [0, 1], 'clamp') * interpolate(up.get(), [0, 0.6], [1, 0], 'clamp'),
  }));
  const ink = useAnimatedStyle(() => ({
    opacity: interpolate(bar.get(), [0, 1], [0, 1], 'clamp') * interpolate(up.get(), [0, 0.85], [1, 0], 'clamp'),
  }));
  const arrow = useAnimatedStyle(() => ({ opacity: interpolate(up.get(), [0.5, 1], [0, 1], 'clamp') }));

  const bottom = Math.max(insets.bottom - 13.5, 12);
  const Pool = HAS_GLASS ? GlassContainer : View;

  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(252,252,252,0)', 'rgba(252,252,252,0.22)', 'rgba(252,252,252,0.62)', 'rgba(252,252,252,0.82)']}
        locations={[0, 0.35, 0.72, 1]}
        style={styles.veil}
      />
      <Pool {...(HAS_GLASS ? { spacing: MERGE } : null)} pointerEvents="box-none" style={[styles.row, { bottom }]}>
        <Piece style={share} bare>
          <Face style={onPage} on={open && !folded}>
            <Button
              onPress={() => page && Share.share({ message: `${page.item.title}, ${page.item.maker}` }).catch(() => {})}
              accessibilityLabel="Share">
              <Icon sf="square.and.arrow.up" ion="share-outline" size={22} color={co.text} weight="medium" />
            </Button>
          </Face>
        </Piece>
        <Piece style={more}>
          <Face style={inShop} on={!open}>
            <Button accessibilityLabel="Search">
              <Icon sf="magnifyingglass" ion="search" size={24} color="#4A4A4A" weight="regular" />
            </Button>
          </Face>
          <Face style={onPage} on={open && !folded}>
            <Button accessibilityLabel="More">
              <Icon sf="ellipsis" ion="ellipsis-horizontal" size={20} color={co.text} weight="bold" />
            </Button>
          </Face>
        </Piece>
        <Piece style={main}>
          <Animated.View pointerEvents="none" style={[styles.ink, ink]} />
          <Face style={[styles.tabs, inShop]} on={!open}>
            <Tab label="Home">
              <Icon sf="house" ion="home-outline" size={25} color="#4A4A4A" weight="regular" />
            </Tab>
            <Tab label="Discover">
              <Icon sf="globe" ion="globe-outline" size={24} color="#4A4A4A" weight="regular" />
            </Tab>
            <Tab label="Shop" selected onPress={onShop}>
              <Icon sf="bag.fill" ion="bag" size={24} color="#111111" weight="regular" />
            </Tab>
            <Tab label="Profile">
              <Image source={me} style={styles.me} contentFit="cover" />
            </Tab>
          </Face>
          <Face style={onPage} on={open && !folded}>
            <Button
              onPress={() => page && toggleSaved(page.item.id)}
              accessibilityState={{ selected: isSaved }}
              accessibilityLabel={isSaved ? 'Saved' : 'Save'}>
              <T size={15.4} weight="semibold" color="#FFFFFF" numberOfLines={1}>
                {isSaved ? 'Saved' : 'Save'}
              </T>
            </Button>
          </Face>
          <Face style={arrow} on={open && folded}>
            <Button onPress={() => page?.toTop()} accessibilityLabel="Back to top">
              <Icon sf="chevron.up" ion="chevron-up" size={19} color={co.text} weight="medium" />
            </Button>
          </Face>
        </Piece>
      </Pool>
    </>
  );
}

/** Where one piece of the bar is: in the shop, on a page, and folded into the middle. */
function usePiece(bar: SharedValue<number>, up: SharedValue<number>, shop: Place, page: Place, middle: number) {
  return useAnimatedStyle(() => {
    const b = bar.get();
    const u = up.get();
    return { left: mix(u, mix(b, shop.x, page.x), middle), width: mix(u, mix(b, shop.w, page.w), SIZE) };
  });
}

function Piece({ style, bare, children }: { style: ReturnType<typeof usePiece>; bare?: boolean; children: ReactNode }) {
  if (HAS_GLASS) {
    return (
      <AnimatedGlass glassEffectStyle="clear" colorScheme="light" tintColor="rgba(255,255,255,0.08)" style={[styles.piece, style]}>
        {children}
      </AnimatedGlass>
    );
  }
  return <Animated.View style={[styles.piece, !bare && styles.flat, style]}>{children}</Animated.View>;
}

const Current = createContext(true);

/** What a piece shows in one of the bar's states. Only the current one can be touched or read out. */
function Face({ on, style, children }: { on: boolean; style: ComponentProps<typeof Animated.View>['style']; children: ReactNode }) {
  return (
    <Animated.View
      style={[styles.face, style]}
      pointerEvents={on ? 'auto' : 'none'}>
      <Current value={on}>{children}</Current>
    </Animated.View>
  );
}

/** Hiding a whole face from VoiceOver does nothing inside glass, so its buttons see to it themselves. */
function Button({ style = styles.button, accessibilityRole = 'button', accessibilityLabel, ...rest }: PressableProps) {
  const on = use(Current);
  return (
    <Pressable
      {...rest}
      style={style}
      accessible={on}
      accessibilityElementsHidden={!on}
      importantForAccessibility={on ? 'yes' : 'no-hide-descendants'}
      accessibilityRole={on ? accessibilityRole : undefined}
      accessibilityLabel={on ? accessibilityLabel : undefined}
    />
  );
}

function Tab({ label, selected = false, onPress, children }: { label: string; selected?: boolean; onPress?: () => void; children: ReactNode }) {
  return (
    <Button style={styles.tab} onPress={onPress} accessibilityRole="tab" accessibilityState={{ selected }} accessibilityLabel={label}>
      {children}
    </Button>
  );
}

const styles = StyleSheet.create({
  veil: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 150 },
  row: { position: 'absolute', left: 0, right: 0, height: SIZE },
  piece: { position: 'absolute', top: 0, height: SIZE, borderRadius: SIZE / 2, overflow: 'hidden' },
  flat: { backgroundColor: 'rgba(255,255,255,0.9)', borderWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(0,0,0,0.1)' },
  face: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  button: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  ink: { ...StyleSheet.absoluteFill, backgroundColor: co.black, borderRadius: SIZE / 2 },
  tabs: { flexDirection: 'row', paddingHorizontal: 9 },
  tab: { flex: 1, height: SIZE, alignItems: 'center', justifyContent: 'center' },
  me: { width: 25, height: 25, borderRadius: 12.5 },
});
