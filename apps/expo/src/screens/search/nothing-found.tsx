import { StyleSheet, Text, View } from 'react-native';

import { filters, type FilterGroup } from '@/data/filters';
import { MAX_FONT_SCALE, SIDE } from '@/screens/home/layout';
import { colors, fonts } from '@/theme';
import { Chip } from './chip';

/** The groups people know by name. */
const IDEAS = filters.slice(0, 6);

export function NothingFound({ query, onPick }: { query: string; onPick: (group: FilterGroup) => void }) {
  return (
    <View style={styles.root}>
      <Text style={styles.title} numberOfLines={2} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        Nothing found for “{query}”
      </Text>
      <Text style={styles.hint} maxFontSizeMultiplier={MAX_FONT_SCALE}>
        Try one of these
      </Text>
      <View style={styles.chips}>
        {IDEAS.map((idea) => (
          <Chip key={idea.id} label={idea.label} onPress={() => onPick(idea)} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    paddingHorizontal: SIDE,
  },
  title: {
    color: colors.text,
    fontFamily: fonts.semibold,
    fontSize: 17,
  },
  hint: {
    paddingTop: 4,
    paddingBottom: 16,
    color: colors.textSecondary,
    fontFamily: fonts.regular,
    fontSize: 15,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
});
