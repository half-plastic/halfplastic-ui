import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { Keyboard, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { useKeyboardHandler } from 'react-native-keyboard-controller';
import Animated, {
  interpolate,
  interpolateColor,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
  withTiming,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';
import { Row } from './checklist';
import { PasswordField } from './field';
import { Lock } from './lock';
import {
  BUTTON_H,
  FIELD_H,
  ICON,
  LIST_PAD_BOTTOM,
  LIST_PAD_TOP,
  ps,
  REST_GAP,
  ROW_H,
  RULES,
  SIDE,
  STRONG_H,
} from './theme';

const MARGIN = 16;
const PAD_TOP = 20;
const PAD_BOTTOM = 20;
const TITLE_H = 26;
const TERMS_H = 38;
/** Everything in the card except the stretch between the field and the button. */
const FIXED = PAD_TOP + ICON + 12 + TITLE_H + 18 + FIELD_H + BUTTON_H + 18 + TERMS_H + PAD_BOTTOM;
const GAP = {
  empty: REST_GAP,
  rules: LIST_PAD_TOP + RULES.length * ROW_H + LIST_PAD_BOTTOM,
  strong: LIST_PAD_TOP + STRONG_H + LIST_PAD_BOTTOM,
} as const;
/** How long all four rules must hold before the list folds into "Strong password". */
const SETTLE = 520;
const KEYBOARD_SPRING = { mass: 1, stiffness: 676, damping: 52, overshootClamping: true } as const;

const count = (password: string) => RULES.filter((r) => r.test(password)).length;

function leave() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

/** Keyboard height in points, on the UI thread. */
function useKeyboardHeight() {
  const height = useSharedValue(0);
  useKeyboardHandler(
    {
      onStart: (e) => {
        'worklet';
        height.set(withSpring(e.height, KEYBOARD_SPRING));
      },
      onInteractive: (e) => {
        'worklet';
        height.set(e.height);
      },
    },
    [],
  );
  return height;
}

/**
 * "Set your password". Each rule you meet ticks itself off and solves one
 * reel of the lock; meet all four and the list folds away into a single
 * "Strong password" while the button wakes up.
 */
export function PassScreen() {
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const [password, setPassword] = useState('');
  const [settled, setSettled] = useState(false);

  const met = RULES.map((r) => r.test(password));
  const solved = met.filter(Boolean).length;
  const all = solved === RULES.length;
  const strong = all && settled;
  const phase = password.length === 0 ? 'empty' : strong ? 'strong' : 'rules';

  const gap = useSharedValue<number>(GAP.empty);
  const ready = useSharedValue(0);
  const keyboard = useKeyboardHeight();

  useEffect(() => {
    gap.set(withSpring(GAP[phase], { duration: 520, dampingRatio: 0.86 }));
  }, [phase, gap]);

  useEffect(() => {
    ready.set(withTiming(all ? 1 : 0, { duration: all ? 220 : 320 }));
    if (!all) return;
    const t = setTimeout(() => {
      setSettled(true);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    }, SETTLE);
    return () => clearTimeout(t);
  }, [all, ready]);

  const change = (next: string) => {
    const n = count(next);
    if (n > solved) Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    if (n < RULES.length) setSettled(false);
    setPassword(next);
  };

  const submit = () => {
    if (!all) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    Keyboard.dismiss();
  };

  // Centred while the keyboard is down. As it comes up the card moves to
  // wherever its tallest state (all four rules listed) still clears the keys,
  // so nothing has to shift again while you type.
  const restTop = Math.max(insets.top + 8, (height - FIXED - GAP.empty) / 2 - 36);
  const place = useAnimatedStyle(() => {
    const k = keyboard.get();
    const clear = height - k - 10 - (FIXED + GAP.rules);
    const openTop = Math.max(insets.top + 4, Math.min(restTop, clear));
    return { transform: [{ translateY: interpolate(k, [0, 120], [restTop, openTop], 'clamp') }] };
  });

  const stretch = useAnimatedStyle(() => ({ height: gap.get() }));
  const button = useAnimatedStyle(() => ({
    backgroundColor: interpolateColor(ready.get(), [0, 1], ['#FFFFFF', ps.ink]),
    borderColor: interpolateColor(ready.get(), [0, 1], [ps.line, ps.ink]),
  }));
  const buttonText = useAnimatedStyle(() => ({
    color: interpolateColor(ready.get(), [0, 1], ['#8B8B91', '#FFFFFF']),
  }));

  return (
    <Pressable haptic={false} style={styles.page} onPress={Keyboard.dismiss} accessible={false}>
      <StatusBar style="dark" />
      <Animated.View style={[styles.card, place]}>
        <Pressable style={styles.back} onPress={leave} hitSlop={10} accessibilityRole="button" accessibilityLabel="Back">
          <Icon sf="chevron.left" ion="chevron-back" size={13} color="#6E6E74" weight="semibold" />
        </Pressable>

        <View style={styles.icon}>
          <Lock size={ICON} solved={solved} />
        </View>
        <Text style={styles.title}>Set your password</Text>

        <View style={styles.inset}>
          <PasswordField value={password} onChange={change} strong={strong} />
        </View>

        <Animated.View style={[styles.stretch, stretch]}>
          <View style={styles.list}>
            {RULES.map((rule, i) => (
              <Row key={rule.id} label={rule.label} met={met[i]} shown={phase === 'rules'} order={i} />
            ))}
          </View>
          <View style={styles.list}>
            <Row label="Strong password" met={strong} shown={phase === 'strong'} order={1} strong />
          </View>
        </Animated.View>

        <View style={styles.inset}>
          <Pressable onPress={submit} accessibilityRole="button" accessibilityLabel="Create account" accessibilityState={{ disabled: !all }}>
            <Animated.View style={[styles.button, button]}>
              <Animated.Text style={[styles.buttonText, buttonText]}>Create account</Animated.Text>
            </Animated.View>
          </Pressable>
          <Text style={styles.terms}>
            You acknowledge that you read, and agree, to{'\n'}our Terms of Service and our Privacy Policy.
          </Text>
        </View>
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: {
    flex: 1,
    backgroundColor: ps.page,
  },
  card: {
    position: 'absolute',
    top: 0,
    left: MARGIN,
    right: MARGIN,
    paddingTop: PAD_TOP,
    paddingBottom: PAD_BOTTOM,
    borderRadius: 26,
    borderCurve: 'continuous',
    backgroundColor: ps.card,
    boxShadow: '0 1 3 rgba(0,0,0,0.04), 0 0 0 1 rgba(0,0,0,0.035)',
  },
  back: {
    position: 'absolute',
    left: 18,
    top: 18,
    width: 30,
    height: 30,
    borderRadius: 8,
    borderCurve: 'continuous',
    backgroundColor: '#F3F3F4',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1,
  },
  icon: {
    alignItems: 'center',
  },
  title: {
    marginTop: 12,
    height: TITLE_H,
    lineHeight: TITLE_H,
    textAlign: 'center',
    color: ps.text,
    fontSize: 21,
    fontWeight: '500',
    letterSpacing: -0.2,
  },
  inset: {
    marginTop: 18,
    marginHorizontal: SIDE,
  },
  stretch: {
    marginBottom: -18,
    overflow: 'hidden',
  },
  list: {
    position: 'absolute',
    top: LIST_PAD_TOP,
    left: SIDE + 2,
    right: SIDE,
  },
  button: {
    height: BUTTON_H,
    borderRadius: 11,
    borderCurve: 'continuous',
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: '0 1 2 rgba(0,0,0,0.05)',
  },
  buttonText: {
    fontSize: 15,
    fontWeight: '500',
  },
  terms: {
    marginTop: 18,
    height: TERMS_H,
    textAlign: 'center',
    color: ps.faint,
    fontSize: 13,
    lineHeight: 19,
  },
});
