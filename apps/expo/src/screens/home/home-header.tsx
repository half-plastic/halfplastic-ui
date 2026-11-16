import { StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts } from '@/theme';

export function HomeHeader({ count }: { count: number }) {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.header, { paddingTop: insets.top }]}>
      <View style={styles.row}>
        <Text style={styles.brand} accessibilityRole="header">
          halfplastic <Text style={styles.accent}>ui</Text>
        </Text>
        <Text style={styles.count}>
          {count} open-source {count === 1 ? 'animation' : 'animations'}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    backgroundColor: colors.background,
    borderBottomWidth: StyleSheet.hairlineWidth,
    borderBottomColor: colors.separator,
  },
  row: {
    height: 64,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 1,
  },
  brand: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 20,
    letterSpacing: -0.2,
  },
  accent: {
    color: colors.accent,
  },
  count: {
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 13,
  },
});
