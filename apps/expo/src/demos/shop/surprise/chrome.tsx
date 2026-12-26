import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from '../bits';
import { me } from '../data';
import { eveningAt } from './board-canvas';
import type { Collection } from './data';
import { su } from './theme';

const CLEAR = 'rgba(252,252,252,0)';

/** The page's colour closing in from above and below, so the board runs out softly under the buttons. Gone in the evening. */
export function Veils({ zoom, title }: { zoom: SharedValue<number>; title: SharedValue<number> }) {
  const insets = useSafeAreaInsets();
  const day = useAnimatedStyle(() => ({ opacity: 1 - eveningAt(zoom.get()) }));
  const under = useAnimatedStyle(() => ({ opacity: title.get() }));
  return (
    <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, day]}>
      <LinearGradient
        colors={['rgba(252,252,252,0.94)', 'rgba(252,252,252,0.7)', 'rgba(252,252,252,0.16)', CLEAR]}
        locations={[0, 0.36, 0.76, 1]}
        style={[styles.veilTop, { height: insets.top + 40 }]}
      />
      <Animated.View style={[styles.veilTop, { height: insets.top + 76 }, under]}>
        <LinearGradient colors={[su.page, 'rgba(252,252,252,0.97)', 'rgba(252,252,252,0.6)', CLEAR]} locations={[0, 0.66, 0.83, 1]} style={StyleSheet.absoluteFill} />
      </Animated.View>
      <LinearGradient
        colors={[CLEAR, 'rgba(252,252,252,0.42)', 'rgba(252,252,252,0.72)', 'rgba(252,252,252,0.95)']}
        locations={[0, 0.42, 0.68, 1]}
        style={[styles.veilBottom, { height: insets.bottom + 190 }]}
      />
    </Animated.View>
  );
}

type TopProps = {
  /** 1 inside a collection. */
  title: SharedValue<number>;
  open: boolean;
  collection: Collection;
  onLeave: () => void;
  onBack: () => void;
};

export function TopBar({ title, open, collection, onLeave, onBack }: TopProps) {
  const insets = useSafeAreaInsets();
  const cross = useAnimatedStyle(() => ({ opacity: 1 - title.get() }));
  const back = useAnimatedStyle(() => ({ opacity: title.get() }));
  const words = useAnimatedStyle(() => ({ opacity: title.get(), transform: [{ translateY: 7 * (1 - title.get()) }] }));

  // The dots go faint while the products are being fetched.
  const busy = useSharedValue(0);
  useEffect(() => {
    if (open) busy.set(withSequence(withTiming(1, { duration: 140 }), withDelay(760, withTiming(0, { duration: 260 }))));
    else busy.set(withTiming(0, { duration: 200 }));
  }, [open, busy]);
  const dots = useAnimatedStyle(() => ({ opacity: 1 - 0.62 * busy.get() }));

  return (
    <View style={[styles.top, { top: insets.top }]} pointerEvents="box-none">
      <Animated.View style={[styles.titles, words]} pointerEvents="none" accessible={open} accessibilityRole="header" accessibilityLabel={`${collection.title}. ${collection.about}`}>
        <T size={16} weight="semibold" color={su.text} numberOfLines={1} style={styles.title}>
          {collection.title}
        </T>
        <Running key={collection.title} text={collection.about} on={open} />
      </Animated.View>
      <Round onPress={open ? onBack : onLeave} label={open ? 'Back' : 'Close'}>
        <Animated.View style={[styles.centred, cross]}>
          <Icon sf="xmark" ion="close" size={16.5} color={su.text} weight="medium" />
        </Animated.View>
        <Animated.View style={[styles.centred, back]}>
          <Icon sf="chevron.left" ion="chevron-back" size={15.5} color={su.text} weight="semibold" />
        </Animated.View>
      </Round>
      <Round label="More">
        <Animated.View style={dots}>
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={17} color={su.text} weight="semibold" />
        </Animated.View>
      </Round>
    </View>
  );
}

const GAP = 56;

/** The line under the title: too long for its place, so it runs, round and round. */
function Running({ text, on }: { text: string; on: boolean }) {
  const [width, setWidth] = useState(0);
  const x = useSharedValue(0);
  useEffect(() => {
    if (!on || !width) {
      x.set(withDelay(300, withTiming(0, { duration: 1 })));
      return;
    }
    const round = width + GAP;
    x.set(0);
    x.set(withDelay(2000, withRepeat(withTiming(-round, { duration: round * 52, easing: Easing.linear }), -1)));
  }, [on, width, x]);
  const style = useAnimatedStyle(() => ({ transform: [{ translateX: x.get() }] }));
  return (
    <View style={styles.running}>
      <Animated.View style={[styles.run, style]}>
        <T size={13.6} color={su.soft} numberOfLines={1} onLayout={(e) => setWidth(Math.round(e.nativeEvent.layout.width))}>
          {text}
        </T>
        <T size={13.6} color={su.soft} numberOfLines={1} style={{ marginLeft: GAP }}>
          {text}
        </T>
      </Animated.View>
      <LinearGradient colors={[su.page, CLEAR]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.runFade, { left: 0 }]} />
      <LinearGradient colors={[CLEAR, su.page]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[styles.runFade, { right: 0 }]} />
    </View>
  );
}

function Round({ onPress, label, children }: { onPress?: () => void; label: string; children: ReactNode }) {
  return (
    <Pressable onPress={onPress} hitSlop={6} style={({ pressed }) => [styles.round, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={label}>
      {children}
    </Pressable>
  );
}

type BottomProps = {
  zoom: SharedValue<number>;
  /** The chips and the search leave as the board does, and come back with it. */
  dive: SharedValue<number>;
  open: boolean;
  onSurprise: () => void;
  onForMe: () => void;
};

export function BottomBar({ zoom, dive, open, onSurprise, onForMe }: BottomProps) {
  const insets = useSafeAreaInsets();
  const gone = useDerivedValue(() => Math.min(1, dive.get() / 0.26));
  const chips = useAnimatedStyle(() => ({ opacity: 1 - gone.get() }));
  const search = useAnimatedStyle(() => ({ opacity: 1 - gone.get(), transform: [{ scale: 1 - 0.12 * gone.get() }] }));

  // The little globe jumps out of its chip as soon as the board starts to shrink.
  const out = useDerivedValue(() => interpolate(zoom.get(), [-0.5, 0], [1, 0], 'clamp'));
  const globe = useAnimatedStyle(() => ({
    transform: [{ translateY: -13.5 * out.get() }, { scale: 1 - 0.1 * out.get() }, { rotate: `${Math.sin(out.get() * Math.PI) * -14}deg` }],
  }));

  return (
    <View style={[styles.bottom, { bottom: insets.bottom - 5 }]} pointerEvents="box-none">
      <Animated.View style={chips} pointerEvents={open ? 'none' : 'auto'} accessibilityElementsHidden={open} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipRow}>
          <Chip label="Surprise me" onPress={onSurprise} left={3.5}>
            <Animated.View style={globe}>
              <Image source={require('@/assets/shop-surprise/globe.webp')} style={styles.globe} contentFit="contain" />
            </Animated.View>
          </Chip>
          <Chip label="For me" onPress={onForMe} left={4}>
            <Image source={me} style={styles.me} />
          </Chip>
          <Chip label="Add someone" left={11} gap={8}>
            <Icon sf="plus" ion="add" size={14.5} color={su.text} weight="medium" />
          </Chip>
          <Chip label="Recently viewed" left={12} gap={0} />
        </ScrollView>
      </Animated.View>
      <View style={styles.row} pointerEvents="box-none">
        <Animated.View style={search} pointerEvents={open ? 'none' : 'auto'} accessibilityElementsHidden={open} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>
          <Big sf="magnifyingglass" ion="search" label="Search" />
        </Animated.View>
        <Chip label="My gift lists" left={4} gap={7} height={40.5} style={styles.lists}>
          <Image source={require('@/assets/shop-surprise/gift.webp')} style={styles.gift} />
        </Chip>
        <Big sf="cart.fill" ion="cart" label="Cart, 1 item" purple />
      </View>
    </View>
  );
}

type ChipProps = { label: string; onPress?: () => void; left: number; gap?: number; height?: number; style?: StyleProp<ViewStyle>; children?: ReactNode };

function Chip({ label, onPress, left, gap = 5, height = 37, style, children }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.chip, { height, borderRadius: height / 2, paddingLeft: left, gap }, style, pressed && styles.pressed]}
      accessibilityRole="button"
      accessibilityLabel={label}>
      {children}
      <T size={13.3} weight="medium" color={su.text}>
        {label}
      </T>
    </Pressable>
  );
}

function Big({ sf, ion, label, purple }: Pick<IconProps, 'sf' | 'ion'> & { label: string; purple?: boolean }) {
  return (
    <Pressable style={({ pressed }) => [styles.big, purple && styles.cart, pressed && styles.pressed]} accessibilityRole="button" accessibilityLabel={label}>
      <Icon sf={sf} ion={ion} size={purple ? 26.5 : 19} color={purple ? '#FFFFFF' : su.text} weight={purple ? 'medium' : 'regular'} />
      {purple && (
        <View style={styles.count}>
          <T size={9.6} weight="semibold" color={su.cart} center>
            1
          </T>
        </View>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  veilTop: { position: 'absolute', left: 0, right: 0, top: 0 },
  veilBottom: { position: 'absolute', left: 0, right: 0, bottom: 0 },
  top: { position: 'absolute', left: 20, right: 19, flexDirection: 'row', justifyContent: 'space-between' },
  round: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(252,251,253,0.9)',
    boxShadow: '0 3px 12px rgba(0,0,0,0.07)',
  },
  centred: { position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' },
  pressed: { opacity: 0.6 },
  titles: { position: 'absolute', left: 57, right: 57, top: 1.5, alignItems: 'center' },
  title: { lineHeight: 21 },
  running: { alignSelf: 'stretch', height: 20, marginTop: 3.5, overflow: 'hidden' },
  run: { position: 'absolute', left: 9, top: 0, flexDirection: 'row', width: 1400 },
  runFade: { position: 'absolute', top: 0, bottom: 0, width: 11 },
  bottom: { position: 'absolute', left: 0, right: 0 },
  // Tall enough for the globe to come out at the top.
  chips: { height: 66, marginBottom: -1.5 },
  chipRow: { paddingHorizontal: 16.5, gap: 5, alignItems: 'flex-end', paddingBottom: 14 },
  chip: { flexDirection: 'row', alignItems: 'center', paddingRight: 12, backgroundColor: 'rgba(253,252,254,0.96)', boxShadow: '0 3px 12px rgba(0,0,0,0.06)' },
  globe: { width: 24, height: 27 },
  me: { width: 29.5, height: 29.5, borderRadius: 14.75 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingLeft: 17, paddingRight: 15.5, paddingTop: 18.5 },
  lists: { position: 'absolute', left: 137, top: 26 },
  gift: { width: 32, height: 32, borderRadius: 16 },
  big: {
    width: 55.5,
    height: 55.5,
    borderRadius: 27.75,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(252,251,253,0.94)',
    boxShadow: '0 3px 14px rgba(0,0,0,0.08)',
  },
  cart: { backgroundColor: su.cart, boxShadow: '0 5px 20px rgba(84,51,235,0.28)' },
  count: { position: 'absolute', left: 25, top: 19.4, width: 10, height: 11, justifyContent: 'center', alignItems: 'center' },
});
