import { memo } from 'react';
import { StyleSheet, View } from 'react-native';

import { Icon, type IconProps } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { T } from './bits';
import { GUEST_KINDS, type GuestKind, type Guests } from './data';
import { ab, at } from './theme';

/** The inside of the third card: who is coming, one more or one less at a time. */
export const Who = memo(function Who({ width, height, guests, onGuests }: { width: number; height: number; guests: Guests; onGuests: (kind: GuestKind, by: 1 | -1) => void }) {
  // A short phone has less room for each.
  const row = Math.min(74, (height - 66) / GUEST_KINDS.length);
  return (
    <View style={{ width }}>
      <T size={26} weight="bold" line={32} accessibilityRole="header" style={styles.title}>
        Who’s coming?
      </T>
      {GUEST_KINDS.map((kind, i) => {
        const n = guests[kind.id];
        // Somebody has to look after the others.
        const least = kind.id === 'adults' && guests.children + guests.infants + guests.pets > 0 ? 1 : 0;
        const most = kind.id === 'adults' || kind.id === 'children' ? Math.min(kind.max, n + 16 - guests.adults - guests.children) : kind.max;
        return (
          <View key={kind.id} style={[styles.row, { height: row }, i > 0 && styles.ruled]}>
            <View style={styles.text}>
              <T size={16} weight="medium" line={20}>
                {kind.name}
              </T>
              <T size={14} line={18} color={ab.soft}>
                {kind.note}
              </T>
            </View>
            <Step sf="minus" ion="remove" label={`One fewer: ${kind.name}`} off={n <= least} onPress={() => onGuests(kind.id, -1)} />
            <T size={16} style={styles.count} accessibilityLabel={`${n} ${kind.name}`}>
              {n}
            </T>
            <Step sf="plus" ion="add" label={`One more: ${kind.name}`} off={n >= most} onPress={() => onGuests(kind.id, 1)} />
          </View>
        );
      })}
    </View>
  );
});

function Step({ label, off, onPress, ...icon }: Pick<IconProps, 'sf' | 'ion'> & { label: string; off: boolean; onPress: () => void }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={off}
      hitSlop={8}
      style={[styles.step, off && styles.off]}
      accessibilityRole="button"
      accessibilityState={{ disabled: off }}
      accessibilityLabel={label}>
      <Icon {...icon} size={13} weight="medium" color={off ? '#D6D6D6' : ab.soft} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  title: { marginLeft: at.cardPad + 1, marginTop: 21.5, marginBottom: 6 },
  row: { flexDirection: 'row', alignItems: 'center', marginHorizontal: at.cardPad },
  ruled: { borderTopWidth: 1, borderTopColor: ab.hair },
  text: { flex: 1, gap: 2 },
  count: { width: 44, textAlign: 'center' },
  step: { width: 32, height: 32, borderRadius: 16, borderWidth: 1, borderColor: ab.faint, alignItems: 'center', justifyContent: 'center' },
  off: { borderColor: ab.hair },
});
