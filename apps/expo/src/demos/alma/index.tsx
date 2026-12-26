import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import type { SFSymbol } from 'expo-symbols';
import { useState, type ComponentProps } from 'react';
import { StyleSheet, useWindowDimensions, View } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Path } from 'react-native-svg';

import { Hint } from '@/components/hint';
import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { Backdrop, Blobs } from './backdrop';
import { ActionCard, Explainer } from './cards';
import { Home } from './home';
import { ACTIONS, al, CAM, CARD_H, CARD_W, clamp01, KEYS, MIC, PLUS, type Action } from './theme';
import { Voice } from './voice';

type Mode = 'home' | 'menu' | 'info' | 'voice';
type Ion = ComponentProps<typeof Icon>['ion'];
type Motion = { menu: SharedValue<number>; info: SharedValue<number>; voice: SharedValue<number> };

const OPEN = { duration: 640, dampingRatio: 0.76 } as const;
const SHEET = { duration: 560, dampingRatio: 0.84 } as const;
const SHEET_H = 510;
const SHEET_SIDE = 19;

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

function Tab({ sf, ion, label, selected = false }: { sf: SFSymbol; ion: Ion; label: string; selected?: boolean }) {
  return (
    <Pressable hitSlop={12} accessibilityRole="tab" accessibilityLabel={label} accessibilityState={{ selected }}>
      <Icon sf={sf} ion={ion} size={25} color={selected ? al.green : '#8D8D8D'} />
    </Pressable>
  );
}

type OrbProps = {
  spot: { x: number; up: number; size: number };
  /** How far into the opening this one sets off, 0..1. */
  delay: number;
  sf: SFSymbol;
  ion: Ion;
  label: string;
  motion: Motion;
  centreX: number;
  bottom: number;
  enabled: boolean;
  onPress: () => void;
};

/** One of the round buttons the "+" splits into. They fly out of it, and back into it. */
function Orb({ spot, delay, sf, ion, label, motion, centreX, bottom, enabled, onPress }: OrbProps) {
  const style = useAnimatedStyle(() => {
    const out = clamp01((motion.menu.get() - delay) / (1 - delay)) * (1 - motion.voice.get());
    return {
      opacity: clamp01(out * 2.5) * (1 - motion.info.get()),
      transform: [
        { translateX: spot.x * out },
        { translateY: -(spot.up - PLUS.up) * out },
        { scale: 0.35 + 0.65 * out },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents={enabled ? 'auto' : 'none'}
      style={[
        styles.orb,
        {
          width: spot.size,
          height: spot.size,
          borderRadius: spot.size / 2,
          left: centreX - spot.size / 2,
          top: bottom - PLUS.up - spot.size / 2,
        },
        style,
      ]}>
      <Pressable style={styles.fill} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
        <Icon sf={sf} ion={ion} size={spot.size * 0.36} color="#F3F1EA" />
      </Pressable>
    </Animated.View>
  );
}

type FanProps = {
  action: Action;
  index: number;
  /** The card being read, if any. */
  reading: Action | null;
  motion: Motion;
  W: number;
  H: number;
  T: number;
  enabled: boolean;
  onPress: () => void;
};

/** A card in the fan above the buttons. */
function FanCard({ action, index, reading, motion, W, H, T, enabled, onPress }: FanProps) {
  const mine = reading?.id === action.id;
  const style = useAnimatedStyle(() => {
    const out = clamp01((motion.menu.get() - index * 0.1) / 0.8);
    const info = motion.info.get();
    const voice = motion.voice.get();
    // Each card rises out of the "+" to its place in the fan.
    const fromY = H - PLUS.up - 120 - (T + action.y);
    return {
      opacity: clamp01(out * 2) * (1 - voice) * (mine ? clamp01(1 - info * 2.2) : 1 - 0.25 * info),
      transform: [
        { translateX: action.x * out + (mine ? 0 : 130 * info) },
        { translateY: fromY * (1 - out) + 70 * voice },
        { rotate: `${action.tilt * out}deg` },
        { scale: (0.3 + 0.7 * out) * (1 - 0.45 * voice) * (mine ? 1 + 0.5 * info : 1) },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents={enabled ? 'auto' : 'none'}
      style={[styles.fan, { left: (W - CARD_W) / 2, top: T + action.y - CARD_H / 2, zIndex: index === 1 ? 0 : 1 }, style]}>
      <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel={action.title.replace('\n', ' ')}>
        <ActionCard action={action} />
      </Pressable>
    </Animated.View>
  );
}

/**
 * Alma's action button. The "+" splits into three ways to talk to Alma under
 * a fan of cards saying what you can do; a card opens up to explain itself;
 * the mic takes the whole screen over to listen.
 */
export function AlmaScreen() {
  const { width: W, height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const T = insets.top - 59;
  const bottom = H - Math.max(0, insets.bottom - 34);

  const [mode, setMode] = useState<Mode>('home');
  const [reading, setReading] = useState<Action | null>(null);
  const [found, setFound] = useState(false);

  const menu = useSharedValue(0);
  const info = useSharedValue(0);
  const voice = useSharedValue(0);
  const motion: Motion = { menu, info, voice };

  const open = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
    setMode('menu');
    setFound(true);
    menu.set(withSpring(1, OPEN));
  };
  const close = () => {
    setMode('home');
    if (mode === 'voice') {
      // Voice already covers everything: drop the menu behind it at once, so
      // none of it shows through as voice fades.
      menu.set(0);
      voice.set(withTiming(0, { duration: 420 }));
    } else {
      menu.set(withTiming(0, { duration: 340 }));
    }
  };
  const read = (action: Action) => {
    Haptics.selectionAsync();
    setReading(action);
    setMode('info');
    info.set(withSpring(1, SHEET));
  };
  const stopReading = () => {
    setMode('menu');
    info.set(withSpring(0, SHEET));
  };
  const listen = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setMode('voice');
    voice.set(withTiming(1, { duration: 520 }));
  };
  const pressPlus = () => (mode === 'home' ? open() : mode === 'info' ? stopReading() : close());

  const home = useAnimatedStyle(() => ({
    opacity: 1 - clamp01(Math.max(menu.get(), voice.get()) * 1.5),
  }));
  const plusDisc = useAnimatedStyle(() => ({
    opacity: 1 - clamp01(menu.get() * 2.4),
    transform: [{ scale: 1 - 0.5 * clamp01(menu.get()) }],
  }));
  // The "+" turns an eighth and becomes the "×" that puts everything back.
  const plusGlyph = useAnimatedStyle(() => ({
    opacity: 1 - clamp01(menu.get() * 2),
    transform: [{ rotate: `${45 * clamp01(menu.get())}deg` }],
  }));
  const closeGlyph = useAnimatedStyle(() => ({
    opacity: clamp01(menu.get() * 2 - 0.6) * (1 - info.get()),
    transform: [{ rotate: `${-45 * (1 - clamp01(menu.get()))}deg` }],
  }));
  const doodle = useAnimatedStyle(() => ({
    opacity: clamp01((menu.get() - 0.7) / 0.3) * (1 - info.get()) * (1 - voice.get()),
  }));

  // The explainer grows out of the card that was tapped.
  const sheetW = W - 2 * SHEET_SIDE;
  const sheetTop = T + 149;
  const sheet = useAnimatedStyle(() => {
    const k = info.get();
    const from = reading ?? ACTIONS[0];
    return {
      opacity: clamp01(k * 2.4 - 0.5),
      transform: [
        { translateX: from.x * (1 - k) },
        { translateY: (T + from.y - (sheetTop + SHEET_H / 2)) * (1 - k) },
        { rotate: `${from.tilt * (1 - k)}deg` },
        { scale: interpolate(k, [0, 1], [CARD_W / sheetW, 1]) },
      ],
    };
  });

  return (
    <View style={styles.page}>
      <StatusBar style="dark" />

      <Animated.View style={[StyleSheet.absoluteFill, home]} pointerEvents={mode === 'home' ? 'box-none' : 'none'}>
        <Home top={T} />
        <Pressable style={[styles.dismiss, { top: T + 61 }]} onPress={leave} hitSlop={8} accessibilityRole="button" accessibilityLabel="Close">
          <Icon sf="xmark" ion="close" size={17} color={al.ink} weight="semibold" />
        </Pressable>
        <View style={[styles.tabs, { top: bottom - 45 - 13 }]} pointerEvents="box-none">
          <Tab sf="house.fill" ion="home" label="Home" selected />
          <Tab sf="book.fill" ion="book" label="Journal" />
          <View style={styles.tabGap} pointerEvents="none" />
          <Tab sf="fork.knife" ion="restaurant" label="Food" />
          <Tab sf="person.fill" ion="person" label="Profile" />
        </View>
      </Animated.View>

      <Backdrop width={W} height={H} menu={menu} voice={voice} />
      {mode === 'info' ? <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={stopReading} accessibilityLabel="Close" /> : null}

      <Animated.View style={[styles.doodle, { left: W / 2 - 70, top: T + 446 }, doodle]} pointerEvents="none">
        <Svg width={120} height={180} viewBox="0 0 120 180">
          <Path
            d="M66 2C77 40 74 78 56 92C40 104 22 92 28 76C34 62 58 66 66 96C72 120 68 150 68 172M61 164L68 174L75 164"
            stroke="#B3B29E"
            strokeWidth={1.2}
            strokeDasharray="1.5 3.5"
            strokeLinecap="round"
            fill="none"
          />
        </Svg>
      </Animated.View>

      {ACTIONS.map((action, i) => (
        <FanCard
          key={action.id}
          action={action}
          index={i}
          reading={reading}
          motion={motion}
          W={W}
          H={H}
          T={T}
          enabled={mode === 'menu'}
          onPress={() => read(action)}
        />
      ))}

      <Voice shown={voice} active={mode === 'voice'} centre={T + 397} />

      <Blobs width={W} height={bottom} shown={info} />
      <Orb spot={KEYS} delay={0} sf="keyboard.fill" ion="keypad" label="Type" motion={motion} centreX={W / 2} bottom={bottom} enabled={mode === 'menu'} onPress={() => Haptics.selectionAsync()} />
      <Orb spot={MIC} delay={0.1} sf="mic.fill" ion="mic" label="Speak" motion={motion} centreX={W / 2} bottom={bottom} enabled={mode === 'menu'} onPress={listen} />
      <Orb spot={CAM} delay={0.2} sf="camera.fill" ion="camera" label="Take a photo" motion={motion} centreX={W / 2} bottom={bottom} enabled={mode === 'menu'} onPress={() => Haptics.selectionAsync()} />

      <Pressable
        style={[styles.plus, { left: W / 2 - PLUS.size / 2, top: bottom - PLUS.up - PLUS.size / 2 }]}
        onPress={pressPlus}
        accessibilityRole="button"
        accessibilityLabel={mode === 'home' ? 'Actions' : 'Close'}>
        <Animated.View style={[styles.plusDisc, plusDisc]} />
        <Animated.View style={[styles.glyph, plusGlyph]}>
          <Icon sf="plus" ion="add" size={25} color="#F3F1EA" weight="semibold" />
        </Animated.View>
        <Animated.View style={[styles.glyph, closeGlyph]}>
          <Icon sf="xmark" ion="close" size={16} color={al.ink} weight="bold" />
        </Animated.View>
      </Pressable>

      <Hint show={mode === 'home' && !found} at={{ x: W / 2 + 12, y: bottom - PLUS.up - PLUS.size / 2 - 2 }} words={{ x: 62, y: -52 }} bend={-0.24} text="tap here" />

      <Animated.View
        style={[styles.sheet, { left: SHEET_SIDE, width: sheetW, top: sheetTop }, sheet]}
        pointerEvents={mode === 'info' ? 'auto' : 'none'}>
        {reading ? <Explainer action={reading} onClose={stopReading} /> : null}
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: al.page,
  },
  fill: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dismiss: {
    position: 'absolute',
    right: 17,
    width: 37,
    height: 37,
    borderRadius: 11,
    borderCurve: 'continuous',
    backgroundColor: '#F4F4F4',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -5,
  },
  tabs: {
    position: 'absolute',
    left: 47,
    right: 47,
    height: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  tabGap: {
    width: 104,
  },
  doodle: {
    position: 'absolute',
  },
  fan: {
    position: 'absolute',
  },
  orb: {
    position: 'absolute',
    backgroundColor: al.green,
    boxShadow: '0 6 14 rgba(30,50,15,0.28)',
  },
  plus: {
    position: 'absolute',
    width: PLUS.size,
    height: PLUS.size,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plusDisc: {
    ...StyleSheet.absoluteFill,
    borderRadius: PLUS.size / 2,
    backgroundColor: al.green,
    boxShadow: '0 8 16 rgba(30,50,15,0.3)',
  },
  glyph: {
    position: 'absolute',
  },
  sheet: {
    position: 'absolute',
    // Over the two cards that aren't being read, which have a zIndex of their own.
    zIndex: 2,
    height: SHEET_H,
  },
});
