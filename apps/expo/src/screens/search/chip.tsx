import { StyleSheet, Text } from 'react-native';

import { PressableScale } from '@/components/pressable-scale';
import { MAX_FONT_SCALE } from '@/screens/home/layout';
import { colors, fonts } from '@/theme';

/** A word to search for. */
export function Chip({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <PressableScale
      onPress={onPress}
      hitSlop={4}
      style={styles.chip}
      accessibilityRole="button"
      accessibilityLabel={`Search for ${label}`}>
      <Text style={styles.label} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  chip: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 18,
    borderCurve: 'continuous',
    backgroundColor: colors.surface,
  },
  label: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 15,
  },
});
