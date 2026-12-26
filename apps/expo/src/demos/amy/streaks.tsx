import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { monthOf } from './days';
import { MaskedView } from './masked';
import { am, lift } from './theme';

const BADGES = [
  { name: 'Ellie (Day 1)', days: 1, art: require('@/assets/amy/badge-ellie.webp') },
  { name: 'Luna (Day 3)', days: 3 },
  { name: 'Amy (Day 7)', days: 7 },
  { name: 'Ollie & Lily', days: 14 },
  { name: 'Toby (Day 30)', days: 30 },
  { name: 'Love & Lee', days: 45 },
  { name: 'Yuki (Day 60)', days: 60 },
];

/** Half the width of the band round the big number, and the places round a circle a copy of it is put to make one. */
const BAND = 12;
const AROUND = Array.from({ length: 28 }, (_, i) => {
  const a = (i / 28) * 2 * Math.PI;
  return { left: Math.cos(a) * BAND, top: Math.sin(a) * BAND };
});

/** The big number: white, in a thick band that runs from red to amber. */
function BigNumber({ value }: { value: number }) {
  return (
    <View style={styles.number} accessible accessibilityLabel={String(value)}>
      <MaskedView
        style={StyleSheet.absoluteFill}
        maskElement={
          <View style={StyleSheet.absoluteFill}>
            {AROUND.map((at, i) => (
              <Text key={i} style={[styles.digits, at]}>
                {value}
              </Text>
            ))}
            <Text style={styles.digits}>{value}</Text>
          </View>
        }>
        <LinearGradient
          colors={['#FF3B33', '#FF6A2B', '#FFB515']}
          start={{ x: 0.26, y: 0.4 }}
          end={{ x: 0.74, y: 0.6 }}
          style={StyleSheet.absoluteFill}
        />
      </MaskedView>
      <Text style={[styles.digits, styles.white]}>{value}</Text>
    </View>
  );
}

function Calendar({ logged }: { logged: boolean }) {
  const [now] = useState(() => new Date());
  const [by, setBy] = useState(0);
  const month = monthOf(now, by);
  const today = now.getDate();
  return (
    <View style={[styles.card, styles.calendar, lift]}>
      <View style={styles.monthRow}>
        <Pressable onPress={() => setBy(by - 1)} accessibilityRole="button" accessibilityLabel="Month before" style={styles.monthArrow}>
          <Icon sf="chevron.left" ion="chevron-back" size={14.5} color={am.ink} weight="semibold" />
        </Pressable>
        <Text style={styles.month}>{month.name}</Text>
        <Pressable onPress={() => setBy(by + 1)} accessibilityRole="button" accessibilityLabel="Month after" style={styles.monthArrow}>
          <Icon sf="chevron.right" ion="chevron-forward" size={14.5} color={am.ink} weight="semibold" />
        </Pressable>
      </View>
      <View style={styles.weekdays}>
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((letter, i) => (
          <Text key={i} style={styles.weekday}>
            {letter}
          </Text>
        ))}
      </View>
      {month.rows.map((row, r) => (
        <View key={r} style={styles.dates}>
          {row.map((day, i) => {
            if (!day) return <View key={i} style={styles.slot} />;
            const past = by < 0 || (by === 0 && day <= today);
            const isToday = by === 0 && day === today;
            const full = isToday && logged;
            return (
              <View key={i} style={styles.slot}>
                <View style={[styles.date, past && styles.past, full && styles.full]}>
                  <Text style={[styles.dateText, !past && styles.ahead, isToday && styles.todayText, full && styles.fullText]}>{day}</Text>
                </View>
                {isToday ? <View style={styles.today} /> : null}
              </View>
            );
          })}
        </View>
      ))}
    </View>
  );
}

/** Days in a row, the month, and the cats they unlock. */
export function Streaks({ streak }: { streak: number }) {
  const { width } = useWindowDimensions();
  const badge = (width - 32 - 16.4) / 2;
  const art = badge - 2 * (170.6 - 119.5) / 2;
  return (
    <View>
      <View style={styles.hero}>
        <Image source={require('@/assets/amy/flame-glow.webp')} style={styles.glow} contentFit="contain" />
        <BigNumber value={streak} />
        <Text style={styles.inARow}>{streak === 1 ? 'day logged in a row' : 'days logged in a row'}</Text>
        <View style={styles.highest}>
          <Text style={styles.highestText}>Highest Streak</Text>
          <Icon sf="star.fill" ion="star" size={14.5} color="#FFC400" />
          <Text style={styles.highestText}>{streak}</Text>
        </View>
      </View>

      <Calendar logged={streak > 0} />

      <Pressable accessibilityRole="button" style={({ pressed }) => [styles.card, styles.repairs, lift, pressed && styles.pressed]}>
        <Text style={styles.barrier}>🚧</Text>
        <Text style={styles.repairsText}>3 repairs available</Text>
        <Icon sf="chevron.right" ion="chevron-forward" size={13.5} color="rgba(60,60,67,0.35)" weight="semibold" />
      </Pressable>

      <Text style={styles.heading}>Your Cat Badges</Text>
      <View style={styles.badges}>
        {BADGES.map(({ name, days, art: picture }) => {
          const have = Math.min(streak, days);
          return (
            <View key={name} style={[styles.badge, lift, { width: badge }]} accessible accessibilityLabel={`${name}, ${have} of ${days} days`}>
              <View style={[styles.art, { width: art, height: art }]}>
                {picture && have >= days ? (
                  <Image source={picture} style={StyleSheet.absoluteFill} />
                ) : (
                  <Icon sf="lock.fill" ion="lock-closed" size={84} color="#FFFFFF" />
                )}
              </View>
              <Text style={styles.badgeName}>{name}</Text>
              <Text style={styles.badgeDays}>
                {have}/{days} {days === 1 ? 'day' : 'days'}
              </Text>
              <View style={[styles.progress, { width: badge - 39.5 }]}>
                <LinearGradient colors={['#FF4B33', '#FFB71E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ width: `${(have / days) * 100}%`, height: '100%' }} />
              </View>
            </View>
          );
        })}
        <View style={[styles.badge, lift, { width: badge }]}>
          <View style={[styles.art, { width: art, height: art }]}>
            <Text style={styles.crystal}>🔮</Text>
          </View>
          <Text style={styles.badgeName}>More Coming{'\n'}Soon</Text>
          <Text style={styles.badgeDays}>Stay tuned!</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: { height: 242, alignItems: 'center' },
  glow: { position: 'absolute', top: 11, width: 132, height: 172 },
  number: { position: 'absolute', top: 97.7 - 65, width: 150, height: 130 },
  digits: { position: 'absolute', left: 0, top: 0, width: 150, lineHeight: 130, textAlign: 'center', color: '#000', fontSize: 84, fontWeight: '800', fontFamily: 'ui-rounded' },
  white: { color: '#FFFFFF' },
  inARow: { position: 'absolute', top: 154, color: am.soft, fontSize: 19.5, lineHeight: 26, fontWeight: '500' },
  highest: { position: 'absolute', top: 188, flexDirection: 'row', alignItems: 'center', gap: 5 },
  highestText: { color: am.soft, fontSize: 14, lineHeight: 19, fontWeight: '500' },
  card: { marginHorizontal: 16, borderRadius: 20, borderCurve: 'continuous', backgroundColor: am.card },
  calendar: { paddingHorizontal: 11.7, paddingTop: 16, paddingBottom: 13 },
  monthRow: { height: 32, marginHorizontal: 8, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  month: { color: am.ink, fontSize: 18.2, fontWeight: '600', letterSpacing: -0.2 },
  monthArrow: { width: 32, height: 32, borderRadius: 16, backgroundColor: 'rgba(120,110,120,0.11)', alignItems: 'center', justifyContent: 'center' },
  weekdays: { flexDirection: 'row', height: 37, alignItems: 'center' },
  weekday: { flex: 1, textAlign: 'center', color: am.soft, fontSize: 11.5, fontWeight: '500' },
  dates: { flexDirection: 'row', height: 44, alignItems: 'center' },
  slot: { flex: 1, height: 44, alignItems: 'center', justifyContent: 'center' },
  date: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  past: { borderWidth: 1.5, borderColor: 'rgba(60,50,65,0.18)' },
  full: { width: 29, height: 29, borderWidth: 0, backgroundColor: '#00C840' },
  today: { position: 'absolute', width: 36, height: 36, borderRadius: 18, borderWidth: 2, borderColor: am.blue },
  dateText: { color: am.ink, fontSize: 13, fontWeight: '500' },
  ahead: { color: am.soft, fontWeight: '400' },
  todayText: { color: am.blue },
  fullText: { color: '#FFFFFF' },
  repairs: { marginTop: 24.5, height: 55.6, paddingLeft: 16, paddingRight: 18, flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.6 },
  barrier: { width: 33, fontSize: 21 },
  repairsText: { flex: 1, color: am.ink, fontSize: 17.2, fontWeight: '500' },
  heading: { marginLeft: 16, marginTop: 24, marginBottom: 11, color: am.ink, fontSize: 19.7, lineHeight: 25, fontWeight: '600' },
  badges: { marginHorizontal: 16, flexDirection: 'row', flexWrap: 'wrap', columnGap: 16.4, rowGap: 16.7 },
  badge: { height: 240, paddingTop: 20, alignItems: 'center', borderRadius: 20, borderCurve: 'continuous', backgroundColor: am.card },
  art: { borderRadius: 26, borderCurve: 'continuous', overflow: 'hidden', backgroundColor: '#E7E4E8', alignItems: 'center', justifyContent: 'center' },
  badgeName: { marginTop: 11.5, color: am.ink, fontSize: 15.8, lineHeight: 20, fontWeight: '600', textAlign: 'center' },
  badgeDays: { marginTop: 10, color: am.soft, fontSize: 14.1, lineHeight: 18 },
  progress: { marginTop: 10, height: 8, borderRadius: 4, overflow: 'hidden', backgroundColor: 'rgba(60,55,65,0.14)' },
  crystal: { fontSize: 60, lineHeight: 72 },
});
