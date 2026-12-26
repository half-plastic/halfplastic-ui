import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState } from 'react';
import { StyleSheet, useWindowDimensions, View, type TextInputInstance } from 'react-native';
import { cancelAnimation, Easing, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { answerTo, type Chat, type Turn } from './data';
import { History } from './history';
import { Meetings } from './meetings';
import { Pane } from './pane';
import { colors, fontFiles, GREETING, PANE } from './theme';

/**
 * A list of meetings, and a pane of frosted glass that slides up over it to be
 * asked things (`pane.tsx`). The pane's place is one shared value, `y`; button,
 * finger and springs all move that, so it can be caught or turned round anywhere.
 */
export function GranolaFrostyScreen() {
  const { height } = useWindowDimensions();
  const [loaded] = useFonts(fontFiles);
  // A blur laid out while the screen is still being pushed sticks at full strength.
  const [settled, setSettled] = useState(false);
  const [open, setOpen] = useState(false);
  const [history, setHistory] = useState(false);
  const [turns, setTurns] = useState<Turn[]>([]);
  const input = useRef<TextInputInstance>(null);
  const y = useSharedValue(height + 1);
  const greeting = useSharedValue(0);
  const leaving = useSharedValue(false);

  useEffect(() => {
    const id = setTimeout(() => setSettled(true), 650);
    return () => clearTimeout(id);
  }, []);

  const stay = useCallback(() => {
    setOpen(true);
    input.current?.focus();
  }, []);
  const ask = () => {
    setSettled(true);
    stay();
    leaving.set(false);
    y.set(withSpring(0, PANE));
    if (greeting.get() < 0.01) {
      greeting.set(withDelay(GREETING.delay, withTiming(1, { duration: GREETING.duration, easing: Easing.inOut(Easing.quad) })));
    }
  };

  // Gone for good: the next question starts on a clean pane.
  const away = useCallback(() => setTurns([]), []);
  const letGo = useCallback(() => {
    setOpen(false);
    input.current?.blur();
  }, []);
  const drop = (down: boolean, velocity: number) => {
    'worklet';
    if (!down) {
      // Caught on its way out: the keyboard has to come back too.
      if (leaving.get()) scheduleOnRN(stay);
      leaving.set(false);
      y.set(withSpring(0, { ...PANE, velocity }));
      return;
    }
    leaving.set(true);
    scheduleOnRN(letGo);
    y.set(
      withSpring(height + 1, { ...PANE, velocity }, (landed) => {
        'worklet';
        if (!landed) return;
        cancelAnimation(greeting);
        greeting.set(0);
        scheduleOnRN(away);
      }),
    );
  };

  const send = (text: string) => setTurns((t) => [...t, { from: 'me', text }, { from: 'granola', text: answerTo(text) }]);
  // iOS takes the keyboard down as the sheet comes up and brings it back as the sheet goes, so nothing here does.
  const closeHistory = () => setHistory(false);
  const pick = (chat: Chat) => {
    setTurns(chat.turns.map((t) => ({ ...t, old: true })));
    closeHistory();
  };

  if (!loaded) return <View style={styles.root} />;
  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={StyleSheet.absoluteFill} accessibilityElementsHidden={open} importantForAccessibility={open ? 'no-hide-descendants' : 'auto'}>
        <Meetings ready={settled} onAsk={ask} />
      </View>
      <Pane
        y={y}
        greeting={greeting}
        ready={settled}
        open={open}
        turns={turns}
        input={input}
        onSend={send}
        onClose={() => drop(true, 0)}
        onHistory={() => setHistory(true)}
        onDrop={drop}
      />
      <History open={history} warm={settled && !open} onClose={closeHistory} onPick={pick} />
    </View>
  );
}

const styles = StyleSheet.create({ root: { flex: 1, backgroundColor: colors.page, overflow: 'hidden' } });
