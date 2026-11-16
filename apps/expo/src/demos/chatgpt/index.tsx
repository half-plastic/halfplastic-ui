import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { useRef, useState } from 'react';
import {
  Keyboard,
  ScrollView,
  StyleSheet,
  useWindowDimensions,
  View,
  type ScrollViewInstance,
  type TextInputInstance,
} from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { OverKeyboardView, useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Composer } from './composer';
import { EffortSlider } from './effort-slider';
import { Header } from './header';
import { MessageFlight, type Flight } from './message-flight';
import { AssistantMessage, UserBubble } from './messages';
import { gpt, metrics, type Effort } from './theme';
import { useChat } from './use-chat';

const C = metrics.composer;
/** Gap between the header buttons and the top of the newest user message. */
const MESSAGE_TOP_GAP = 22;
/** Bottom of the "Memory off" line, below the header buttons. */
const HEADER_ZONE = metrics.headerButton + 39;
const WELCOME_LINE = 30;

/**
 * ChatGPT's iOS composer and conversation, against canned hipster-ipsum
 * replies. The pieces that make it feel like the app:
 *
 * - the composer morphs with the keyboard itself (keyboard-controller's
 *   frame-synced height, so it never dips under the keys, and interactive
 *   dismiss drags it back down too);
 * - the thinking gauge only exists while the composer is expanded, and opens
 *   a liquid-glass effort slider that snaps with haptics. It lives in its own
 *   window above the keyboard, so it sits over the keys and blurs the top rows;
 * - sending flies the text out of the composer into its bubble, drops the
 *   Chat/Work switch, and morphs the header's circle into a capsule;
 * - each new message is scrolled to the top, with room below for the reply
 *   to stream into, word by word.
 */
export function ChatGPTScreen() {
  const insets = useSafeAreaInsets();
  const { height: H } = useWindowDimensions();
  const chat = useChat();
  const inChat = chat.turns.length > 0;

  const inputRef = useRef<TextInputInstance>(null);
  const scrollRef = useRef<ScrollViewInstance>(null);
  const [text, setText] = useState('');
  const [effort, setEffort] = useState<Effort>('Medium');
  const [sliderOpen, setSliderOpen] = useState(false);
  // Stays true through the close animation, then the over-keyboard window is torn down.
  const [sliderMounted, setSliderMounted] = useState(false);
  const [flight, setFlight] = useState<Flight | null>(null);
  const [viewport, setViewport] = useState(H);
  const pendingScroll = useRef<string | null>(null);

  /* keyboard → composer progress, frame-synced with the system keyboard animation */
  const keyboardAnim = useReanimatedKeyboardAnimation();
  // The library reports height as a negative translateY on iOS; we want points above the bottom.
  const keyboardHeight = useDerivedValue(() => Math.abs(keyboardAnim.height.get()));
  const progress = keyboardAnim.progress;
  const sliderShown = useSharedValue(0);
  const veil = useDerivedValue(() => sliderShown.get() * 0.55);

  const restBottom = insets.bottom + 1;
  const messageTop = insets.top + metrics.headerTop + metrics.headerButton + MESSAGE_TOP_GAP;
  const bottomReserve = restBottom + C.collapsedHeight + 24;

  /* welcome line: centred between the header and the composer, riding the keyboard */
  const welcome = useAnimatedStyle(() => {
    const p = progress.get();
    const composerTop =
      H - Math.max(restBottom, keyboardHeight.get() + C.keyboardGap) -
      interpolate(p, [0, 1], [C.collapsedHeight, C.expandedHeight]);
    const zoneTop = insets.top + metrics.headerTop + HEADER_ZONE;
    return {
      top: (zoneTop + composerTop) / 2 - WELCOME_LINE / 2,
      opacity: inChat ? 0 : withTiming(1, { duration: 280 }),
    };
  });

  const bottomFade = useAnimatedStyle(() => ({
    opacity: withTiming(inChat ? 1 : 0, { duration: 250 }),
  }));

  const send = () => {
    const prompt = text.trim();
    if (!prompt || chat.busy) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const go = (x: number, y: number) => {
      const id = chat.send(prompt, effort);
      pendingScroll.current = id;
      setFlight({ id, text: prompt, from: { x, y } });
      setText('');
      setSliderOpen(false);
      Keyboard.dismiss();
    };
    const input = inputRef.current;
    if (input) input.measureInWindow((x, y) => go(x, y));
    else go(0, H - 60);
  };

  const newChat = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    chat.reset();
    setFlight(null);
    setText('');
    scrollRef.current?.scrollTo({ y: 0, animated: false });
  };

  const openSlider = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setSliderMounted(true);
    setSliderOpen(true);
  };

  return (
    <View style={styles.root}>
      <StatusBar style="light" />

      <ScrollView
        ref={scrollRef}
        style={StyleSheet.absoluteFill}
        contentContainerStyle={{
          paddingTop: messageTop,
          paddingBottom: bottomReserve,
          paddingHorizontal: metrics.side,
        }}
        keyboardDismissMode="interactive"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        onLayout={(e) => setViewport(e.nativeEvent.layout.height)}
        scrollEnabled={inChat}>
        {chat.turns.map((turn, i) => {
          const last = i === chat.turns.length - 1;
          return (
            <View
              key={turn.id}
              style={[
                styles.turn,
                // The newest exchange always fills the screen, so its prompt can sit at the top.
                last && { minHeight: viewport - messageTop - bottomReserve },
              ]}
              onLayout={(e) => {
                if (pendingScroll.current !== turn.id) return;
                pendingScroll.current = null;
                const y = e.nativeEvent.layout.y - messageTop;
                if (y > 0) requestAnimationFrame(() => scrollRef.current?.scrollTo({ y, animated: true }));
              }}>
              <UserBubble text={turn.prompt} hidden={flight?.id === turn.id} />
              <AssistantMessage turn={turn} now={chat.now} />
            </View>
          );
        })}
      </ScrollView>

      <Animated.Text pointerEvents="none" style={[styles.welcome, welcome]}>
        Hey! Welcome back.
      </Animated.Text>

      <Animated.View pointerEvents="none" style={[styles.bottomFade, { height: bottomReserve + 30 }, bottomFade]}>
        <LinearGradient
          colors={['rgba(0,0,0,0)', 'rgba(0,0,0,0.9)', '#000000']}
          locations={[0, 0.45, 1]}
          style={StyleSheet.absoluteFill}
        />
      </Animated.View>

      <Header inChat={inChat} onNewChat={newChat} />

      <Composer
        inputRef={inputRef}
        progress={progress}
        keyboardHeight={keyboardHeight}
        veil={veil}
        value={text}
        onChangeText={setText}
        busy={chat.busy}
        effort={effort}
        onSend={send}
        onStop={chat.stop}
        onEffortPress={openSlider}
      />

      {flight && (
        <MessageFlight key={flight.id} flight={flight} top={messageTop} onDone={() => setFlight(null)} />
      )}

      {/* Its own window above the keyboard, so the slider can sit on the keys like the real one. */}
      <OverKeyboardView visible={sliderMounted}>
        {sliderMounted && (
          <GestureHandlerRootView style={styles.overKeyboard}>
            <EffortSlider
              open={sliderOpen}
              effort={effort}
              onChange={setEffort}
              onClose={() => setSliderOpen(false)}
              onClosed={() => setSliderMounted(false)}
              keyboardHeight={keyboardHeight}
              shown={sliderShown}
            />
          </GestureHandlerRootView>
        )}
      </OverKeyboardView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: gpt.background,
  },
  turn: {
    marginBottom: 28,
  },
  overKeyboard: {
    flex: 1,
  },
  welcome: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    color: gpt.text,
    fontSize: 25,
    lineHeight: WELCOME_LINE,
    letterSpacing: -0.3,
  },
  bottomFade: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
  },
});
