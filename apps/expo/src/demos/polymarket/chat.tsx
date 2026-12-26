import { memo, useEffect } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, {
  cancelAnimation,
  Easing,
  FadeIn,
  FadeOut,
  scrollTo,
  useAnimatedRef,
  useAnimatedScrollHandler,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { scheduleOnRN, scheduleOnUI } from 'react-native-worklets';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { Composer } from './composer';
import { PLAYERS, type Side } from './data';
import { useFloats } from './floats';
import { MessageRow } from './message-row';
import { colors, COMPOSER, COMPOSER_GAP, FOOT, NUDGE, PANEL, type } from './theme';
import { useChat } from './use-chat';

/** How far the talk moves up to let "is typing" in. */
const TYPING = 35.5;
/** How far the list runs on behind the message field. */
const UNDER = 14;

function Dot({ index, clock }: { index: number; clock: SharedValue<number> }) {
  const style = useAnimatedStyle(() => ({ opacity: 0.25 + 0.75 * Math.max(0, Math.sin((clock.get() - index * 0.16) * Math.PI * 2)) }));
  return <Animated.Text style={[styles.typing, style]}>.</Animated.Text>;
}

/** Three dots that light up one after the other, for as long as somebody types. */
function Dots() {
  const clock = useSharedValue(0);
  useEffect(() => {
    clock.set(withRepeat(withTiming(1, { duration: 1100, easing: Easing.linear }), -1));
    return () => cancelAnimation(clock);
  }, [clock]);
  return (
    <>
      <Dot index={0} clock={clock} />
      <Dot index={1} clock={clock} />
      <Dot index={2} clock={clock} />
    </>
  );
}

type Props = {
  width: number;
  /** Where the picture ends. */
  top: number;
  /** The buttons' distance from the bottom of the screen. */
  foot: number;
  keyboard: SharedValue<number>;
  side: Side | null;
  stake: number;
};

/** The room: messages upside down in a scroll view, so the newest is where scrolling starts. */
export const Chat = memo(function Chat({ width, top, foot, keyboard, side, stake }: Props) {
  const { messages, held, settled, typing, away, send, setAway } = useChat();
  const list = useAnimatedRef<Animated.ScrollView>();
  const { float, layer } = useFloats();
  const lift = useSharedValue(0);
  const far = useSharedValue(false);
  const field0 = foot + FOOT.height + COMPOSER_GAP;

  useEffect(() => {
    lift.set(withTiming(typing && !away ? 1 : 0, NUDGE));
  }, [typing, away, lift]);

  const onScroll = useAnimatedScrollHandler((e) => {
    const now = e.contentOffset.y > 24;
    if (now === far.get()) return;
    far.set(now);
    scheduleOnRN(setAway, now);
  });
  const rise = useAnimatedStyle(() => ({ transform: [{ translateY: -Math.max(0, keyboard.get() + 8 - field0) }] }));
  const talk = useAnimatedStyle(() => ({ transform: [{ translateY: -TYPING * lift.get() }] }));
  const hint = useAnimatedStyle(() => ({ opacity: lift.get(), transform: [{ translateY: 26 * (1 - lift.get()) }] }));
  const latest = () => {
    scheduleOnUI(() => {
      'worklet';
      scrollTo(list, 0, 0, true);
    });
  };

  return (
    <Animated.View style={[StyleSheet.absoluteFill, rise]} pointerEvents="box-none">
      <Animated.View style={[styles.list, { top: top + PANEL.chat.bottom - 40, bottom: field0 + COMPOSER - UNDER }, talk]}>
        <Animated.ScrollView
          ref={list}
          onScroll={onScroll}
          scrollEventThrottle={16}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode="on-drag"
          contentContainerStyle={{ paddingTop: UNDER + 19.5, paddingBottom: 46 }}
          style={styles.flip}>
          {messages.map((m) => (
            <MessageRow key={m.id} message={m} fresh={m.id > settled} />
          ))}
        </Animated.ScrollView>
      </Animated.View>
      <Animated.View style={[styles.hint, { bottom: field0 + COMPOSER + 16 }, hint]} pointerEvents="none">
        {typing ? (
          <View style={styles.hintLine}>
            <Text style={styles.typing}>{typing.name} is typing</Text>
            <Dots />
          </View>
        ) : null}
      </Animated.View>
      {away && held.length ? (
        <Animated.View entering={FadeIn.duration(180)} exiting={FadeOut.duration(140)} style={[styles.pill, { bottom: field0 + COMPOSER + 12 }]}>
          <Pressable onPress={latest} accessibilityRole="button" accessibilityLabel="Newest messages" style={styles.pillFace}>
            <Icon sf="arrow.down" ion="arrow-down" size={12} color="#FFFFFF" weight="semibold" />
            <Text style={styles.pillText}>{held.length === 1 ? '1 new message' : `${held.length} new messages`}</Text>
          </Pressable>
        </Animated.View>
      ) : null}
      <View style={[styles.field, { bottom: field0 }]}>
        {layer}
        <Composer
          width={width}
          color={side === null ? '#2F66E0' : PLAYERS[side].color}
          onReact={float}
          onSend={(text) => {
            send(text, side, stake);
            if (away) latest();
          }}
        />
      </View>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  list: { position: 'absolute', left: 0, right: 0, overflow: 'hidden' },
  flip: { flex: 1, transform: [{ scaleY: -1 }] },
  hint: { position: 'absolute', left: 21.6, height: 20 },
  hintLine: { flexDirection: 'row' },
  typing: { fontFamily: type.medium, fontSize: 13, lineHeight: 20, color: colors.soft },
  pill: { position: 'absolute', alignSelf: 'center' },
  pillFace: { height: 30, paddingHorizontal: 13, borderRadius: 15, backgroundColor: colors.ink, flexDirection: 'row', alignItems: 'center', gap: 6 },
  pillText: { fontFamily: type.medium, fontSize: 13, color: '#FFFFFF' },
  field: { position: 'absolute', left: 0, right: 0 },
});
