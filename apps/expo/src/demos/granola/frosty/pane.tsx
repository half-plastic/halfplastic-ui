import { BlurView } from 'expo-blur';
import { useEffect, useMemo, useState, type RefObject } from 'react';
import { AppState, StyleSheet, Text, useWindowDimensions, View, type TextInputInstance } from 'react-native';
import { GestureDetector, usePanGesture } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue, type SharedValue } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { RoundButton } from './bits';
import { Composer } from './composer';
import { ME, type Turn } from './data';
import { useKeyboard } from './keyboard';
import { Thread } from './thread';
import { colors, fonts, metrics } from './theme';

/** Let go below this, or faster than this, and it goes down. */
const DROP = 150;
const FLICK = 600;

/**
 * How strong the blur is. expo-blur holds a paused animation at this point, and
 * anything that runs it to its end (a push, the app going to the background)
 * leaves the blur at full strength. A new number makes it start over, hence the
 * tenth less while the pane is away, and the hair's breadth each time the app
 * comes back: both set it right.
 */
const FROST = 40;

type Props = {
  /** How far down it is: 0 when it covers the list, the screen's height when it is away. */
  y: SharedValue<number>;
  greeting: SharedValue<number>;
  ready: boolean;
  open: boolean;
  turns: Turn[];
  input: RefObject<TextInputInstance | null>;
  onSend: (text: string) => void;
  onClose: () => void;
  onHistory: () => void;
  /** The finger let go: up again, or down and away. */
  onDrop: (down: boolean, velocity: number) => void;
};

/**
 * The frost. It is one pane the size of the screen with a blur of constant
 * strength, and it moves: what is under it is frosted, what it hasn't reached
 * yet is sharp. Everything you ask with is mounted on it. Inside, the composer
 * stands on the keyboard, so on the way in the two moves add up.
 */
export function Pane({ y, greeting, ready, open, turns, input, onSend, onClose, onHistory, onDrop }: Props) {
  const insets = useSafeAreaInsets();
  const { height } = useWindowDimensions();
  const keyboard = useKeyboard();
  const [composerH, setComposerH] = useState(152);
  const [woken, setWoken] = useState(0);
  useEffect(() => {
    const back = AppState.addEventListener('change', (state) => state === 'active' && setWoken((n) => n + 1));
    return () => back.remove();
  }, []);
  const chatting = turns.length > 0;
  const held = useSharedValue(0);
  const caught = useSharedValue(false);

  const pan = usePanGesture({
    activeOffsetY: [-8, 8],
    failOffsetX: [-14, 14],
    // An answer scrolls, so then only the top of the pane is a handle.
    hitSlop: useMemo(() => (chatting ? { top: 0, height: insets.top + 60 } : undefined), [chatting, insets.top]),
    onActivate: (e) => {
      'worklet';
      // Taken from wherever it is, on its way up or down too.
      held.set(y.get() - e.translationY);
      caught.set(y.get() > 1);
    },
    onUpdate: (e) => {
      'worklet';
      y.set(Math.max(0, held.get() + e.translationY));
    },
    onDeactivate: (e) => {
      'worklet';
      const far = y.get() > (caught.get() ? height / 2 : DROP);
      onDrop(e.velocityY > FLICK || (far && e.velocityY > -FLICK), e.velocityY);
    },
  });

  const moved = useAnimatedStyle(() => ({ transform: [{ translateY: y.get() }] }));
  const rest = insets.bottom + metrics.foot;
  /** How far the composer has come from its rest above the home indicator to the top of the keys. */
  const risen = useDerivedValue(() => {
    const full = keyboard.full.get();
    return (full + metrics.gap - rest) * Math.min(1, keyboard.height.get() / full);
  });
  const lift = useAnimatedStyle(() => ({ transform: [{ translateY: -risen.get() }] }));
  const room = useAnimatedStyle(() => ({ bottom: rest + composerH + risen.get() }));
  const faded = useAnimatedStyle(() => ({ opacity: greeting.get() }));
  const top = insets.top;

  return (
    <Animated.View style={[StyleSheet.absoluteFill, moved]} accessibilityElementsHidden={!open} accessibilityViewIsModal={open}>
      <GestureDetector gesture={pan}>
        <View style={StyleSheet.absoluteFill} collapsable={false}>
          {ready ? <BlurView intensity={FROST - (open ? 0 : 0.1) - (woken % 2) * 0.05} tint="light" style={StyleSheet.absoluteFill} /> : null}
          <View style={[StyleSheet.absoluteFill, styles.milk]} />
          <View style={[styles.handle, { top: top + 5 }]} />
          {chatting ? (
            <Animated.View style={[styles.thread, { top: top + 56 }, room]}>
              <Thread turns={turns} />
            </Animated.View>
          ) : (
            <Animated.View pointerEvents="none" style={[styles.greeting, { top: top + 145 }, faded]}>
              <Text style={styles.hello} numberOfLines={1} adjustsFontSizeToFit accessibilityRole="header">
                {`Hi ${ME.first}, ask anything`}
              </Text>
            </Animated.View>
          )}
          <Animated.View
            onLayout={(e) => setComposerH(e.nativeEvent.layout.height)}
            style={[styles.composer, { bottom: rest }, lift]}>
            <Composer input={input} suggestions={!chatting} onSend={onSend} />
          </Animated.View>
          <RoundButton sf="xmark" ion="close" label="Close" icon={21} onPress={onClose} style={[styles.close, { top }]} />
          <RoundButton sf="clock.arrow.circlepath" ion="time-outline" label="Chat history" icon={23} onPress={onHistory} style={[styles.history, { top }]} />
        </View>
      </GestureDetector>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  milk: { backgroundColor: colors.milk },
  handle: { position: 'absolute', alignSelf: 'center', width: 43, height: 5, borderRadius: 2.5, backgroundColor: colors.handle },
  greeting: { position: 'absolute', left: 24, right: 24, alignItems: 'center' },
  hello: { fontFamily: fonts.serif, fontSize: 29, lineHeight: 38, letterSpacing: -0.1, color: colors.ink },
  thread: { position: 'absolute', left: 0, right: 0 },
  composer: { position: 'absolute', left: 0, right: 0 },
  close: { position: 'absolute', left: metrics.margin },
  history: { position: 'absolute', right: metrics.margin },
});
