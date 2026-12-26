import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, {
  Easing,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withSpring,
  withTiming,
  ZoomIn,
} from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { FIELD_H, ps } from './theme';

const DOT = 5.5;
const DOT_GAP = 3.2;
const MAX = 24;

function Caret() {
  const on = useSharedValue(1);
  useEffect(() => {
    on.set(
      withRepeat(
        withSequence(withDelay(480, withTiming(0, { duration: 90 })), withDelay(380, withTiming(1, { duration: 90 }))),
        -1,
      ),
    );
  }, [on]);
  const style = useAnimatedStyle(() => ({ opacity: on.get() }));
  return <Animated.View style={[styles.caret, style]} />;
}

type Props = {
  value: string;
  onChange: (value: string) => void;
  /** Turns the padlock green and shut. */
  strong: boolean;
};

/**
 * The password field. The real input is there but invisible; what you see is
 * drawn here, so every character lands as a dot that pops in, with no
 * flash of the letter you typed.
 */
export function PasswordField({ value, onChange, strong }: Props) {
  const input = useRef<TextInputInstance>(null);
  const [focused, setFocused] = useState(false);
  const lock = useSharedValue(strong ? 1 : 0);

  useEffect(() => {
    lock.set(withSpring(strong ? 1 : 0, { duration: 380, dampingRatio: 0.6 }));
  }, [strong, lock]);

  const open = useAnimatedStyle(() => ({
    opacity: 1 - lock.get(),
    transform: [{ scale: 1 - 0.3 * Math.min(1, Math.max(0, lock.get())) }],
  }));
  const shut = useAnimatedStyle(() => ({
    opacity: lock.get(),
    transform: [{ scale: 0.7 + 0.3 * lock.get() }],
  }));
  const ring = useAnimatedStyle(() => ({
    borderColor: withTiming(focused ? '#CDCDD2' : ps.line, { duration: 160, easing: Easing.out(Easing.quad) }),
  }));

  return (
    <Pressable haptic={false} onPress={() => input.current?.focus()} accessibilityLabel="Password">
      <Animated.View style={[styles.field, ring]}>
        <View style={styles.content}>
          {value.length === 0 ? <Text style={styles.placeholder}>Your password</Text> : null}
          {Array.from(value).map((_, i) => (
            <Animated.View key={i} entering={ZoomIn.duration(140)} style={styles.dot} />
          ))}
          {focused ? <Caret /> : null}
        </View>
        <View style={styles.lock}>
          <Animated.View style={[styles.lockIcon, open]}>
            <Icon sf="lock.open.fill" ion="lock-open" size={17} color="#8F8F95" />
          </Animated.View>
          <Animated.View style={[styles.lockIcon, shut]}>
            <Icon sf="lock.fill" ion="lock-closed" size={17} color={ps.green} />
          </Animated.View>
        </View>
        <TextInput
          ref={input}
          value={value}
          onChangeText={(t) => onChange(t.slice(0, MAX))}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          autoComplete="off"
          textContentType="none"
          keyboardAppearance="light"
          caretHidden
          contextMenuHidden
          maxLength={MAX}
          style={styles.input}
        />
      </Animated.View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  field: {
    height: FIELD_H,
    borderRadius: 11,
    borderCurve: 'continuous',
    borderWidth: 1,
    backgroundColor: '#FFFFFF',
    boxShadow: '0 1 2 rgba(0,0,0,0.05)',
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 14,
    paddingRight: 12,
  },
  content: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
  },
  placeholder: {
    position: 'absolute',
    left: 0,
    color: ps.faint,
    fontSize: 14,
  },
  dot: {
    width: DOT,
    height: DOT,
    borderRadius: DOT / 2,
    marginRight: DOT_GAP,
    backgroundColor: ps.text,
  },
  caret: {
    width: 1.5,
    height: 18,
    borderRadius: 1,
    marginLeft: -1,
    backgroundColor: ps.caret,
  },
  lock: {
    width: 20,
    height: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  lockIcon: {
    position: 'absolute',
  },
  // Covers the field so taps, paste and dictation all still reach it.
  input: {
    ...StyleSheet.absoluteFill,
    opacity: 0.02,
    color: 'transparent',
  },
});
