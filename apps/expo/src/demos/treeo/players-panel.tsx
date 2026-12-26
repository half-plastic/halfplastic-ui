import { LinearGradient } from 'expo-linear-gradient';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withDelay, withSpring, withTiming, type SharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { PressableScale } from '@/components/pressable-scale';

import { PAGE, players, type Player } from './data';
import { INNER, Panel, Placeholder } from './panel';
import { HOLD, LAUNCH } from './theme';
import { useStart } from './use-start';

const ROW = INNER.height / PAGE;
/** How far down a row waits before it comes up, and goes before it is gone. */
const DROP = 66;
const RISE = { mass: 1, stiffness: 300, damping: 34 } as const;

const MEDALS = [
  { colors: ['#FFC53A', '#EE9A1C'], ink: '#9A5A06' },
  { colors: ['#E4E4E4', '#C2C2C2'], ink: '#7C7C7C' },
  { colors: ['#F2924A', '#D9691F'], ink: '#8C3D0A' },
] as const;
const PLAIN = { colors: ['#4B4B4D', '#404042'], ink: '#D2D2D4' } as const;

/** One line of the board. `turn` counts up with every page; `leaving` takes the row out again. */
function Row({ player, place, slot, turn, leaving, onGone, onPress }: { player: Player; place: number; slot: number; turn: number; leaving: boolean; onGone: () => void; onPress: () => void }) {
  const y = useSharedValue(DROP);
  const shown = useSharedValue(0);

  useEffect(() => {
    y.set(DROP);
    shown.set(0);
    // The very first page comes up closer together than those that follow.
    const wait = slot * (turn === 0 ? 65 : 110);
    y.set(withDelay(wait, withSpring(0, RISE)));
    shown.set(withDelay(wait + 10, withTiming(1, { duration: 350, easing: Easing.linear })));
  }, [turn, slot, y, shown]);

  useEffect(() => {
    if (!leaving) return;
    // The bottom row goes first and makes room for the ones above.
    const wait = (PAGE - 1 - slot) * 62;
    shown.set(withDelay(wait + 170, withTiming(0, { duration: 165, easing: Easing.linear })));
    y.set(
      withDelay(
        wait,
        withTiming(DROP, { duration: 335, easing: Easing.in(Easing.quad) }, (done) => {
          if (done && slot === 0) scheduleOnRN(onGone);
        }),
      ),
    );
  }, [leaving, slot, y, shown, onGone]);

  const style = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ translateY: y.value }] }));
  const medal = MEDALS[place - 1] ?? PLAIN;
  return (
    <Animated.View style={[styles.slot, { top: slot * ROW }, style]}>
      <PressableScale onPress={onPress} accessibilityRole="button" accessibilityLabel={`Number ${place}, ${player.name}`} style={styles.row}>
        <LinearGradient colors={['#2B2B2D', '#262628']} style={StyleSheet.absoluteFill} />
        <LinearGradient colors={medal.colors} style={styles.medal}>
          <Text style={[styles.place, { color: medal.ink }]}>{place}</Text>
        </LinearGradient>
        <View style={styles.rule} />
        <Text style={styles.name} numberOfLines={1}>
          {player.name}
        </Text>
      </PressableScale>
    </Animated.View>
  );
}

/** The leaderboard, three at a time, turning a page every few seconds. */
export function PlayersPanel({ width, clock, onPick }: { width: number; clock: SharedValue<number>; onPick: (player: Player) => void }) {
  const [turn, setTurn] = useState(-1);
  const [leaving, setLeaving] = useState(false);

  useEffect(() => {
    if (turn >= 0) {
      const id = setTimeout(() => setLeaving(true), turn === 0 ? HOLD + 500 : HOLD - 500);
      return () => clearTimeout(id);
    }
  }, [turn]);
  // The clock says when the first page may come.
  const start = useCallback(() => setTurn(0), []);
  useStart(clock, LAUNCH.content, start);

  const next = useCallback(() => {
    setLeaving(false);
    setTurn((t) => t + 1);
  }, []);

  const first = turn < 0 ? 0 : (turn * PAGE) % players.length;
  return (
    <Panel title="TOP PLAYERS" width={width} fill={['#141414', '#202020']}>
      <Placeholder emoji="🎉" clock={clock} until={LAUNCH.content + 0.07} />
      {turn >= 0
        ? players.slice(first, first + PAGE).map((player, slot) => (
            <Row key={slot} player={player} place={first + slot + 1} slot={slot} turn={turn} leaving={leaving} onGone={next} onPress={() => onPick(player)} />
          ))
        : null}
    </Panel>
  );
}

const styles = StyleSheet.create({
  slot: { position: 'absolute', left: 0, right: 0, height: ROW },
  row: { height: ROW, flexDirection: 'row', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: '#1A1A1B', overflow: 'hidden' },
  medal: { marginLeft: 10, width: 21, height: 21, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  place: { fontSize: 14, lineHeight: 17, fontWeight: '800', fontVariant: ['tabular-nums'] },
  rule: { marginLeft: 9, marginRight: 10, width: 1, height: 22, backgroundColor: 'rgba(0,0,0,0.22)' },
  name: { flex: 1, paddingRight: 8, fontSize: 16, lineHeight: 20, fontWeight: '600', letterSpacing: -0.1, color: '#F1F1F2' },
});
