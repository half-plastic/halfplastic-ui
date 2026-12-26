import { LinearGradient } from 'expo-linear-gradient';
import type { Ref } from 'react';
import { StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { PressableScale } from '@/components/pressable-scale';
import { BAR_HEIGHT, MAX_FONT_SCALE, SIDE } from '@/screens/home/layout';
import { colors, fonts } from '@/theme';

/** Between the field and the keyboard. */
const KEYBOARD_GAP = 10;

type SearchFieldProps = {
  ref: Ref<TextInputInstance>;
  value: string;
  onChange: (value: string) => void;
  onClear: () => void;
  onClose: () => void;
  /** Its distance from the bottom of the screen without a keyboard: where the button on the home screen is. */
  bottom: number;
};

/** The search field and the way out, on top of the keyboard. */
export function SearchField({ ref, value, onChange, onClear, onClose, bottom }: SearchFieldProps) {
  const { height } = useReanimatedKeyboardAnimation();
  // It waits where it is until the keyboard reaches it. On its way in the
  // keyboard starts below the screen, which mustn't pull the field down.
  const ride = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.min(0, height.get() + bottom - KEYBOARD_GAP) }],
  }));

  return (
    <Animated.View pointerEvents="box-none" style={[styles.bar, { bottom }, ride]}>
      <LinearGradient
        pointerEvents="none"
        colors={['rgba(22,22,22,0)', 'rgba(22,22,22,0.92)', colors.background]}
        locations={[0, 0.34, 0.6]}
        style={[styles.shade, { bottom: -bottom }]}
      />
      <GlassSurface style={styles.field}>
        <Icon sf="magnifyingglass" ion="search" size={20} color={colors.textSecondary} weight="semibold" />
        <TextInput
          ref={ref}
          value={value}
          onChangeText={onChange}
          placeholder="Apps, effects, ideas"
          placeholderTextColor={colors.textSecondary}
          selectionColor={colors.accent}
          keyboardAppearance="dark"
          returnKeyType="search"
          autoFocus
          autoCapitalize="none"
          autoCorrect={false}
          spellCheck={false}
          maxFontSizeMultiplier={MAX_FONT_SCALE}
          accessibilityLabel="Search animations"
          style={styles.input}
        />
        {value ? (
          <Pressable onPress={onClear} style={styles.clear} accessibilityRole="button" accessibilityLabel="Clear search">
            <Icon sf="xmark.circle.fill" ion="close-circle" size={19} color={colors.textSecondary} />
          </Pressable>
        ) : (
          <View style={styles.end} />
        )}
      </GlassSurface>

      <PressableScale onPress={onClose} accessibilityRole="button" accessibilityLabel="Close search">
        <GlassSurface style={styles.close} interactive>
          <Icon sf="xmark" ion="close" size={20} color={colors.text} weight="semibold" />
        </GlassSurface>
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: SIDE,
    right: SIDE,
    flexDirection: 'row',
    gap: 10,
  },
  /** What scrolls behind the glass goes dark, so the words in the field stay readable. */
  shade: {
    position: 'absolute',
    top: -28,
    left: -SIDE,
    right: -SIDE,
  },
  field: {
    flex: 1,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
    flexDirection: 'row',
    paddingLeft: 17,
  },
  input: {
    flex: 1,
    height: BAR_HEIGHT,
    paddingHorizontal: 10,
    paddingVertical: 0,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 17,
  },
  clear: {
    width: 46,
    height: BAR_HEIGHT,
    alignItems: 'center',
    justifyContent: 'center',
  },
  end: {
    width: 8,
  },
  close: {
    width: BAR_HEIGHT,
    height: BAR_HEIGHT,
    borderRadius: BAR_HEIGHT / 2,
  },
});
