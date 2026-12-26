import type { ReactNode } from 'react';
import { Modal, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { Segments } from '../controls';
import { INGREDIENTS } from '../data';
import { RoundButton } from '../glass';
import { DisplayMenu } from '../menus';
import { describe } from '../scaling/quantity';
import { cr, rounded } from '../theme';
import { KEYS, type IngredientsSheetProps, type TimerSheetProps } from './sheets.types';
import { TIMER_UNITS, useTimerInput } from './use-timer';

/** Off iOS both sheets are a panel along the bottom. `sheets.ios.tsx` has the system's own. */
function Panel({ open, onClose, onGone, children }: { open: boolean; onClose: () => void; onGone: () => void; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <Modal visible={open} transparent animationType="slide" onRequestClose={onClose} onDismiss={onGone}>
      <Pressable haptic={false} style={styles.back} onPress={onClose} accessibilityLabel="Close" />
      <View style={[styles.panel, { paddingBottom: insets.bottom + 16 }]}>{children}</View>
    </Modal>
  );
}

export function IngredientsSheet({ open, onClose, onGone, recipe, ticked, onTick, onCopy }: IngredientsSheetProps) {
  return (
    <Panel open={open} onClose={onClose} onGone={onGone}>
      <View style={styles.header}>
        <Text style={styles.title}>All Ingredients</Text>
        <DisplayMenu recipe={recipe} onCopy={onCopy} look="icon" />
      </View>
      <ScrollView style={styles.list}>
        {INGREDIENTS.map((item) => {
          const on = ticked.includes(item.id);
          const { quantity, name } = describe(item, recipe.scale, recipe.units);
          return (
            <Pressable
              key={item.id}
              onPress={() => onTick(item.id)}
              accessibilityRole="checkbox"
              accessibilityLabel={`${quantity} ${name}`}
              accessibilityState={{ checked: on }}
              style={styles.row}>
              <View style={[styles.box, on && { backgroundColor: recipe.color }]}>{on && <Icon sf="checkmark" ion="checkmark" size={16} color={cr.text} />}</View>
              <Text style={[styles.text, on && styles.done]}>
                <Text style={{ color: recipe.color }}>{quantity}</Text> {name}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>
    </Panel>
  );
}

export function TimerSheet({ open, onClose, onGone, seconds, onStart }: TimerSheetProps) {
  return (
    <Panel open={open} onClose={onClose} onGone={onGone}>
      <Keypad seconds={seconds} onClose={onClose} onStart={onStart} />
    </Panel>
  );
}

function Keypad({ seconds, onClose, onStart }: Omit<TimerSheetProps, 'open' | 'onGone'>) {
  const input = useTimerInput(seconds);
  return (
    <>
      <View style={styles.header}>
        <RoundButton sf="xmark" ion="close" label="Close" onPress={onClose} />
        <Text style={styles.heading}>Create Timer</Text>
        <RoundButton
          sf="checkmark"
          ion="checkmark"
          label="Start timer"
          tint={cr.blue}
          onPress={() => (input.seconds > 0 ? onStart(input.seconds) : onClose())}
        />
      </View>
      <View style={styles.display}>
        <Text style={styles.digits}>{input.display}</Text>
      </View>
      <Segments options={TIMER_UNITS} value={input.unit} onChange={input.setUnit} />
      {KEYS.map((row) => (
        <View key={row[0]} style={styles.keys}>
          {row.map((key, i) => {
            if (key === '') return <View key={i} style={styles.gap} />;
            const plus = key.startsWith('+');
            return (
              <Pressable
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key === 'delete' ? 'Delete' : plus ? `Add ${key.slice(1)} ${input.unit}` : key}
                onPress={() => (key === 'delete' ? input.remove() : plus ? input.add(Number(key)) : input.digit(Number(key)))}
                style={[styles.key, plus && styles.plus, key === 'delete' && styles.delete]}>
                {key === 'delete' ? (
                  <Icon sf="delete.left" ion="backspace-outline" size={24} color="#FF2D2F" />
                ) : (
                  <Text style={[styles.keyText, plus && styles.plusText]}>{key}</Text>
                )}
              </Pressable>
            );
          })}
        </View>
      ))}
    </>
  );
}

const styles = StyleSheet.create({
  back: { flex: 1 },
  panel: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: '#1D1D1F', borderTopLeftRadius: 34, borderTopRightRadius: 34, padding: 20 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  title: { color: cr.text, fontFamily: rounded, fontSize: 23, fontWeight: '600' },
  heading: { color: cr.text, fontFamily: rounded, fontSize: 17, fontWeight: '600' },
  list: { maxHeight: 420 },
  row: { height: 47, flexDirection: 'row', alignItems: 'center', gap: 12 },
  box: { width: 26, height: 26, borderRadius: 8, backgroundColor: 'rgba(255,255,255,0.09)', alignItems: 'center', justifyContent: 'center' },
  text: { color: cr.text, fontFamily: rounded, fontSize: 17 },
  done: { opacity: 0.4 },
  display: { height: 62, borderRadius: 24, backgroundColor: 'rgba(255,255,255,0.055)', alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  digits: { color: cr.text, fontFamily: rounded, fontSize: 40, fontWeight: '600', fontVariant: ['tabular-nums'] },
  keys: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 9 },
  gap: { width: 60 },
  key: { width: 60, height: 60, borderRadius: 30, backgroundColor: '#363636', alignItems: 'center', justifyContent: 'center' },
  plus: { backgroundColor: '#2C5044' },
  delete: { backgroundColor: '#4A2A2C' },
  keyText: { color: cr.text, fontFamily: rounded, fontSize: 25, fontWeight: '600' },
  plusText: { color: cr.green, fontSize: 17 },
});
