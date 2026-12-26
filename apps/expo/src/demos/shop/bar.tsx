import { BlurView } from 'expo-blur';
import { GlassContainer, GlassView, isLiquidGlassAvailable } from 'expo-glass-effect';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ComponentProps, type ReactNode } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, { interpolate, useAnimatedProps, useAnimatedStyle, useDerivedValue, useSharedValue, withSpring, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { barBottom } from './bar-places';
import { T } from './bits';
import { useStage } from './stage';
import { metrics, sh } from './theme';

const HAS_GLASS = process.env.EXPO_OS === 'ios' && isLiquidGlassAvailable();
const AnimatedGlass = Animated.createAnimatedComponent(GlassView);
const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

const BAR = metrics.bar;
/** Glass this close runs together. Less than the gaps, so at rest the three stay apart. */
const MERGE = 9;
const PILL = 43.5;
const PITCH = 49;
const EDGE = 6.3;

const TABS: (Pick<IconProps, 'sf' | 'ion' | 'weight'> & { label: string; size: number })[] = [
  { label: 'Home', sf: 'house.fill', ion: 'home', size: 25.5 },
  { label: 'Search', sf: 'magnifyingglass', ion: 'search', size: 24.5, weight: 'semibold' },
  { label: 'Categories', sf: 'square.grid.2x2.fill', ion: 'grid', size: 24 },
  { label: 'Orders', sf: 'archivebox.fill', ion: 'archive', size: 24 },
];

type Props = {
  tab: number;
  onTab: (tab: number) => void;
  /** A page is open, so there is something to go back from. */
  open: boolean;
  onBack: () => void;
  onCart: () => void;
  /** 1 while the cart button is out. */
  bud: SharedValue<number>;
  /** The number in the basket; nothing while a card is on its way there. */
  count: number;
};

/**
 * The tab bar, and the two buttons that come out of its ends: back, which
 * follows the page it belongs to, and the cart. At rest inside the bar they
 * are one piece of glass with it.
 */
export function Bar({ tab, onTab, open, onBack, onCart, bud, count }: Props) {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const { depth, grip, toss } = useStage();
  const left = (W - metrics.barW) / 2;
  const right = left + metrics.barW;

  const out = useDerivedValue(() => interpolate(depth.get(), [0.2, 0.86], [0, 1], 'clamp'));
  const back = useAnimatedStyle(() => {
    const t = out.get();
    const size = 30 + (BAR - 30) * t;
    const middle = left + 22 + (-metrics.between - BAR / 2 - 22) * t;
    return { left: middle - size / 2, top: (BAR - size) / 2, width: size, height: size, borderRadius: size / 2 };
  });
  const chevron = useAnimatedStyle(() => ({ opacity: interpolate(out.get(), [0.3, 0.85], [0, 1], 'clamp') }));

  const cart = useAnimatedStyle(() => {
    const t = bud.get();
    const size = (24 + (metrics.cart - 24) * t) * toss.bump.get();
    const middle = right - 20 + (metrics.between + metrics.cart / 2 + 20) * t;
    return { left: middle - size / 2, top: (BAR - size) / 2, width: size, height: size, borderRadius: size / 2 };
  });
  const purple = useAnimatedStyle(() => ({ opacity: interpolate(bud.get(), [0.05, 0.9], [0, 1], 'clamp') }));
  const basket = useAnimatedStyle(() => ({ transform: [{ scale: interpolate(bud.get(), [0, 1], [0.45, 1]) * toss.bump.get() }] }));
  const glow = useAnimatedStyle(() => ({ opacity: interpolate(bud.get(), [0.5, 1], [0, 1], 'clamp') }));

  // While a button parts from the bar or joins it, the bar swells a little and its icons go soft. Not for a page merely held.
  const parting = useDerivedValue(() => {
    const a = out.get();
    const b = Math.max(0, Math.min(1, bud.get()));
    return Math.max(4 * a * (1 - a) * (1 - grip.get()), 4 * b * (1 - b));
  });
  const middleBar = useAnimatedStyle(() => {
    const swell = 3.5 * parting.get();
    return { left: left - swell, top: -swell / 2, width: metrics.barW + swell * 2, height: BAR + swell, borderRadius: (BAR + swell) / 2 };
  });
  const inside = useAnimatedStyle(() => ({ transform: [{ translateX: 3.5 * parting.get() }, { translateY: 1.75 * parting.get() }] }));

  const at = useSharedValue(tab);
  useEffect(() => {
    at.set(withSpring(tab, { mass: 1, stiffness: 420, damping: 34 }));
  }, [tab, at]);
  const pill = useAnimatedStyle(() => ({ transform: [{ translateX: at.get() * PITCH }] }));

  const Pool = HAS_GLASS ? GlassContainer : View;
  const hasCart = count > 0;

  return (
    <>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(252,252,252,0)', 'rgba(252,252,252,0.3)', 'rgba(252,252,252,0.74)', 'rgba(252,252,252,0.88)']}
        locations={[0, 0.3, 0.75, 1]}
        style={styles.veil}
      />
      <View pointerEvents="none" style={[styles.row, { bottom: barBottom(insets.bottom) }]}>
        <Animated.View style={[styles.glow, { left: right + metrics.between }, glow]} />
        <Animated.View style={[styles.shade, back, chevron]} />
        <View style={[styles.shade, { left, top: 0, width: metrics.barW, height: BAR }]} />
      </View>
      <Pool {...(HAS_GLASS ? { spacing: MERGE } : null)} pointerEvents="box-none" style={[styles.row, { bottom: barBottom(insets.bottom) }]}>
        <Piece style={back}>
          <Animated.View style={[styles.fill, chevron]} pointerEvents={open ? 'auto' : 'none'}>
            <Pressable onPress={onBack} style={styles.fill} {...spoken(open, 'Back')}>
              <Icon sf="chevron.left" ion="chevron-back" size={19} color={sh.text} weight="semibold" />
            </Pressable>
          </Animated.View>
        </Piece>
        <Piece style={cart}>
          <Animated.View style={[StyleSheet.absoluteFill, styles.purple, purple]} />
          <Animated.View style={[styles.fill, purple]} pointerEvents={hasCart ? 'auto' : 'none'}>
            <Pressable onPress={onCart} style={styles.fill} {...spoken(hasCart, `Cart, ${count} ${count === 1 ? 'item' : 'items'}`)}>
              <Animated.View style={basket}>
                <Icon sf="cart.fill" ion="cart" size={27} color="#FFFFFF" weight="medium" />
                {hasCart && (
                  <View style={styles.count}>
                    <T size={count > 9 ? 8.4 : 10.6} weight="semibold" color={sh.cart} center>
                      {count}
                    </T>
                  </View>
                )}
              </Animated.View>
            </Pressable>
          </Animated.View>
        </Piece>
        <Piece style={middleBar}>
          <Animated.View style={[styles.inside, inside]}>
            <Animated.View style={[styles.pill, pill]} />
            {TABS.map((t, i) => (
              <Pressable
                key={t.label}
                onPress={() => onTab(i)}
                style={[styles.tab, { left: EDGE + PITCH * i }]}
                accessibilityRole="tab"
                accessibilityState={{ selected: i === tab }}
                accessibilityLabel={t.label}>
                <Icon sf={t.sf} ion={t.ion} size={t.size} weight={t.weight} color={i === tab ? '#111111' : '#6B6769'} />
              </Pressable>
            ))}
          </Animated.View>
          <Soft amount={parting} />
        </Piece>
      </Pool>
    </>
  );
}

function Piece({ style, children }: { style: ComponentProps<typeof Animated.View>['style']; children: ReactNode }) {
  if (HAS_GLASS) {
    return (
      <AnimatedGlass glassEffectStyle="regular" colorScheme="light" tintColor="rgba(255,255,255,0.76)" isInteractive style={[styles.piece, style]}>
        {children}
      </AnimatedGlass>
    );
  }
  return <Animated.View style={[styles.piece, styles.flat, style]}>{children}</Animated.View>;
}

/** Blurs what lies under it, and isn't there at all in between. */
function Soft({ amount }: { amount: SharedValue<number> }) {
  // A blur made while the screen is still being pushed sticks at full strength.
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const t = setTimeout(() => setReady(true), 900);
    return () => clearTimeout(t);
  }, []);
  const props = useAnimatedProps(() => ({ intensity: 13 * amount.get() }));
  const style = useAnimatedStyle(() => ({ opacity: amount.get() > 0.02 ? 1 : 0 }));
  if (!ready || !HAS_GLASS) return null;
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, style]}>
      <AnimatedBlur animatedProps={props} tint="light" style={StyleSheet.absoluteFill} />
    </Animated.View>
  );
}

/** A button inside glass can only be hidden from VoiceOver by itself. */
const spoken = (on: boolean, label: string) =>
  ({
    accessible: on,
    accessibilityElementsHidden: !on,
    importantForAccessibility: on ? 'yes' : 'no-hide-descendants',
    accessibilityRole: on ? 'button' : undefined,
    accessibilityLabel: on ? label : undefined,
  }) as const;

const styles = StyleSheet.create({
  veil: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 92 },
  row: { position: 'absolute', left: 0, right: 0, height: BAR },
  piece: { position: 'absolute', overflow: 'hidden' },
  flat: { backgroundColor: 'rgba(255,255,255,0.94)', boxShadow: '0 4px 18px rgba(0,0,0,0.12)' },
  fill: { flex: 1, alignSelf: 'stretch', alignItems: 'center', justifyContent: 'center' },
  purple: { backgroundColor: sh.cart },
  glow: {
    position: 'absolute',
    top: (BAR - metrics.cart) / 2,
    width: metrics.cart,
    height: metrics.cart,
    borderRadius: metrics.cart / 2,
    boxShadow: '0 5px 20px rgba(84,51,235,0.3)',
  },
  shade: { position: 'absolute', borderRadius: BAR / 2, boxShadow: '0 5px 20px rgba(0,0,0,0.11)' },
  count: { position: 'absolute', left: 7, right: 1.5, top: 5, height: 12, justifyContent: 'center' },
  pill: { position: 'absolute', left: EDGE, top: (BAR - PILL) / 2, width: PILL, height: PILL, borderRadius: PILL / 2, backgroundColor: 'rgba(255,255,255,0.92)' },
  inside: { width: metrics.barW, height: BAR },
  tab: { position: 'absolute', top: 0, width: PILL, height: BAR, alignItems: 'center', justifyContent: 'center' },
});
