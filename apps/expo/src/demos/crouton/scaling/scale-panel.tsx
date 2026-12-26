import { useRef, useState, type ComponentRef } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { Segments, StepSlider } from '../controls';
import { cr, rounded } from '../theme';
import type { Recipe } from '../use-recipe';
import { decimal, dial, type Mode } from './quantity';

const MODES: readonly Mode[] = ['amount', 'serving', 'ingredient'];

/**
 * Three ways to say the same thing. Whichever is chosen, the slider and the
 * field are the scale seen in that unit, so they always agree with each other
 * and with the list below.
 */
export function ScalePanel({ recipe }: { recipe: Recipe }) {
  const { mode, scale, setScale, picked, units } = recipe;
  const [draft, setDraft] = useState<string | null>(null);
  const input = useRef<ComponentRef<typeof TextInput>>(null);
  const { min, max, step, perScale, unit } = dial(mode, picked, units);
  const value = Number((scale * perScale).toFixed(4));
  const scaled = Math.abs(scale - 1) > 0.0001;

  const type = (text: string) => {
    const clean = text.replace(',', '.').replace(/[^0-9.]/g, '');
    setDraft(clean);
    const n = Number(clean);
    if (n > 0 && n <= max * 10) setScale(n / perScale);
  };

  return (
    <View style={styles.panel}>
      <Segments
        options={MODES}
        value={mode}
        onChange={(m) => {
          setDraft(null);
          recipe.setMode(m);
        }}
      />
      <View style={styles.row}>
        <View style={styles.slider}>
          <StepSlider
            label={mode === 'serving' ? 'Servings' : mode === 'amount' ? 'Amount' : picked.name}
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={(v) => {
              setDraft(null);
              setScale(v / perScale);
            }}
          />
        </View>
        {/* The icon and the unit are part of the field: a tap on them starts typing too. */}
        <Pressable haptic={false} accessible={false} onPress={() => input.current?.focus()} style={[styles.field, mode === 'ingredient' && styles.fieldWide]}>
          {mode === 'amount' && <Icon sf="xmark" ion="close" size={13} color={cr.dim} weight="medium" />}
          {mode === 'serving' && <Icon sf="person.2.fill" ion="people" size={22} color={cr.dim} />}
          <TextInput
            ref={input}
            style={[styles.input, { color: recipe.color }]}
            value={draft ?? decimal(value)}
            onChangeText={type}
            onBlur={() => setDraft(null)}
            keyboardType="decimal-pad"
            keyboardAppearance="dark"
            selectTextOnFocus
            maxLength={6}
            selectionColor={recipe.color}
            accessibilityLabel={mode === 'serving' ? 'Servings' : mode === 'amount' ? 'Multiply by' : `Amount of ${picked.name}`}
          />
          {mode === 'ingredient' && !!unit && <Text style={styles.unit}>{unit}</Text>}
        </Pressable>
        {scaled && (
          <Pressable
            hitSlop={12}
            onPress={() => {
              setDraft(null);
              setScale(1);
            }}
            accessibilityRole="button"
            accessibilityLabel="Reset scale"
            style={styles.reset}>
            <Icon sf="xmark" ion="close" size={8} color="#98979F" weight="bold" />
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: {
    height: 111,
    backgroundColor: cr.card,
    borderRadius: 27,
    borderCurve: 'continuous',
    borderWidth: 1,
    borderColor: cr.cardLine,
    paddingHorizontal: 11,
    paddingTop: 11.5,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginTop: 11, paddingLeft: 6, paddingRight: 2 },
  slider: { flex: 1 },
  field: {
    width: 100,
    height: 43.5,
    marginLeft: 12,
    paddingLeft: 13,
    borderRadius: 16,
    borderCurve: 'continuous',
    backgroundColor: cr.field,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  fieldWide: { width: 120, paddingRight: 13, marginLeft: 14 },
  input: { flex: 1, height: 43.5, padding: 0, fontFamily: rounded, fontSize: 20 },
  unit: { color: '#8D8C93', fontFamily: rounded, fontSize: 15, fontWeight: '500' },
  reset: { width: 16, height: 16, marginLeft: 9, borderRadius: 8, backgroundColor: '#2D2C30', alignItems: 'center', justifyContent: 'center' },
});
