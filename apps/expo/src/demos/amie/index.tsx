import { useFonts } from 'expo-font';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { GestureDetector } from 'react-native-gesture-handler';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import * as Haptics from '@/utils/haptics';
import { Card } from './card';
import { TODOS, TREATS } from './cards';
import { useRoom } from './room';
import { am, fonts, fontSources, metrics } from './theme';
import { TreatView, type Treat } from './treat';

const CLEAR = 'rgba(247,245,249,0)';
const VEIL = 'rgba(247,245,249,0.8)';
/** How long the button says you're in before it goes back to being a button. */
const WELCOME = 1900;

let treats = 0;
/** One or two emoji, on opposite sides of the box. */
function treatsFrom(x: number, y: number): Treat[] {
  const first = Math.floor(Math.random() * TREATS.length);
  const way = Math.PI * (0.45 + Math.random() * 0.4);
  const make = (i: number): Treat => ({
    id: ++treats,
    emoji: TREATS[(first + i * 3) % TREATS.length],
    x,
    y,
    way: way - i * (1.7 + Math.random() * 0.5),
    far: 30 + Math.random() * 6,
    spin: (Math.random() < 0.5 ? -1 : 1) * (0.25 + Math.random() * 0.25),
  });
  return Math.random() < 0.6 ? [make(0), make(1)] : [make(0)];
}

/** The cards are as wide as their words, so nothing is laid out before Inter is there. */
export function AmieScreen() {
  const [loaded] = useFonts(fontSources);
  return loaded ? <Launch /> : <View style={styles.page} />;
}

/**
 * Amie's launch screen: a tangle of to-dos hanging weightless behind the invite.
 * Drag one and it swings from your finger, throw it and it tumbles along the
 * walls, tick its box and a treat pops out and falls up off the screen.
 */
function Launch() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  /** From the bottom of the screen up to the button's foot, and the button's top edge from the top. */
  const foot = Math.max(insets.bottom, 12) + metrics.underButton - 34;
  const floor = height - foot - metrics.button.height;

  const [done, setDone] = useState<boolean[]>(() => TODOS.map(() => false));
  const [flying, setFlying] = useState<Treat[]>([]);
  const [welcome, setWelcome] = useState(false);

  const isDone = useRef(done);
  const toggle = useCallback((index: number) => {
    const next = !isDone.current[index];
    isDone.current = isDone.current.map((was, i) => (i === index ? next : was));
    setDone(isDone.current);
    Haptics.tapHaptic();
    return next;
  }, []);
  const ticked = useCallback(
    (index: number, x: number, y: number) => {
      if (toggle(index)) setFlying((all) => [...all, ...treatsFrom(x, y)]);
    },
    [toggle],
  );
  const room = useRoom(width, floor, ticked);
  const gone = useCallback((id: number) => setFlying((all) => all.filter((t) => t.id !== id)), []);

  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const join = () => {
    if (welcome) return;
    setWelcome(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    timer.current = setTimeout(() => setWelcome(false), WELCOME);
  };

  return (
    <View style={styles.page}>
      <StatusBar style="dark" />
      <GestureDetector gesture={room.gesture}>
        <View collapsable={false} style={StyleSheet.absoluteFill}>
          {TODOS.map((todo, i) => (
            <Card key={i} todo={todo} index={i} done={done[i]} room={room} onToggle={toggle} />
          ))}
        </View>
      </GestureDetector>

      <LinearGradient colors={[CLEAR, VEIL]} style={[styles.veil, { top: floor - 239, height: 57 }]} pointerEvents="none" />
      <View style={[styles.veil, styles.thick, { top: floor - 182 }]} pointerEvents="none" />

      <View style={[styles.invite, { top: floor - 190 - metrics.pill.height / 2 }]} pointerEvents="box-none">
        <PressableScale accessibilityRole="button" accessibilityLabel="Hey you, you’re invited to drop number 1" style={styles.pill}>
          <View style={styles.face}>
            <Image source={require('@/assets/amie/memoji.webp')} style={styles.memoji} contentFit="contain" />
          </View>
          <View>
            <Text style={styles.hey} allowFontScaling={false}>
              Hey you,
            </Text>
            <Text style={styles.invited} allowFontScaling={false}>
              {"You're invited to drop #1."}
            </Text>
          </View>
        </PressableScale>
      </View>

      <View style={[styles.words, { bottom: height - floor + 17 }]} pointerEvents="none">
        <Text style={[styles.heading, styles.name]} allowFontScaling={false}>
          Amie
        </Text>
        <Text style={[styles.heading, styles.meet]} allowFontScaling={false}>
          Meet Amie.
        </Text>
        <Text style={styles.heading} allowFontScaling={false}>
          {'Joyful and productive\ncollaboration, all in one.'}
        </Text>
        <Image source={require('@/assets/amie/arrow.webp')} style={styles.arrow} contentFit="contain" />
      </View>

      <View style={[styles.button, { bottom: foot }]}>
        <PressableScale onPress={join} accessibilityRole="button" accessibilityLabel="Continue with Google" style={styles.google}>
          {welcome ? (
            <Icon sf="checkmark" ion="checkmark" size={15} weight="bold" color="#FFFFFF" />
          ) : (
            <Image source={require('@/assets/amie/google.webp')} style={styles.g} contentFit="contain" />
          )}
          <Text style={styles.googleText} allowFontScaling={false}>
            {welcome ? 'You’re in' : 'Continue with Google'}
          </Text>
        </PressableScale>
      </View>
      <Text style={[styles.print, { top: height - foot + 9 }]} allowFontScaling={false}>
        {'By clicking “Continue with Google”, you acknowledge that you have read and\nunderstood, and agree to Amie\'s Terms & Conditions and Privacy Policy.'}
      </Text>

      {/* From the clear side of the page to the two that hang in the middle. */}

      {flying.map((treat) => (
        <TreatView key={treat.id} treat={treat} onGone={gone} />
      ))}
    </View>
  );
}

const { pill, button, side } = metrics;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: am.page, overflow: 'hidden' },
  veil: { position: 'absolute', left: 0, right: 0 },
  thick: { bottom: 0, backgroundColor: VEIL },
  invite: { position: 'absolute', right: 7, width: pill.width, height: pill.height, transform: [{ rotate: `${pill.angle}deg` }] },
  pill: {
    width: pill.width,
    height: pill.height,
    borderRadius: pill.height / 2,
    backgroundColor: am.pill,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14.5,
  },
  face: { width: 46, height: 46, borderRadius: 23, marginRight: 12, backgroundColor: am.face, alignItems: 'center', justifyContent: 'center' },
  memoji: { width: 30, height: 33 },
  hey: { color: am.pillSoft, fontFamily: fonts.semibold, fontSize: 14.4, lineHeight: 20 },
  invited: { color: am.pillInk, fontFamily: fonts.semibold, fontSize: 14.4, lineHeight: 20 },
  words: { position: 'absolute', left: side, right: side },
  heading: { color: am.soft, fontFamily: fonts.semibold, fontSize: 24, lineHeight: 31.4 },
  name: { marginBottom: 8.6 },
  meet: { color: am.ink },
  arrow: { position: 'absolute', left: 142, top: 25, width: 42, height: 28 },
  button: { position: 'absolute', left: side, right: side },
  google: { height: button.height, borderRadius: button.radius, borderCurve: 'continuous', backgroundColor: am.ink, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  g: { width: 15, height: 15 },
  googleText: { marginLeft: 8.5, color: '#F3F3F3', fontFamily: fonts.semibold, fontSize: 15.5 },
  print: { position: 'absolute', left: side, right: 0, color: am.print, fontFamily: fonts.medium, fontSize: 8.35, lineHeight: 9.8 },
});
