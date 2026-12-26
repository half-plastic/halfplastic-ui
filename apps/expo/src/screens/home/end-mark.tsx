import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, Text } from 'react-native';
import Animated, { useAnimatedStyle, type SharedValue } from 'react-native-reanimated';

import { colors, fonts } from '@/theme';
import { END_MARK_HEIGHT, MAX_FONT_SCALE } from './layout';

const CLEAR = 'rgba(61,214,240,0)';

/** Closes the list. Comes in with the last row when that is on screen. */
export function EndMark({ shown }: { shown: SharedValue<number> | null }) {
  const fade = useAnimatedStyle(() => ({ opacity: shown ? shown.get() : 1 }));

  return (
    <Animated.View style={[styles.mark, fade]}>
      <LinearGradient colors={[CLEAR, colors.accent]} start={LEFT} end={RIGHT} style={styles.line} />
      <Text style={styles.text} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        That’s all
      </Text>
      <LinearGradient colors={[colors.accent, CLEAR]} start={LEFT} end={RIGHT} style={styles.line} />
    </Animated.View>
  );
}

const LEFT = { x: 0, y: 0 };
const RIGHT = { x: 1, y: 0 };

const styles = StyleSheet.create({
  mark: {
    height: END_MARK_HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  line: {
    width: 56,
    height: 1,
    opacity: 0.7,
  },
  text: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 14,
  },
});
