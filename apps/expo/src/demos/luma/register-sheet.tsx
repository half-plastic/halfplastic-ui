import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, StyleSheet, Text, TextInput, useWindowDimensions, View } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, {
  FadeIn,
  FadeInDown,
  FadeOut,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { scheduleOnRN } from 'react-native-worklets';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import * as Haptics from '@/utils/haptics';
import { days, me, when, type LumaEvent } from './data';
import { lm, metrics, SHEET } from './theme';

type Props = {
  event: LumaEvent;
  /** Already registered: the sheet opens on the ticket instead of the form. */
  registered: boolean;
  onRegistered: (id: string) => void;
  onClosed: () => void;
};

const HOPES = ['Meet people building similar things', 'Learn something new', 'Find a collaborator', 'Honestly, the coffee'];

/**
 * Registration, as a sheet over the event in the event's own colours. A
 * short form, then the sheet turns into your ticket. Nothing is sent
 * anywhere; "registering" is a pause and a set of ids kept by the screen.
 */
export function RegisterSheet({ event, registered, onRegistered, onClosed }: Props) {
  const { height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const top = insets.top + 10;
  const sheetH = H - top;

  // 1: below the screen. 0: up.
  const away = useSharedValue(1);
  const drag = useSharedValue(0);
  const [step, setStep] = useState<'form' | 'sending' | 'done'>(registered ? 'done' : 'form');
  const [name, setName] = useState(me.name);
  const [email, setEmail] = useState(me.email);
  const [hope, setHope] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const id = requestAnimationFrame(() => away.set(withSpring(0, SHEET)));
    return () => {
      cancelAnimationFrame(id);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [away]);

  const close = () => {
    Keyboard.dismiss();
    away.set(withTiming(1, { duration: 260 }, (done) => done && scheduleOnRN(onClosed)));
  };

  // The bar at the top of the sheet is its handle.
  const handle = usePanGesture({
    onUpdate: (e) => {
      'worklet';
      drag.set(e.translationY > 0 ? e.translationY : e.translationY * 0.15);
    },
    onDeactivate: (e) => {
      'worklet';
      if (e.translationY + e.velocityY * 0.15 > 150) scheduleOnRN(close);
      else drag.set(withSpring(0, SHEET));
    },
  });

  const scrim = useAnimatedStyle(() => ({ opacity: (1 - away.get()) * 0.5 }));
  const sheet = useAnimatedStyle(() => ({ transform: [{ translateY: away.get() * sheetH + drag.get() }] }));

  const ready = name.trim().length > 0 && email.trim().length > 0 && hope !== null;
  const submit = () => {
    if (!ready || step !== 'form') return;
    Keyboard.dismiss();
    setStep('sending');
    timer.current = setTimeout(() => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      onRegistered(event.id);
      setStep('done');
    }, 950);
  };

  return (
    <View style={StyleSheet.absoluteFill}>
      <Animated.View style={[styles.scrim, scrim]}>
        <Pressable haptic={false} style={StyleSheet.absoluteFill} onPress={close} accessibilityLabel="Close registration" />
      </Animated.View>

      <Animated.View style={[styles.sheet, { top, height: sheetH }, sheet]}>
        <Image source={event.tint} style={styles.wash} contentFit="fill" blurRadius={5} transition={0} />
        <LinearGradient colors={['rgba(20,16,28,0.5)', 'rgba(14,10,20,0.74)']} style={StyleSheet.absoluteFill} />

        <GestureDetector gesture={handle}>
          <View style={styles.head}>
            <View style={styles.grabber} />
            <Text style={styles.headTitle}>{step === 'done' ? 'Your Ticket' : 'Registration'}</Text>
            <Pressable onPress={close} style={styles.close} accessibilityRole="button" accessibilityLabel="Close" hitSlop={8}>
              <Icon sf="xmark" ion="close" size={14} color={lm.text} weight="bold" />
            </Pressable>
          </View>
        </GestureDetector>

        {step === 'done' ? (
          <Ticket event={event} email={email} onDone={close} bottom={insets.bottom} />
        ) : (
          <Animated.ScrollView
            exiting={FadeOut.duration(160)}
            keyboardShouldPersistTaps="handled"
            keyboardDismissMode="interactive"
            automaticallyAdjustKeyboardInsets
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.form, { paddingBottom: insets.bottom + 28 }]}>
            <View style={styles.event}>
              <Image source={event.poster} style={styles.eventArt} contentFit="cover" transition={0} />
              <View style={styles.eventText}>
                <Text style={styles.eventTitle} numberOfLines={2}>
                  {event.title}
                </Text>
                <Text style={styles.eventWhen}>
                  {days[event.day].long}, {event.time}
                </Text>
              </View>
            </View>

            <Text style={styles.section}>Registration Questions</Text>

            <Text style={styles.label}>Name *</Text>
            <TextInput
              style={styles.input}
              value={name}
              onChangeText={setName}
              placeholder="Your name"
              placeholderTextColor="rgba(255,255,255,0.35)"
              autoCorrect={false}
              returnKeyType="next"
              selectionColor="#fff"
              keyboardAppearance="dark"
            />
            <Text style={styles.label}>Email *</Text>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="you@example.com"
              placeholderTextColor="rgba(255,255,255,0.35)"
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              selectionColor="#fff"
              keyboardAppearance="dark"
            />

            <Text style={styles.label}>What are you hoping to get out of it? *</Text>
            <View style={styles.options}>
              {HOPES.map((h, i) => (
                <Option
                  key={h}
                  label={h}
                  on={hope === h}
                  line={i > 0}
                  onPress={() => {
                    Haptics.selectionAsync();
                    setHope(h);
                  }}
                />
              ))}
            </View>

            <PressableScale
              onPress={submit}
              disabled={!ready || step === 'sending'}
              style={[styles.submit, !ready && styles.submitOff]}
              accessibilityRole="button"
              accessibilityState={{ disabled: !ready }}>
              {step === 'sending' ? (
                <ActivityIndicator color="#0B0B0C" />
              ) : (
                <Text style={[styles.submitText, !ready && styles.submitTextOff]}>Register</Text>
              )}
            </PressableScale>
            <Text style={styles.fine}>One tap and you’re on the list. This is a demo, so nobody is actually expecting you.</Text>
          </Animated.ScrollView>
        )}
      </Animated.View>
    </View>
  );
}

function Option({ label, on, line, onPress }: { label: string; on: boolean; line: boolean; onPress: () => void }) {
  const dot = useAnimatedStyle(() => ({
    transform: [{ scale: withSpring(on ? 1 : 0, { duration: 320, dampingRatio: 0.7 }) }],
  }));
  return (
    <Pressable onPress={onPress} style={[styles.option, line && styles.optionLine]} accessibilityRole="radio" accessibilityState={{ selected: on }}>
      <View style={[styles.radio, on && styles.radioOn]}>
        <Animated.View style={[styles.radioDot, dot]} />
      </View>
      <Text style={styles.optionText}>{label}</Text>
    </Pressable>
  );
}

const CODE = 15;
const FINDER = 5;

/** A made-up code: three corner squares like the real thing, and noise decided by the event's id. */
function Code({ seed }: { seed: string }) {
  let h = 7;
  for (let i = 0; i < seed.length; i++) h = (h * 33 + seed.charCodeAt(i)) >>> 0;
  const corners = [
    [0, 0],
    [0, CODE - FINDER],
    [CODE - FINDER, 0],
  ];
  const cells: boolean[] = [];
  for (let i = 0; i < CODE * CODE; i++) {
    h = (h * 1103515245 + 12345) >>> 0;
    const r = Math.floor(i / CODE);
    const c = i % CODE;
    // Each corner square keeps a clear cell around it.
    const corner = corners.find(([r0, c0]) => r >= r0 - 1 && r <= r0 + FINDER && c >= c0 - 1 && c <= c0 + FINDER);
    if (!corner) {
      cells.push((h >>> 16) % 9 < 4);
      continue;
    }
    const dr = r - corner[0];
    const dc = c - corner[1];
    const inside = dr >= 0 && dr < FINDER && dc >= 0 && dc < FINDER;
    const ring = dr === 0 || dr === FINDER - 1 || dc === 0 || dc === FINDER - 1;
    cells.push(inside && (ring || (dr === 2 && dc === 2)));
  }
  return (
    <View style={styles.code}>
      {cells.map((dark, i) => (
        <View key={i} style={[styles.cell, dark && styles.cellOn]} />
      ))}
    </View>
  );
}

const DASHES = Array.from({ length: 22 }, (_, i) => i);

function Ticket({ event, email, onDone, bottom }: { event: LumaEvent; email: string; onDone: () => void; bottom: number }) {
  return (
    <Animated.View entering={FadeIn.duration(260)} style={[styles.done, { paddingBottom: bottom + 20 }]}>
      <Animated.View entering={ZoomIn.springify().damping(13).stiffness(180)} style={styles.check}>
        <Icon sf="checkmark" ion="checkmark" size={26} color="#0B0B0C" weight="bold" />
      </Animated.View>
      <Animated.Text entering={FadeInDown.delay(80).duration(320)} style={styles.doneTitle}>
        You’re In
      </Animated.Text>
      <Animated.Text entering={FadeInDown.delay(130).duration(320)} style={styles.doneSub}>
        A confirmation is on its way to {email.trim() || 'you'}.
      </Animated.Text>

      <Animated.View entering={FadeInDown.delay(200).springify().damping(16).stiffness(150)} style={styles.ticket}>
        <View style={styles.ticketTop}>
          <Image source={event.poster} style={styles.ticketArt} contentFit="cover" transition={0} />
          <View style={styles.eventText}>
            <Text style={styles.eventTitle} numberOfLines={2}>
              {event.title}
            </Text>
            <Text style={styles.eventWhen}>{when(event)}</Text>
          </View>
        </View>
        <View style={styles.tear}>
          <View style={[styles.notch, styles.notchLeft]} />
          <View style={styles.dashes}>
            {DASHES.map((i) => (
              <View key={i} style={styles.dash} />
            ))}
          </View>
          <View style={[styles.notch, styles.notchRight]} />
        </View>
        <View style={styles.ticketBottom}>
          <Code seed={event.id} />
          <View style={styles.eventText}>
            <Text style={styles.ticketLabel}>Guest</Text>
            <Text style={styles.ticketValue}>{me.name}</Text>
            <Text style={[styles.ticketLabel, styles.ticketGap]}>Where</Text>
            <Text style={styles.ticketValue} numberOfLines={2}>
              {event.place}
            </Text>
          </View>
        </View>
      </Animated.View>

      <View style={styles.spacer} />
      <PressableScale onPress={onDone} style={styles.submit} accessibilityRole="button">
        <Text style={styles.submitText}>Done</Text>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scrim: { ...StyleSheet.absoluteFill, backgroundColor: '#000' },
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    borderTopLeftRadius: 36,
    borderTopRightRadius: 36,
    borderCurve: 'continuous',
    overflow: 'hidden',
    backgroundColor: '#2A2733',
  },
  wash: { ...StyleSheet.absoluteFill, transform: [{ scale: 1.6 }, { rotate: '14deg' }] },
  head: { height: 62, alignItems: 'center', justifyContent: 'center' },
  grabber: { position: 'absolute', top: 7, width: 36, height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.3)' },
  headTitle: { color: lm.text, fontSize: 17, fontWeight: '600', letterSpacing: -0.3, marginTop: 6 },
  close: {
    position: 'absolute',
    right: 16,
    top: 16,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.14)',
  },
  form: { paddingHorizontal: metrics.side, paddingTop: 6 },
  event: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 26 },
  eventArt: { width: 56, height: 56, borderRadius: 9, borderCurve: 'continuous' },
  eventText: { flex: 1 },
  eventTitle: { color: lm.text, fontSize: 16.5, lineHeight: 21, fontWeight: '600', letterSpacing: -0.3 },
  eventWhen: { color: lm.onTint, fontSize: 14.5, marginTop: 2 },
  section: { color: lm.text, fontSize: 17, fontWeight: '600', letterSpacing: -0.3, marginBottom: 14 },
  label: { color: lm.onTint, fontSize: 14, fontWeight: '500', marginBottom: 8 },
  input: {
    height: 48,
    borderRadius: 12,
    borderCurve: 'continuous',
    paddingHorizontal: 14,
    marginBottom: 18,
    color: lm.text,
    fontSize: 16.5,
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  options: { borderRadius: 14, borderCurve: 'continuous', backgroundColor: 'rgba(255,255,255,0.1)', marginBottom: 24 },
  option: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 50, paddingHorizontal: 14 },
  optionLine: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.14)' },
  optionText: { flex: 1, color: lm.text, fontSize: 16, letterSpacing: -0.2 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: '#fff' },
  radioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: '#fff' },
  submit: { height: 52, borderRadius: 14, borderCurve: 'continuous', alignItems: 'center', justifyContent: 'center', backgroundColor: '#fff' },
  submitOff: { backgroundColor: 'rgba(255,255,255,0.16)' },
  submitText: { color: '#0B0B0C', fontSize: 17, fontWeight: '600', letterSpacing: -0.3 },
  submitTextOff: { color: 'rgba(255,255,255,0.45)' },
  fine: { color: 'rgba(255,255,255,0.45)', fontSize: 13, lineHeight: 18, textAlign: 'center', marginTop: 14, paddingHorizontal: 10 },

  done: { flex: 1, paddingHorizontal: metrics.side, alignItems: 'stretch' },
  check: {
    alignSelf: 'center',
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  doneTitle: { color: lm.text, fontSize: 30, fontWeight: '700', letterSpacing: -0.8, textAlign: 'center', marginTop: 16 },
  doneSub: { color: lm.onTint, fontSize: 15.5, lineHeight: 21, textAlign: 'center', marginTop: 6, marginBottom: 26, paddingHorizontal: 16 },
  ticket: { borderRadius: 22, borderCurve: 'continuous', backgroundColor: 'rgba(255,255,255,0.12)' },
  ticketTop: { flexDirection: 'row', alignItems: 'center', gap: 14, padding: 16 },
  ticketArt: { width: 68, height: 68, borderRadius: 11, borderCurve: 'continuous' },
  tear: { height: 20, justifyContent: 'center' },
  dashes: { marginHorizontal: 18, flexDirection: 'row', justifyContent: 'space-between', overflow: 'hidden' },
  dash: { width: 7, height: 1.5, borderRadius: 1, backgroundColor: 'rgba(255,255,255,0.3)' },
  notch: { position: 'absolute', width: 20, height: 20, borderRadius: 10, backgroundColor: 'rgba(22,18,30,0.72)' },
  notchLeft: { left: -10 },
  notchRight: { right: -10 },
  ticketBottom: { flexDirection: 'row', alignItems: 'center', gap: 16, padding: 16 },
  ticketLabel: { color: lm.onTint, fontSize: 12.5, fontWeight: '500', textTransform: 'uppercase', letterSpacing: 0.6 },
  ticketValue: { color: lm.text, fontSize: 16.5, fontWeight: '600', letterSpacing: -0.3, marginTop: 1 },
  ticketGap: { marginTop: 10 },
  code: { width: 110, height: 110, padding: 10, borderRadius: 12, borderCurve: 'continuous', backgroundColor: '#fff', flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: 6, height: 6 },
  cellOn: { backgroundColor: '#0B0B0C' },
  spacer: { flex: 1, minHeight: 20 },
});
