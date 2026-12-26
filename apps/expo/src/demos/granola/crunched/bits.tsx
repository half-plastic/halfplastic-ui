import { Image } from 'expo-image';
import { useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type TextStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import type { Fit } from './fit';
import { NAME, YEAR } from './data';
import { colors, fonts, mix, settle, TEAR_FOOT, TEAR_H } from './theme';

/** Cream paper with its foot torn off: the next sheet shows below it. */
export function TornPage({ foot, folds, fit, children }: { foot: number; folds?: boolean; fit: Fit; children: ReactNode }) {
  const { width: W, height: H, k } = fit;
  const at = H - TEAR_FOOT * k;
  return (
    <View style={StyleSheet.absoluteFill}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, height: at + 0.5, backgroundColor: colors.cream }} />
      <Image source={foot} style={{ position: 'absolute', left: 0, top: at, width: W, height: TEAR_H * k }} contentFit="fill" />
      {folds && [0.249, 0.499, 0.75].map((x) => <Crease key={x} vertical at={W * x} from={0} length={at + 10 * k} />)}
      <Image source={require('@/assets/granola-crunched/granola.webp')} style={{ position: 'absolute', left: 62 * k, top: 76.6 * k, width: 94 * k, height: 20.3 * k }} contentFit="fill" accessibilityLabel="Granola" />
      <Text allowFontScaling={false} style={{ position: 'absolute', right: 15.5 * k, top: 77 * k, fontFamily: fonts.display, fontSize: 20.5 * k, lineHeight: 20.5 * k, letterSpacing: 0.35 * k, color: colors.ink }}>
        {`${NAME}’S ${YEAR}`}
      </Text>
      {children}
    </View>
  );
}

/** A faint dashed line where the paper was folded. */
export function Crease({ at, from, length, vertical }: { at: number; from: number; length: number; vertical?: boolean }) {
  const dash = 3.4;
  const count = Math.ceil(length / (dash * 2));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', overflow: 'hidden', ...(vertical ? { left: at, top: from, width: 1, height: length } : { top: at, left: from, height: 1, width: length, flexDirection: 'row' }) }}>
      {Array.from({ length: count }, (_, i) => (
        <View key={i} style={vertical ? { width: 1, height: dash, marginBottom: dash, backgroundColor: colors.crease } : { height: 1, width: dash, marginRight: dash, backgroundColor: colors.crease }} />
      ))}
    </View>
  );
}

type Place = { x: number; y: number; width: number; height: number };

/** A strip of tape: pulled across the page, then it shrinks up into its corner. */
export function Tape({ text, color, big, small, size, spacing, clock, wipe, move }: { text: string; color: string; big: Place; small: Pick<Place, 'x' | 'y'> & { scale: number }; size: number; spacing: number; clock: SharedValue<number>; wipe: number; move: number }) {
  const place = useAnimatedStyle(() => {
    const p = settle(clock.get(), move, 100);
    return {
      transform: [
        { translateX: mix(big.x, small.x, p) },
        { translateY: mix(big.y, small.y, p) },
        { scale: mix(1, small.scale, p) },
        // It swings while it travels and is straight again when it lands.
        { rotate: `${-12.4 * p * (1 - p)}deg` },
      ],
    };
  });
  const cover = useAnimatedStyle(() => ({ transform: [{ translateX: -(1 - settle(clock.get(), wipe, 65)) * (big.width + 1) }] }));
  const uncover = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - settle(clock.get(), wipe, 65)) * (big.width + 1) }] }));
  return (
    <Animated.View style={[styles.origin, { width: big.width, height: big.height }, place]}>
      <View style={styles.clip}>
        <Animated.View style={[styles.clip, cover]}>
          <Animated.View style={[styles.tape, { backgroundColor: color }, uncover]}>
            <Text allowFontScaling={false} numberOfLines={1} style={{ fontFamily: fonts.sans, fontSize: size, letterSpacing: spacing, color: colors.ink }}>
              {text}
            </Text>
          </Animated.View>
        </Animated.View>
      </View>
    </Animated.View>
  );
}

export function RoundButton({ sf, ion, label, k, onPress }: Pick<IconProps, 'sf' | 'ion'> & { label: string; k: number; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={({ pressed }) => [styles.black, { width: 50.7 * k, height: 50.7 * k, borderRadius: 26 * k }, pressed && styles.pressed]}>
      <Icon sf={sf} ion={ion} size={17.5 * k} color="#F5F4F0" weight="regular" />
    </Pressable>
  );
}

type FooterProps = {
  fit: Fit;
  clock: SharedValue<number>;
  /** ms at which each of the three arrives. */
  times: [number, number, number];
  /** `pop`: one after another. `part`: Share fades in and the arrows slide out from behind it. */
  how: 'pop' | 'part';
  onBack: () => void;
  onNext: () => void;
  onShare: () => void;
};

/** Back, Share, next. */
export function Footer({ fit, clock, times, how, onBack, onNext, onShare }: FooterProps) {
  const { k, y } = fit;
  const side = 50.7 * k;
  return (
    <View pointerEvents="box-none" style={[styles.footer, { top: Math.min(y(738.3), fit.height - 110 * k), gap: 8.2 * k }]}>
      <Arrival clock={clock} at={times[0]} how={how} from={side + 8 * k}>
        <RoundButton sf="arrow.left" ion="arrow-back" label="Back" k={k} onPress={onBack} />
      </Arrival>
      <Arrival clock={clock} at={times[1]} how={how} from={0}>
        <Pressable accessibilityRole="button" accessibilityLabel="Share" onPress={onShare} style={({ pressed }) => [styles.black, { width: 126.8 * k, height: side, borderRadius: side / 2, gap: 7 * k }, pressed && styles.pressed]}>
          <Icon sf="camera" ion="camera-outline" size={17 * k} color="#F5F4F0" />
          <Text allowFontScaling={false} style={{ fontFamily: fonts.sans, fontSize: 13.9 * k, letterSpacing: -0.1, color: '#F5F4F0' }}>
            Share
          </Text>
        </Pressable>
      </Arrival>
      <Arrival clock={clock} at={times[2]} how={how} from={-side - 8 * k}>
        <RoundButton sf="arrow.right" ion="arrow-forward" label="Next" k={k} onPress={onNext} />
      </Arrival>
    </View>
  );
}

function Arrival({ clock, at, how, from, children }: { clock: SharedValue<number>; at: number; how: 'pop' | 'part'; from: number; children: ReactNode }) {
  const [radius, setRadius] = useState(0);
  const style = useAnimatedStyle(() => {
    const t = clock.get() - at;
    if (how === 'pop') {
      // A spring written out: 5% over, then home.
      const p = t <= 0 ? 0 : 1 - Math.exp(-t / 62) * (Math.cos(t / 62) + 0.35 * Math.sin(t / 62));
      return { opacity: t <= 0 ? 0 : 1, transform: [{ translateX: 0 }, { scale: Math.max(0.01, p) }] };
    }
    const p = settle(t, 0, 55);
    return { opacity: t <= 0 ? 0 : from === 0 ? p : 1, transform: [{ translateX: from * (1 - p) }, { scale: from === 0 ? mix(0.8, 1, p) : 1 }] };
  });
  // The arrows come out from behind Share's edge, so each is cut off by a box of its own size.
  if (how === 'part' && from !== 0) {
    return (
      <View style={{ overflow: 'hidden', borderRadius: radius }} onLayout={(e) => setRadius(e.nativeEvent.layout.height / 2)}>
        <Animated.View style={style}>{children}</Animated.View>
      </View>
    );
  }
  return <Animated.View style={style}>{children}</Animated.View>;
}

/** Fades in while growing (or shrinking) to size. */
export function Stamp({ clock, at, tau = 80, from = 1, rise = 0, style, children }: { clock: SharedValue<number>; at: number; tau?: number; from?: number; rise?: number; style?: object; children: ReactNode }) {
  const moving = useAnimatedStyle(() => {
    const p = settle(clock.get(), at, tau);
    return { opacity: p, transform: [{ translateY: rise * (1 - p) }, { scale: mix(from, 1, p) }] };
  });
  return <Animated.View style={[style, moving]}>{children}</Animated.View>;
}

/** Lines broken by hand, as in the recording. */
export function Lines({ lines, style }: { lines: readonly string[]; style: TextStyle }) {
  return (
    <Text allowFontScaling={false} style={style}>
      {lines.join('\n')}
    </Text>
  );
}

const styles = StyleSheet.create({
  origin: { position: 'absolute', left: 0, top: 0, transformOrigin: '0px 0px 0px' },
  clip: { flex: 1, overflow: 'hidden' },
  tape: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  footer: { position: 'absolute', left: 0, right: 0, flexDirection: 'row', justifyContent: 'center' },
  black: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink, boxShadow: '0 2px 5px rgba(0,0,0,0.14)' },
  pressed: { opacity: 0.72 },
});
