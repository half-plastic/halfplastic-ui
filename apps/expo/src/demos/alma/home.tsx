import { StyleSheet, Text, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import { al, HOURS, MACROS } from './theme';

/** The day view the action button lives on: a date, four empty rings, and the hours. */
export function Home({ top }: { top: number }) {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
      <View style={[styles.date, { top: top + 61 }]}>
        <Pressable accessibilityRole="button" accessibilityLabel="Previous day" hitSlop={12}>
          <Icon sf="chevron.left" ion="chevron-back" size={10} color={al.ink} weight="bold" />
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Choose a day" hitSlop={8}>
          <Text style={styles.dateText}>Today, Feb 4</Text>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Next day" hitSlop={12}>
          <Icon sf="chevron.right" ion="chevron-forward" size={10} color="#C4C4C4" weight="bold" />
        </Pressable>
      </View>

      <View style={[styles.macros, { top: top + 100 }]}>
        {MACROS.map((m, i) => (
          <View key={i} style={styles.macro}>
            <View style={[styles.ring, { backgroundColor: m.color }]} />
            <Text style={styles.macroText}>{m.label}</Text>
          </View>
        ))}
      </View>

      <View style={[styles.hours, { top: top + 178 }]}>
        {HOURS.map((h) => (
          <View key={h} style={styles.hour}>
            <View style={[styles.dots, styles.dotsLeft]} />
            <Text style={styles.hourText}>{h}</Text>
            <View style={styles.dots} />
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  date: {
    position: 'absolute',
    alignSelf: 'center',
    width: 152,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(0,0,0,0.045)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 9,
  },
  dateText: {
    color: al.ink,
    fontSize: 13,
    fontWeight: '500',
  },
  macros: {
    position: 'absolute',
    alignSelf: 'center',
    flexDirection: 'row',
    gap: 18.5,
  },
  macro: {
    alignItems: 'center',
    gap: 9,
  },
  ring: {
    width: 40,
    height: 40,
    borderRadius: 20,
  },
  macroText: {
    color: al.ink,
    fontSize: 9.5,
    fontWeight: '600',
  },
  hours: {
    position: 'absolute',
    left: 0,
    right: 0,
  },
  hour: {
    height: 33.25,
    flexDirection: 'row',
    alignItems: 'center',
  },
  hourText: {
    width: 36,
    marginLeft: 6,
    color: '#A9A9A9',
    fontSize: 7.5,
    fontWeight: '500',
  },
  dots: {
    flex: 1,
    height: 1,
    borderTopWidth: 1,
    borderStyle: 'dotted',
    borderColor: '#D9D4D2',
  },
  dotsLeft: {
    flex: 0,
    width: 20,
    marginLeft: 3,
  },
});
