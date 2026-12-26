import { StatusBar } from 'expo-status-bar';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, useWindowDimensions, View, type ScrollViewInstance } from 'react-native';
import { Easing, useDerivedValue, useSharedValue, withDelay, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Composer } from './composer';
import { conversation, replyTo, type Turn } from './data';
import { Orb } from './orb';
import { gv, metrics, SWELL, TRAVEL } from './theme';
import { Transcript } from './transcript';
import { useKeyboardMotion } from './use-keyboard-motion';

/**
 * ChatGPT's voice mode. The orb is either the whole screen or a bead resting
 * on the composer with the transcript behind it. Tap it to go from one to the
 * other, or take hold of it and throw it there.
 */
export function ChatGPTVoiceScreen() {
  const { height: H } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const keyboard = useKeyboardMotion();
  const scroller = useRef<ScrollViewInstance>(null);

  const [big, setBig] = useState(true);
  const [voice, setVoice] = useState(true);
  const [turns, setTurns] = useState<Turn[]>(conversation);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => {
    const t = timers.current;
    return () => t.forEach(clearTimeout);
  }, []);

  const isBig = useSharedValue(true);
  const place = useSharedValue(1);
  const swell = useSharedValue(1);
  const alive = useSharedValue(1);
  const shown = useSharedValue(0);

  const headerBottom = insets.top + metrics.header;
  const composerTop = useDerivedValue(
    () => H - metrics.field - Math.max(insets.bottom + metrics.overHome, keyboard.height.get() + metrics.overKeyboard),
  );

  const go = (next: boolean) => {
    setBig(next);
    isBig.set(next);
    place.set(withSpring(next ? 1 : 0, TRAVEL));
    swell.set(withSpring(next ? 1 : 0, SWELL));
    // The words hold until the orb is most of the way there, either way.
    shown.set(withDelay(next ? 90 : 110, withTiming(next ? 0 : 1, { duration: 190, easing: Easing.inOut(Easing.quad) })));
  };

  const speak = (on: boolean) => {
    setVoice(on);
    alive.set(withSpring(on ? 1 : 0, { ...TRAVEL, overshootClamping: true }));
    // Without the orb there is only the transcript to look at.
    if (on !== big) go(on);
  };

  const send = (ask: string) => {
    const id = `sent-${turns.length}`;
    setTurns((all) => [...all, { id, ask }]);
    if (big) go(false);
    timers.current.push(
      setTimeout(() => {
        setTurns((all) => all.map((t) => (t.id === id ? { ...t, reply: replyTo(all.length) } : t)));
      }, 800),
    );
  };

  const listHeight = H - headerBottom;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <View style={[styles.list, { top: headerBottom, height: listHeight }]}>
        <Transcript
          turns={turns}
          shown={shown}
          interactive={!big}
          scroller={scroller}
          height={listHeight}
          paddingBottom={insets.bottom + metrics.field + metrics.overHome + 20}
        />
      </View>
      <View style={[styles.header, { height: headerBottom }]}>
        <Text style={styles.title}>
          ChatGPT <Text style={styles.mode}>Voice</Text>
        </Text>
      </View>
      <Orb
        place={place}
        swell={swell}
        alive={alive}
        composerTop={composerTop}
        headerBottom={headerBottom}
        big={isBig}
        onToggle={() => go(!big)}
      />
      <Composer top={composerTop} height={H} voice={voice} onSend={send} onVoice={speak} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: gv.bg, overflow: 'hidden' },
  list: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  header: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    justifyContent: 'flex-end',
    paddingHorizontal: 24,
    paddingBottom: 12,
    backgroundColor: gv.bg,
    borderBottomWidth: 1,
    borderColor: gv.line,
  },
  title: { color: gv.text, fontSize: 17, fontWeight: '600', letterSpacing: -0.3 },
  mode: { color: gv.secondary, fontWeight: '400' },
});
