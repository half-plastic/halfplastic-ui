import { createContext, useContext, useState, type ReactNode } from 'react';
import { StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import * as Haptics from '@/utils/haptics';
import { BackChevron, HelpCircle } from './icons';
import { font, KEYBOARD_GAP, t } from './theme';

/** Keyboard height (UI thread), shared by every page and dialog. */
export const KeyboardContext = createContext<SharedValue<number> | null>(null);

export function useKeyboardHeight() {
  const value = useContext(KeyboardContext);
  if (!value) throw new Error('KeyboardContext missing');
  return value;
}

type PillVariant = 'white' | 'soft' | 'softer' | 'disabled';

const PILL_BG: Record<PillVariant, string> = {
  white: t.white,
  soft: t.soft,
  softer: t.softer,
  disabled: t.soft,
};

const PILL_TEXT: Record<PillVariant, string> = {
  white: '#000000',
  soft: t.white,
  softer: t.white,
  disabled: t.textDisabled,
};

/**
 * The one button shape in the flow: a full pill. Flipping disabled → white
 * crossfades the fill (the recording shows a pink in-between frame), and a
 * press fades it like a UIKit button rather than scaling.
 */
export function Pill({
  label,
  variant = 'white',
  onPress,
  icon,
  height = 51,
  fontSize = 17,
  style,
}: {
  label: string;
  variant?: PillVariant;
  onPress?: () => void;
  icon?: ReactNode;
  height?: number;
  fontSize?: number;
  style?: StyleProp<ViewStyle>;
}) {
  const [pressed, setPressed] = useState(false);
  const disabled = variant === 'disabled';

  return (
    <Pressable
      disabled={disabled}
      onPressIn={() => setPressed(true)}
      onPressOut={() => setPressed(false)}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onPress?.();
      }}
      style={style}>
      <Animated.View
        style={[
          styles.pill,
          {
            height,
            backgroundColor: PILL_BG[variant],
            opacity: pressed ? 0.75 : 1,
            transitionProperty: ['backgroundColor', 'opacity'],
            transitionDuration: pressed ? 60 : 180,
          },
        ]}>
        {icon}
        <Animated.Text
          style={[
            styles.pillText,
            {
              fontSize,
              color: PILL_TEXT[variant],
              transitionProperty: 'color',
              transitionDuration: 180,
            },
          ]}>
          {label}
        </Animated.Text>
      </Animated.View>
    </Pressable>
  );
}

/** Back on the left, help on the right. Both are optional per page. */
export function Header({ onBack, onHelp }: { onBack?: () => void; onHelp?: () => void }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      {onBack ? (
        <Pressable onPress={onBack} hitSlop={14} style={styles.headerButton}>
          {({ pressed }) => (
            <View style={{ opacity: pressed ? 0.5 : 1 }}>
              <BackChevron />
            </View>
          )}
        </Pressable>
      ) : (
        <View />
      )}
      {onHelp ? (
        <Pressable onPress={onHelp} hitSlop={14} style={styles.headerButton}>
          {({ pressed }) => (
            <View style={{ opacity: pressed ? 0.5 : 1 }}>
              <HelpCircle />
            </View>
          )}
        </Pressable>
      ) : null}
    </View>
  );
}

/**
 * A page's skeleton: header, a middle that centers its content, and a
 * footer that rides on top of the keyboard (or sits above the home
 * indicator when there isn't one).
 */
export function StepLayout({
  header,
  children,
  footer,
  restingBottom = 24,
  background = t.red,
}: {
  header?: ReactNode;
  children?: ReactNode;
  footer?: ReactNode;
  /** Gap below the footer when the keyboard is down, above the safe area. */
  restingBottom?: number;
  background?: string;
}) {
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardHeight();
  const resting = insets.bottom + restingBottom;

  const bottom = useAnimatedStyle(() => ({
    paddingBottom: Math.max(resting, keyboard.get() + KEYBOARD_GAP),
  }));

  return (
    <View style={[StyleSheet.absoluteFill, { backgroundColor: background }]}>
      {header}
      <Animated.View style={[styles.body, bottom]}>
        <View style={styles.middle}>{children}</View>
        {footer}
      </Animated.View>
    </View>
  );
}

export function Title({ children, size = 28 }: { children: ReactNode; size?: number }) {
  return <Text style={[styles.title, { fontSize: size, lineHeight: size * 1.25 }]}>{children}</Text>;
}

const styles = StyleSheet.create({
  pill: {
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderCurve: 'continuous',
  },
  pillText: {
    fontFamily: font.semibold,
    letterSpacing: -0.1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  headerButton: {
    height: 44,
    minWidth: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
  },
  middle: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingBottom: 12,
  },
  title: {
    color: t.white,
    fontFamily: font.bold,
    textAlign: 'center',
    letterSpacing: -0.3,
  },
});
