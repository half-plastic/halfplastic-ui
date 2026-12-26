import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '@/theme';

type WordmarkProps = {
  /** Font size of the heavy half; the serif follows. */
  size?: number;
  maxScale?: number;
};

/** The project's name, half serif and half sans, with their small letters at one height. */
export function Wordmark({ size = 42, maxScale = 1.2 }: WordmarkProps) {
  return (
    <Text
      pointerEvents="none"
      style={[styles.sans, { fontSize: size, lineHeight: size * 1.2, letterSpacing: size * -0.045 }]}
      accessibilityRole="header"
      numberOfLines={1}
      maxFontSizeMultiplier={maxScale}>
      {/* Thin strokes look smaller than they are, so a little over the measured match. */}
      <Text style={[styles.serif, { fontSize: size * 1.06, letterSpacing: size * -0.02 }]}>half</Text>plastic{' '}
      <Text style={styles.accent}>ui</Text>
    </Text>
  );
}

const styles = StyleSheet.create({
  sans: {
    flexShrink: 1,
    color: colors.text,
    fontFamily: fonts.markSans,
  },
  serif: {
    fontFamily: fonts.markSerif,
  },
  accent: {
    color: colors.accent,
  },
});
