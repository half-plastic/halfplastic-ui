import { Canvas, Path, Skia } from '@shopify/react-native-skia';
import { BlurView } from 'expo-blur';
import { useFonts } from 'expo-font';
import { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { PressableScale } from '@/components/pressable-scale';
import { fonts } from '@/theme';
import { HOME_BLUE, HOME_EDGE, HOME_SIZE } from './constants';

const AnimatedBlur = Animated.createAnimatedComponent(BlurView);

/** The screen has to have finished sliding in: a blur laid out during the push gets stuck. */
const ARRIVE = 900;
const SKY = '#6FD0FF';
const OUT = Easing.bezier(0.23, 1, 0.32, 1);

type Props = {
  /** Top of the home button, in points from the top of the screen. */
  buttonY: number;
  /** It has been read, or the button has been dragged: time to go. */
  leaving: boolean;
  onLeave: () => void;
  /** It has gone. */
  onGone: () => void;
};

/**
 * Shown once, over the first demo that is ever opened: everything but the home
 * button goes dark and out of focus, and it is told what the button is for.
 * It lies under the button, which works all the while.
 */
export function HomeIntro({ buttonY, leaving, onLeave, onGone }: Props) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [loaded] = useFonts({ GochiHand: require('@/assets/hint/GochiHand.ttf') });
  const [here, setHere] = useState(false);
  const still = useReducedMotion();
  const dark = useSharedValue(0);
  const said = useSharedValue(0);
  const ring = useSharedValue(0);

  useEffect(() => {
    const id = setTimeout(() => setHere(true), ARRIVE);
    return () => clearTimeout(id);
  }, []);
  useEffect(() => {
    if (!here || !loaded || leaving) return;
    Keyboard.dismiss();
    dark.set(withTiming(1, { duration: 420, easing: OUT }));
    said.set(withDelay(200, withTiming(1, { duration: still ? 300 : 1500, easing: Easing.linear })));
    if (!still) ring.set(withDelay(1300, withRepeat(withTiming(1, { duration: 1700, easing: OUT }), -1)));
  }, [here, loaded, leaving, still, dark, said, ring]);
  useEffect(() => {
    if (!leaving) return;
    said.set(withTiming(0, { duration: 140 }));
    dark.set(withTiming(0, { duration: 300, easing: OUT }, (done) => done && scheduleOnRN(onGone)));
    // Once, when it is told to go.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [leaving]);

  const blur = useAnimatedProps(() => ({ intensity: dark.get() * 32 }));
  const shade = useAnimatedStyle(() => ({ opacity: dark.get() }));
  const halo = useAnimatedStyle(() => ({ opacity: dark.get() * (1 - ring.get()) * 0.9, transform: [{ scale: 1 + ring.get() * 0.7 }] }));
  const arrow = useDerivedValue(() => interpolate(said.get(), [0.42, 0.66], [0, 1], 'clamp'));

  if (!here || !loaded) return null;

  // The words go on whichever side of the button has the room.
  const above = buttonY + HOME_SIZE / 2 > height * 0.46;
  const buttonX = width - HOME_EDGE - HOME_SIZE;
  const gap = 82;
  const short = height < 740;

  return (
    <View style={styles.layer} accessibilityViewIsModal>
      <AnimatedBlur tint="dark" style={StyleSheet.absoluteFill} animatedProps={blur} />
      <Animated.View style={[StyleSheet.absoluteFill, styles.shade, shade]} />
      <Pressable haptic={false} accessible={false} style={StyleSheet.absoluteFill} onPress={onLeave} />

      <Animated.View pointerEvents="none" style={[styles.halo, { left: buttonX, top: buttonY }, halo]} />
      <Arrow above={above} x={buttonX + HOME_SIZE / 2} y={above ? buttonY : buttonY + HOME_SIZE} drawn={arrow} />

      <View pointerEvents="none" style={[styles.words, short && styles.wordsShort, above ? { bottom: height - buttonY + gap } : { top: buttonY + HOME_SIZE + gap }]}>
        <Line said={said} from={0}>
          <Text style={[styles.title, short && styles.titleShort]} maxFontSizeMultiplier={1.2} accessibilityRole="header">
            this is the{'\n'}home button
          </Text>
        </Line>
        <Line said={said} from={0.6}>
          <Row sf="hand.tap.fill" ion="finger-print" lead="Tap it" rest="to go back to all the animations" />
        </Line>
        <Line said={said} from={0.69}>
          <Row sf="lightbulb.fill" ion="bulb" lead="Hold it" rest="to show hints or turn them off" />
        </Line>
        <Line said={said} from={0.78}>
          <Row sf="arrow.up.and.down.and.arrow.left.and.right" ion="move" lead="Drag it" rest="somewhere else if it’s in the way" />
        </Line>
      </View>

      <View style={[styles.foot, { bottom: insets.bottom + 22 }]} pointerEvents="box-none">
        <Line said={said} from={0.86}>
          <PressableScale onPress={onLeave} style={styles.button} accessibilityRole="button">
            <Text style={styles.buttonText} maxFontSizeMultiplier={1.3}>
              Got it
            </Text>
          </PressableScale>
        </Line>
      </View>
    </View>
  );
}

/** Comes up into place when its turn has come. */
function Line({ said, from, children }: { said: SharedValue<number>; from: number; children: React.ReactNode }) {
  const style = useAnimatedStyle(() => {
    const t = OUT.factory()(interpolate(said.get(), [from, from + 0.14], [0, 1], 'clamp'));
    return { opacity: t, transform: [{ translateY: (1 - t) * 10 }] };
  });
  return <Animated.View style={style}>{children}</Animated.View>;
}

function Row({ sf, ion, lead, rest }: Pick<IconProps, 'sf' | 'ion'> & { lead: string; rest: string }) {
  return (
    <View style={styles.row} accessible>
      <View style={styles.mark}>
        <Icon sf={sf} ion={ion} size={19} color={SKY} weight="semibold" />
      </View>
      <Text style={styles.rowText} maxFontSizeMultiplier={1.3}>
        <Text style={styles.lead}>{lead}</Text> {rest}
      </Text>
    </View>
  );
}

const ARROW_W = 120;
const ARROW_H = 84;

/** From the words to the button, drawn as if by hand. */
function Arrow({ above, x, y, drawn }: { above: boolean; x: number; y: number; drawn: SharedValue<number> }) {
  const line = useDerivedValue(() => Math.min(1, drawn.get() * 1.3));
  const head = useDerivedValue(() => Math.max(0, drawn.get() * 4.3 - 3.3));
  const lineOn = useDerivedValue(() => (line.get() > 0 ? 1 : 0));
  const headOn = useDerivedValue(() => (head.get() > 0 ? 1 : 0));
  // Drawn for a button below; upside down for one above.
  const v = (at: number) => (above ? at : ARROW_H - at);
  const tip = { x: 88, y: 72 };
  const shaft = Skia.PathBuilder.Make().moveTo(10, v(10)).cubicTo(48, v(4), 84, v(24), tip.x, v(tip.y)).build();
  const barbs = Skia.PathBuilder.Make()
    .moveTo(tip.x - 13, v(tip.y - 12))
    .lineTo(tip.x, v(tip.y))
    .lineTo(tip.x + 9, v(tip.y - 14))
    .build();
  const pen = { style: 'stroke', strokeWidth: 4.2, strokeCap: 'round', strokeJoin: 'round', color: SKY } as const;
  return (
    <Canvas pointerEvents="none" style={{ position: 'absolute', width: ARROW_W, height: ARROW_H, left: x - tip.x, top: above ? y - tip.y - 9 : y + 9 - (ARROW_H - tip.y) }}>
      <Path path={shaft} end={line} opacity={lineOn} {...pen} />
      <Path path={barbs} end={head} opacity={headOn} {...pen} />
    </Canvas>
  );
}

const styles = StyleSheet.create({
  layer: { ...StyleSheet.absoluteFill, zIndex: 950 },
  shade: { backgroundColor: 'rgba(3,10,19,0.78)' },
  halo: { position: 'absolute', width: HOME_SIZE, height: HOME_SIZE, borderRadius: HOME_SIZE / 2, borderWidth: 3, borderColor: SKY },
  words: { position: 'absolute', left: 28, right: 28, gap: 14 },
  title: { color: SKY, fontFamily: 'GochiHand', fontSize: 43, lineHeight: 45, marginBottom: 8 },
  wordsShort: { gap: 8 },
  titleShort: { fontSize: 34, lineHeight: 36, marginBottom: 0 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  mark: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center', backgroundColor: 'rgba(111,208,255,0.16)' },
  rowText: { flex: 1, color: 'rgba(255,255,255,0.86)', fontFamily: fonts.regular, fontSize: 17, lineHeight: 22 },
  lead: { color: '#FFFFFF', fontFamily: fonts.semibold },
  foot: { position: 'absolute', left: 28, right: 28 },
  button: { height: 54, borderRadius: 27, alignItems: 'center', justifyContent: 'center', backgroundColor: HOME_BLUE },
  buttonText: { color: '#FFFFFF', fontFamily: fonts.semibold, fontSize: 18 },
});
