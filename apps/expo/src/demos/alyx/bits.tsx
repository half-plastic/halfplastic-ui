import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import { createContext, use, useEffect, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type TextStyle, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { MaskedView } from './masked';
import { RollText } from './roll-text';
import { ax, clamp, MORPH, smooth, type Theme } from './theme';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

export function tap() {
  Haptics.selectionAsync();
}
export function thud() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
}

/**
 * False while the screen is still being pushed. A blur first laid out during
 * a push sticks at full strength (expo-blur drives it with a paused animator,
 * which the push runs to its end), so none is made until the screen is still.
 */
const Settled = createContext(false);

export function SettledProvider({ children }: { children: ReactNode }) {
  const [settled, setSettled] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(id);
  }, []);
  return <Settled value={settled}>{children}</Settled>;
}

/** A pane that puts whatever is under it out of focus, by `amount` (0 to 100). */
export function Haze({ amount, style }: { amount: SharedValue<number>; style?: StyleProp<ViewStyle> }) {
  const settled = use(Settled);
  const props = useAnimatedProps(() => ({ intensity: amount.get() }));
  if (!settled) return null;
  return <AnimatedBlur animatedProps={props} tint="light" style={[StyleSheet.absoluteFill, style]} pointerEvents="none" />;
}

/** Something that scrolls away at the bottom goes soft before it goes. */
export function SoftEdge({ height, bottom }: { height: number; bottom: number }) {
  const settled = use(Settled);
  if (!settled) return null;
  return (
    <MaskedView
      pointerEvents="none"
      style={[styles.softEdge, { height, bottom }]}
      maskElement={<LinearGradient colors={['transparent', '#000']} locations={[0, 0.5]} style={StyleSheet.absoluteFill} />}>
      <BlurView intensity={14} tint="light" style={StyleSheet.absoluteFill} />
    </MaskedView>
  );
}

type HighlightProps = { children: string; colors: [string, string]; style: StyleProp<TextStyle> };

/** The coloured word in a headline: underlined by hand, its colour sliding slowly through a gradient. */
export function Highlight({ children, colors, style }: HighlightProps) {
  const [width, setWidth] = useState(0);
  const slide = useSharedValue(0);
  useEffect(() => {
    slide.set(withRepeat(withTiming(1, { duration: 4200, easing: Easing.inOut(Easing.sin) }), -1, true));
  }, [slide]);
  const paint = useAnimatedStyle(() => ({ transform: [{ translateX: -slide.get() * width * 2 }] }));
  const [a, b] = colors;
  return (
    <MaskedView
      maskElement={
        <View>
          <Text style={style}>{children}</Text>
          {width > 0 ? (
            <Svg width={width} height={6} style={styles.underline}>
              <Path d={`M1.5 3.6C${width * 0.3} 2 ${width * 0.72} 1.6 ${width - 1.5} 3`} stroke="#000" strokeWidth={2} strokeLinecap="round" fill="none" />
            </Svg>
          ) : null}
        </View>
      }>
      <View onLayout={(e) => setWidth(e.nativeEvent.layout.width)} style={styles.highlight} accessible accessibilityLabel={children}>
        <Text style={[style, styles.ghost]}>{children}</Text>
      </View>
      <Animated.View style={[styles.paint, { width: width * 3 }, paint]} pointerEvents="none">
        <LinearGradient colors={[a, a, b, b]} locations={[0, 0.3, 0.7, 1]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
      </Animated.View>
    </MaskedView>
  );
}

/** Lights up from the inside while it is held, and gives a little. */
export function Glow({
  onPress,
  hot,
  style,
  children,
  label,
  disabled = false,
  grow = 1.045,
  haptic,
}: {
  onPress?: () => void;
  hot: readonly [string, string];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  label: string;
  disabled?: boolean;
  grow?: number;
  haptic?: boolean;
}) {
  const held = useSharedValue(0);
  const body = useAnimatedStyle(() => ({ transform: [{ scale: 1 + (grow - 1) * held.get() }] }));
  const light = useAnimatedStyle(() => ({ opacity: clamp(held.get(), 0, 1) }));
  return (
    <Pressable
      onPress={onPress}
      haptic={haptic}
      disabled={disabled}
      onPressIn={() => held.set(withSpring(1, smooth(220)))}
      onPressOut={() => held.set(withSpring(0, smooth(420)))}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}>
      <Animated.View style={[style, body]}>
        <Animated.View style={[styles.light, light]} pointerEvents="none">
          <LinearGradient colors={hot} start={{ x: 0, y: 0.2 }} end={{ x: 1, y: 0.8 }} style={StyleSheet.absoluteFill} />
        </Animated.View>
        {children}
      </Animated.View>
    </Pressable>
  );
}

/** The system's wide switch, drawn by hand: React Native's sits off its row on iOS 26 and can't take the theme's colour when off. */
export function Toggle({ value, onChange, color = '#30C156', label }: { value: boolean; onChange: (v: boolean) => void; color?: string; label: string }) {
  return (
    <Pressable
      onPress={() => {
        tap();
        onChange(!value);
      }}
      hitSlop={10}
      accessibilityRole="switch"
      accessibilityLabel={label}
      accessibilityState={{ checked: value }}>
      <Animated.View style={[styles.track, { backgroundColor: value ? color : '#C4C3CA' }]}>
        <Animated.View style={[styles.knob, { transform: [{ translateX: value ? 23 : 0 }] }]} />
      </Animated.View>
    </Pressable>
  );
}

const BACK = 92;
const GAP = 9;

type BottomButtonsProps = {
  label: string;
  /** Width of the main button for this label. */
  width: number;
  theme: Theme;
  back: boolean;
  disabled?: boolean;
  bottom: number;
  onNext: () => void;
  onBack: () => void;
};

/**
 * One pair of buttons for the whole onboarding. The main one never leaves:
 * it changes width while its letters roll over, and Back slides out from
 * behind it so that the two stay centred together.
 */
export function BottomButtons({ label, width, theme, back, disabled = false, bottom, onNext, onBack }: BottomButtonsProps) {
  const w = useSharedValue(width);
  const out = useSharedValue(back ? 1 : 0);
  useEffect(() => {
    w.set(withSpring(width, MORPH));
    out.set(withSpring(back ? 1 : 0, MORPH));
  }, [back, out, w, width]);

  const main = useAnimatedStyle(() => ({
    width: w.get(),
    transform: [{ translateX: -w.get() / 2 + (out.get() * (BACK + GAP)) / 2 }],
  }));
  const side = useAnimatedStyle(() => ({
    opacity: clamp(out.get() * 1.6 - 0.4, 0, 1),
    transform: [{ translateX: -BACK / 2 - (out.get() * (w.get() + GAP)) / 2 }, { scale: 0.8 + 0.2 * out.get() }],
  }));

  return (
    <View style={[styles.buttons, { bottom }]} pointerEvents="box-none">
      <Animated.View style={[styles.slot, side]} pointerEvents={back ? 'auto' : 'none'}>
        <Glow label="Back" onPress={onBack} hot={['#FFFFFF', '#FFFFFF']} style={styles.back}>
          <Svg width={20} height={18} viewBox="0 0 20 18">
            <Path d="M9 2L2 9L9 16M2.4 9H18" stroke={ax.soft} strokeWidth={2.7} strokeLinecap="round" strokeLinejoin="round" fill="none" />
          </Svg>
        </Glow>
      </Animated.View>
      <Animated.View style={[styles.slot, main]}>
        <Glow label={label} onPress={onNext} hot={theme.hot} disabled={disabled} style={[styles.main, { backgroundColor: theme.main, opacity: disabled ? 0.5 : 1 }]}>
          <RollText width={260} height={40} size={20.5} color="#FFFFFF">
            {label}
          </RollText>
        </Glow>
      </Animated.View>
    </View>
  );
}

const KEYS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '.', '0', '<'];

/** Typing rules shared by both keypads: one point, one decimal place, four figures at most. */
export function typeKey(text: string, key: string) {
  if (key === '<') return text.slice(0, -1);
  if (key === '.') return text.includes('.') ? text : `${text || '0'}.`;
  const next = text === '0' ? key : text + key;
  return /^\d{0,4}(\.\d?)?$/.test(next) ? next : text;
}

export function Keypad({ row, onKey, onClear }: { row: number; onKey: (key: string) => void; onClear: () => void }) {
  return (
    <View style={styles.keys}>
      {KEYS.map((k) => (
        <Pressable
          key={k}
          onPress={() => {
            tap();
            onKey(k);
          }}
          onLongPress={k === '<' ? onClear : undefined}
          accessibilityRole="button"
          accessibilityLabel={k === '<' ? 'Delete' : k === '.' ? 'Point' : k}
          style={({ pressed }) => [styles.key, { height: row }, pressed && styles.keyDown]}>
          <Text style={styles.keyText}>{k}</Text>
        </Pressable>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  softEdge: { position: 'absolute', left: 0, right: 0 },
  highlight: { paddingBottom: 7 },
  underline: { position: 'absolute', left: 0, bottom: -7 },
  ghost: { opacity: 0 },
  paint: { position: 'absolute', left: 0, top: 0, bottom: 0 },
  light: { ...StyleSheet.absoluteFill, borderRadius: 100, overflow: 'hidden' },
  buttons: { position: 'absolute', left: 0, right: 0, height: 62 },
  slot: { position: 'absolute', left: '50%', top: 0 },
  back: {
    width: BACK,
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(250,249,252,0.82)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    boxShadow: '0 6px 18px rgba(70,60,90,0.10)',
  },
  main: {
    height: 62,
    borderRadius: 31,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    transitionProperty: ['backgroundColor', 'opacity'],
    transitionDuration: '260ms',
  } as ViewStyle,
  track: { width: 65, height: 29, borderRadius: 14.5, padding: 2, transitionProperty: 'backgroundColor', transitionDuration: '240ms' },
  knob: { width: 38, height: 25, borderRadius: 12.5, backgroundColor: '#fff', boxShadow: '0 2px 6px rgba(0,0,0,0.12)', transitionProperty: 'transform', transitionDuration: '260ms' },
  keys: { flexDirection: 'row', flexWrap: 'wrap' },
  key: { width: '33.333%', alignItems: 'center', justifyContent: 'center', borderRadius: 20 },
  keyDown: { opacity: 0.35 },
  keyText: { color: '#17181B', fontSize: 21, fontWeight: '600' },
});
