import Ionicons from '@expo/vector-icons/Ionicons';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { FACES } from '../faces';
import { cf, co } from '../theme';
import { CITIES, PERSON, type City, type Tally } from './data';
import { Overlap } from './intro';
import { PAGE } from './layout';
import { grey, lift, wide } from './type';

/** Everywhere, or one city at a time. */
export function CityChips({ city, onCity }: { city: City; onCity: (c: City) => void }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.chips} contentContainerStyle={styles.chipRow}>
      {CITIES.map((c) => {
        const on = c === city;
        return (
          <Pressable
            key={c}
            onPress={() => onCity(c)}
            accessibilityRole="button"
            accessibilityState={{ selected: on }}
            accessibilityLabel={c === 'all' ? 'All cities' : c}
            style={({ pressed }) => [styles.chip, lift.low, on && styles.on, pressed && styles.pressed]}>
            {c === 'all' ? <Icon sf="globe" ion="globe-outline" size={18} color={on ? co.paper : grey.mid} weight="semibold" /> : null}
            <Text style={[styles.chipText, on && { color: co.paper }]} allowFontScaling={false}>
              {c}
            </Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
}

/** What the person has collected there, in numbers. */
export function Tallies({ tally }: { tally: Tally }) {
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.tallies} contentContainerStyle={styles.tallyRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={`${tally.common} in common`} style={({ pressed }) => [styles.card, styles.common, pressed && styles.pressed]}>
        <Overlap photos={[FACES.me, PERSON.face]} width={34} height={47} step={30} gap={1.4} />
        <Number ion="location" n={tally.common} what="in common" raised />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${tally.all} places`} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <Number sf="globe" ion="globe-outline" n={tally.all} what="all places" />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${tally.want} to try`} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <Number sf="bookmark" ion="bookmark-outline" n={tally.want} what="want to try" />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={`${tally.loved} favorites`} style={({ pressed }) => [styles.card, pressed && styles.pressed]}>
        <Number sf="star" ion="star-outline" n={tally.loved} what="favorites" />
      </Pressable>
    </ScrollView>
  );
}

type NumberProps = { /** Without one it is the Ionicon everywhere: SF Symbols has no pin of this shape. */
  sf?: 'globe' | 'bookmark' | 'star';
  ion: 'globe-outline' | 'bookmark-outline' | 'star-outline' | 'location'; n: number; what: string; raised?: boolean };

function Number({ sf, ion, n, what, raised }: NumberProps) {
  return (
    <View style={[styles.number, raised && styles.raised]}>
      <View style={styles.top}>
        {sf ? <Icon sf={sf} ion={ion} size={14.5} color="#232125" weight="medium" /> : <Ionicons name={ion} size={15.5} color="#232125" />}
        <Text style={styles.n} allowFontScaling={false}>
          {n}
        </Text>
      </View>
      <Text style={styles.under} allowFontScaling={false}>
        {what}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  // Room inside for the shadows, taken back outside.
  chips: { height: 53, marginVertical: -8 },
  chipRow: { paddingHorizontal: PAGE.side, paddingVertical: 8, gap: 9 },
  chip: { height: 37, borderRadius: 18.5, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 5, backgroundColor: '#FDFCFE' },
  on: { backgroundColor: '#141316' },
  chipText: { ...wide(17.8, '#98969C'), lineHeight: 24 },
  tallies: { height: 59 },
  tallyRow: { paddingHorizontal: PAGE.side, gap: 8.5 },
  card: { height: 55, minWidth: 88, paddingHorizontal: 12, borderRadius: 15, borderCurve: 'continuous', backgroundColor: 'rgba(253,251,255,0.82)', alignItems: 'center', justifyContent: 'center' },
  common: { height: 59, flexDirection: 'row', gap: 10, paddingLeft: 10.5, paddingRight: 11 },
  number: { alignItems: 'center' },
  // The first card is taller, and its words line up with the rest.
  raised: { marginBottom: 4 },
  top: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  n: { ...wide(16.3, '#1B191D'), lineHeight: 21 },
  under: { marginTop: 1, fontFamily: cf.text, fontSize: 13, letterSpacing: -0.38, lineHeight: 17, color: grey.soft },
  pressed: { opacity: 0.6 },
});
