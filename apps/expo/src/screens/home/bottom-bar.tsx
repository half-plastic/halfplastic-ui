import * as Haptics from 'expo-haptics';
import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { GlassSurface } from '@/components/glass-surface';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { colors, fonts, spacing } from '@/theme';

export const BOTTOM_BAR_HEIGHT = 72;

// Search, code export and full-screen previews come next; for now the bar is
// the shape of things to come and only answers with a tick.
const soon = () => Haptics.selectionAsync();

export function BottomBar() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.bar, { paddingBottom: insets.bottom }]}>
      <PressableScale onPress={soon} style={styles.side} accessibilityRole="button">
        <View style={styles.getCode}>
          <Text style={styles.getCodeLabel}>Get code</Text>
          <View style={styles.dot} />
        </View>
      </PressableScale>

      <PressableScale onPress={soon} accessibilityRole="button" accessibilityLabel="Search">
        <GlassSurface style={styles.search} interactive>
          <Icon sf="magnifyingglass" ion="search" size={24} color={colors.text} weight="medium" />
        </GlassSurface>
      </PressableScale>

      <PressableScale
        onPress={soon}
        style={[styles.side, styles.sideRight]}
        accessibilityRole="button"
        accessibilityLabel="Full-screen previews">
        <Icon sf="viewfinder" ion="scan-outline" size={26} color={colors.text} />
      </PressableScale>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.xl,
    backgroundColor: colors.background,
  },
  side: {
    width: 110,
    height: BOTTOM_BAR_HEIGHT,
    justifyContent: 'center',
  },
  sideRight: {
    alignItems: 'flex-end',
  },
  getCode: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 5,
  },
  getCodeLabel: {
    color: colors.text,
    fontFamily: fonts.medium,
    fontSize: 18,
  },
  dot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    marginBottom: 4,
    backgroundColor: colors.accent,
  },
  search: {
    width: 60,
    height: 50,
    borderRadius: 18,
  },
});
