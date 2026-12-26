import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { INGREDIENTS } from './data';
import { describe } from './scaling/quantity';
import { cr, rounded } from './theme';
import type { Recipe } from './use-recipe';

/** Width the quantities get when they stand in a column of their own. */
const COLUMN = 78;

/**
 * The ingredient card. While scaling by ingredient the rows can be tapped,
 * and the one being scaled by sits in a blue box with more room round it.
 */
export function IngredientCard({ recipe, picking }: { recipe: Recipe; picking: boolean }) {
  const rows = INGREDIENTS.map((item) => ({ item, ...describe(item, recipe.scale, recipe.units) }));
  // Long ones ("10 ½ cups") widen the column for every row, so the names stay in line.
  const column = Math.max(COLUMN, ...rows.map((r) => r.quantity.length * 9 + 10));
  return (
    <View style={styles.card}>
      {rows.map(({ item, quantity, name }, i) => {
        const on = picking && recipe.picked.id === item.id;
        const amount = <Text style={[styles.quantity, { color: recipe.color }]}>{quantity}</Text>;
        const row =
          recipe.placement === 'inline' ? (
            <Text style={styles.name}>
              {amount} {name}
            </Text>
          ) : (
            <View style={styles.columns}>
              {recipe.placement === 'start' && <View style={{ width: column }}>{amount}</View>}
              <Text style={[styles.name, styles.flex]}>{name}</Text>
              {recipe.placement === 'end' && amount}
            </View>
          );
        return (
          <View key={item.id}>
            {i > 0 && <View style={[styles.line, picking && styles.lineShort]} />}
            {picking ? (
              <Pressable
                onPress={() => recipe.setPicked(item.id)}
                accessibilityRole="button"
                accessibilityState={{ selected: on }}
                accessibilityLabel={`Scale by ${name}, ${quantity}`}
                style={styles.row}>
                <View style={on && [styles.box, { borderColor: recipe.color }]}>{row}</View>
              </Pressable>
            ) : (
              <View style={styles.row}>{row}</View>
            )}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: cr.card,
    borderRadius: 27,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: cr.cardLine,
    paddingHorizontal: 17,
    paddingVertical: 5.5,
  },
  row: { paddingVertical: 7.5 },
  line: { height: 1, marginBottom: -1, backgroundColor: cr.line },
  lineShort: { marginHorizontal: 14 },
  box: { borderWidth: 2, borderRadius: 12, borderCurve: 'continuous', paddingHorizontal: 13, paddingVertical: 11.5 },
  columns: { flexDirection: 'row' },
  flex: { flex: 1 },
  name: { color: cr.text, fontFamily: rounded, fontSize: 17, lineHeight: 20.3 },
  quantity: { fontFamily: rounded, fontSize: 17, lineHeight: 20.3, fontWeight: '600', fontVariant: ['tabular-nums'] },
});
