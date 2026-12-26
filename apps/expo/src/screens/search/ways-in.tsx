import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { AppIcon } from '@/components/app-icon';
import { iconTilt } from '@/components/demo-tile';
import { PressableScale } from '@/components/pressable-scale';
import { demos } from '@/data/demos';
import { filterKinds, type FilterGroup } from '@/data/filters';
import { MAX_FONT_SCALE, SIDE } from '@/screens/home/layout';
import { colors, fonts } from '@/theme';
import { Chip } from './chip';

const effects = filterKinds.find((k) => k.id === 'effect')?.groups ?? [];
const apps = filterKinds.find((k) => k.id === 'app')?.groups ?? [];

const ICON = 54;
/** Narrowest a cell gets before a row takes one app fewer. */
const CELL = 86;

/** Before anything is typed: what the animations are made of, and every app once. */
export function WaysIn({ onPick }: { onPick: (group: FilterGroup) => void }) {
  const { width } = useWindowDimensions();
  const across = width - SIDE * 2;
  const cell = Math.floor(across / Math.floor(across / CELL));

  return (
    <View>
      <Text style={styles.heading} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>
        Effects
      </Text>
      <View style={styles.chips}>
        {effects.map((group) => (
          <Chip key={group.id} label={group.label} onPress={() => onPick(group)} />
        ))}
      </View>

      <Text style={[styles.heading, styles.apps]} accessibilityRole="header" maxFontSizeMultiplier={MAX_FONT_SCALE}>
        Apps
      </Text>
      <View style={styles.grid}>
        {apps.map((group) => (
          <App key={group.id} group={group} width={cell} onPress={() => onPick(group)} />
        ))}
      </View>
    </View>
  );
}

function App({ group, width, onPress }: { group: FilterGroup; width: number; onPress: () => void }) {
  const count = group.slugs.length;
  const first = demos.find((d) => d.slug === group.slugs[0]);

  return (
    <PressableScale
      onPress={onPress}
      style={[styles.app, { width }]}
      accessibilityRole="button"
      accessibilityLabel={count > 1 ? `${group.label}, ${count} animations` : group.label}>
      {first ? <AppIcon icon={group.icon ?? first.icon} size={ICON} tilt={iconTilt(first)} /> : null}
      <Text style={styles.name} numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        {group.label}
        {count > 1 ? <Text style={styles.count}> ×{count}</Text> : null}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  heading: {
    paddingHorizontal: SIDE,
    paddingBottom: 12,
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 17,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    paddingHorizontal: SIDE,
  },
  apps: {
    paddingTop: 28,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: SIDE,
  },
  app: {
    alignItems: 'center',
    gap: 8,
    paddingTop: 4,
    paddingBottom: 16,
  },
  name: {
    paddingHorizontal: 2,
    color: colors.text,
    fontFamily: fonts.regular,
    fontSize: 12.5,
  },
  count: {
    color: colors.textSecondary,
  },
});
