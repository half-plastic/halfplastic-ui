import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useState } from 'react';
import { ActionSheetIOS, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon, type IconProps } from '@/components/icon';
import { Glow, tap } from './bits';
import { Blobs } from './blobs';
import { LastCallArt } from './characters';
import { Chart } from './chart';
import { NOW, pastWeeks, type Entry } from './data';
import { LogSheet } from './log-sheet';
import { MaskedView } from './masked';
import { RollText } from './roll-text';
import { timeLabel } from './step-bedtime';
import { ax, clamp, remaining, smooth, themes, trim } from './theme';

const WHITE = ['#FFFFFF', '#FFFFFF'] as const;

/** Today at a glance, with the + that turns into the log sheet. */
export function Home({ theme: themeIndex, limit, bedtime, hint = false }: { theme: number; limit: number; bedtime: number; hint?: boolean }) {
  const { width: W } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const theme = themes[themeIndex];
  const [entries, setEntries] = useState<Entry[]>([]);
  /** 0 is this week; back from there. */
  const [week, setWeek] = useState(0);

  const total = entries.reduce((sum, e) => sum + e.mg, 0);
  const weeks = [...pastWeeks, [0, 0, 0, 0, 0, 0, total]];
  const values = weeks[weeks.length - 1 - week];
  const before = weeks[weeks.length - 2 - week];
  const mean = (list?: number[]) => (list ? Math.round(list.reduce((a, b) => a + b, 0) / 7) : 0);

  const left = Math.max(0, limit - total);
  const spent = limit > 0 ? clamp(total / limit, 0, 1) : 0;
  const atBed = remaining(total, (bedtime - NOW) / 60);
  // Six hours before bed, give or take how much there is to clear.
  const lastCall = timeLabel(bedtime - 270).toUpperCase();

  const more = () => {
    tap();
    if (process.env.EXPO_OS !== 'ios') return setEntries([]);
    ActionSheetIOS.showActionSheetWithOptions(
      { options: ['Cancel', 'Remove Last Entry', 'Clear Today'], cancelButtonIndex: 0, destructiveButtonIndex: 2, userInterfaceStyle: 'light' },
      (i) => {
        if (i === 1) setEntries((all) => all.slice(0, -1));
        if (i === 2) setEntries([]);
      },
    );
  };

  return (
    <View style={styles.root}>
      <Blobs scene={total > 0 ? 'homeLogged' : 'home'} width={W} />
      {/* The page goes out just above the two buttons, as if behind a lip. */}
      <MaskedView
        style={styles.fill}
        maskElement={
          <View style={styles.fill}>
            <View style={styles.solid} />
            <LinearGradient colors={['#000', 'transparent']} style={{ height: 24, marginBottom: insets.bottom + 38 }} />
          </View>
        }>
        <Animated.ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingTop: insets.top, paddingBottom: insets.bottom + 100 }}>
          <View style={styles.header}>
            <View style={styles.lastCall} accessible accessibilityLabel={`Last call ${lastCall}`}>
              <View style={styles.lastCallArt}>
                <LastCallArt />
              </View>
              <Text style={styles.lastCallTime}>{lastCall}</Text>
              <Text style={styles.lastCallNote}>Last Call</Text>
            </View>
            <RollText width={150} height={32} size={22.5} color={ax.ink}>
              {`${trim(total)} mg`}
            </RollText>
            <View style={styles.left}>
              <RollText width={90} height={16} size={12} weight="bold" color={ax.ink} align="trailing">
                {`${trim(left)} mg left`}
              </RollText>
              <Meter value={spent} color={theme.main} />
            </View>
          </View>

          <View style={styles.titleRow}>
            <Text style={styles.title}>Weekly Intake</Text>
            <Arrow back label="Earlier week" disabled={week >= pastWeeks.length} onPress={() => setWeek(week + 1)} />
            <Arrow label="Later week" disabled={week === 0} onPress={() => setWeek(week - 1)} />
          </View>
          <View style={styles.side}>
            <Chart values={values} width={W - 30} theme={theme} />
          </View>

          <View style={styles.stats}>
            <Stat sf="bolt" ion="flash-outline" label="Weekly Avg" value={`${mean(values)} mg`} />
            <Stat sf="calendar" ion="calendar-outline" label="Last Week Avg" value={`${mean(before)} mg`} />
            <Stat sf="drop.halffull" ion="water-outline" label="Today" value={entries.length === 1 ? '1 entry' : `${entries.length} entries`} />
            <Stat sf="bolt.badge.checkmark" ion="flash" label="In System" value={total > 0 ? `${(total * 0.99973).toFixed(2)} mg` : '0 mg'} />
          </View>

          <Text style={[styles.title, styles.forecastTitle]}>Sleep Forecast</Text>
          <Forecast value={clamp(atBed / 160, 0, 1)} width={W} />

          <View style={styles.entries}>
            <Text style={styles.entriesTitle}>{entries.length ? 'Today’s Entries' : 'Nothing yet today'}</Text>
            {entries.length === 0 ? <Text style={styles.entriesNote}>Tap + when you’ve had something.</Text> : null}
            {entries.map((e) => (
              <View key={e.id} style={styles.entry}>
                <Text style={styles.entryName}>{e.name}</Text>
                <Text style={styles.entryMg}>{trim(e.mg)} mg</Text>
              </View>
            ))}
          </View>
        </Animated.ScrollView>
      </MaskedView>

      <View style={[styles.more, { bottom: insets.bottom - 6 }]}>
        <Glow label="More" hot={WHITE} onPress={more} style={styles.moreButton}>
          <Icon sf="ellipsis" ion="ellipsis-horizontal" size={22} color="#17181B" weight="bold" />
        </Glow>
      </View>

      <LogSheet hint={hint} theme={theme} total={total} bedtime={bedtime} onLog={(name, mg) => setEntries((all) => [...all, { id: all.length + 1, name, mg }])} />
    </View>
  );
}

function Meter({ value, color }: { value: number; color: string }) {
  const at = useSharedValue(value);
  useEffect(() => {
    at.set(withSpring(value, smooth(620, 0.1)));
  }, [at, value]);
  const bar = useAnimatedStyle(() => ({ width: 66 * clamp(at.get(), 0, 1) }));
  return (
    <View style={styles.meter}>
      <Animated.View style={[styles.meterBar, { backgroundColor: color }, bar]} />
    </View>
  );
}

function Arrow({ back = false, label, disabled, onPress }: { back?: boolean; label: string; disabled: boolean; onPress: () => void }) {
  return (
    <Glow
      label={label}
      hot={WHITE}
      grow={1.08}
      disabled={disabled}
      onPress={() => {
        tap();
        onPress();
      }}
      style={styles.arrow}>
      <View style={{ opacity: disabled ? 0.35 : 1 }}>
        <Icon sf={back ? 'chevron.left' : 'chevron.right'} ion={back ? 'chevron-back' : 'chevron-forward'} size={13} color="#4B4A50" weight="bold" />
      </View>
    </Glow>
  );
}

function Stat({ sf, ion, label, value }: Pick<IconProps, 'sf' | 'ion'> & { label: string; value: string }) {
  return (
    <View style={styles.stat} accessible accessibilityLabel={`${label}: ${value}`}>
      <View style={styles.tile}>
        <Icon sf={sf} ion={ion} size={25} color="#AAA9B0" weight="medium" />
      </View>
      <View>
        <Text style={styles.statLabel}>{label}</Text>
        <RollText width={122} height={30} size={21.5} color={ax.ink} align="leading">
          {value}
        </RollText>
      </View>
    </View>
  );
}

/** Tonight, from sound asleep to staring at the ceiling. */
function Forecast({ value, width }: { value: number; width: number }) {
  const at = useSharedValue(value);
  useEffect(() => {
    at.set(withSpring(value, smooth(760, 0.14)));
  }, [at, value]);
  const track = width - 98;
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: clamp(at.get(), 0, 1) * (track - 14) }] }));
  // With caffeine about, the green middle gives way to orange.
  const loaded = useAnimatedStyle(() => ({ opacity: clamp(at.get() * 6, 0, 1) }));
  return (
    <View style={styles.forecast}>
      <Night good />
      <View style={[styles.track, { width: track }]}>
        <View style={styles.trackBar}>
          <LinearGradient colors={['#7B45EA', '#4F7CC4', '#2FB673', '#B0803A', '#F2480E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          <Animated.View style={[StyleSheet.absoluteFill, loaded]}>
            <LinearGradient colors={['#7B45EA', '#A854A8', '#E4682C', '#F25A18', '#F2400E']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={StyleSheet.absoluteFill} />
          </Animated.View>
        </View>
        <Animated.View style={[styles.knob, knob]}>
          <View style={styles.knobDot} />
        </Animated.View>
      </View>
      <Night />
    </View>
  );
}

function Night({ good = false }: { good?: boolean }) {
  return (
    <View style={[styles.night, { backgroundColor: good ? '#C7ACFA' : '#FFB493' }]}>
      <Icon sf="zzz" ion="moon" size={11} color="#fff" weight="bold" />
      <View style={[styles.badge, { backgroundColor: good ? ax.violet : ax.red }]}>
        <Icon sf={good ? 'plus' : 'minus'} ion={good ? 'add' : 'remove'} size={6} color="#fff" weight="black" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: ax.bg, overflow: 'hidden' },
  fill: { flex: 1 },
  solid: { flex: 1, backgroundColor: '#000' },
  side: { paddingHorizontal: 15 },
  header: { height: 40, alignItems: 'center', justifyContent: 'center' },
  lastCall: { position: 'absolute', left: 20, top: 6 },
  lastCallArt: { position: 'absolute', left: -9, top: -17, opacity: 0.85 },
  lastCallTime: { color: ax.ink, fontSize: 12, fontWeight: '800', letterSpacing: 0.4 },
  lastCallNote: { color: ax.ink, fontSize: 9.5, fontWeight: '700', letterSpacing: 0.4, marginTop: -1 },
  left: { position: 'absolute', right: 19, top: 6, alignItems: 'flex-end' },
  meter: { width: 66, height: 4, borderRadius: 2, marginTop: 5, backgroundColor: 'rgba(255,255,255,0.8)', overflow: 'hidden' },
  meterBar: { height: 4, borderRadius: 2 },
  titleRow: { marginTop: 45, marginBottom: 13, height: 33, paddingHorizontal: 15, flexDirection: 'row', alignItems: 'center', gap: 17 },
  title: { flex: 1, color: ax.soft, fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  arrow: {
    width: 42,
    height: 33,
    borderRadius: 16.5,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.95)',
    boxShadow: '0 6px 14px rgba(70,60,100,0.18)',
  },
  stats: { marginTop: 76, paddingHorizontal: 15, flexDirection: 'row', flexWrap: 'wrap', rowGap: 28 },
  stat: { width: '50%', flexDirection: 'row', alignItems: 'center', gap: 9 },
  tile: {
    width: 55,
    height: 55,
    borderRadius: 17,
    borderCurve: 'continuous',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(253,252,255,0.94)',
    boxShadow: '0 7px 18px rgba(70,60,110,0.22)',
  },
  statLabel: { color: ax.soft, fontSize: 16.5, fontWeight: '500', letterSpacing: -0.3 },
  forecastTitle: { marginTop: 62, marginLeft: 15 },
  forecast: { marginTop: 14, paddingHorizontal: 15, height: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  night: { width: 19, height: 19, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  badge: { position: 'absolute', right: -4, bottom: -3, width: 10, height: 10, borderRadius: 5, alignItems: 'center', justifyContent: 'center' },
  track: { height: 14, justifyContent: 'center' },
  trackBar: { height: 8, borderRadius: 4, overflow: 'hidden' },
  knob: { position: 'absolute', left: 0, width: 14, height: 14, borderRadius: 7, alignItems: 'center', justifyContent: 'center', backgroundColor: '#F6F4FB' },
  knobDot: { width: 8, height: 8, borderRadius: 4, backgroundColor: '#8A49C9' },
  entries: { marginTop: 24, marginHorizontal: 15, padding: 18, borderRadius: 26, borderCurve: 'continuous', backgroundColor: 'rgba(253,252,255,0.8)' },
  entriesTitle: { color: ax.ink, fontSize: 17, fontWeight: '600', letterSpacing: -0.3 },
  entriesNote: { color: ax.soft, fontSize: 15, fontWeight: '500', marginTop: 6 },
  entry: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 12 },
  entryName: { color: ax.soft, fontSize: 16, fontWeight: '500' },
  entryMg: { color: ax.ink, fontSize: 16, fontWeight: '600' },
  more: { position: 'absolute', left: 28 },
  moreButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(222,221,228,0.95)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.9)',
    boxShadow: '0 6px 18px rgba(70,60,100,0.12)',
  },
});
