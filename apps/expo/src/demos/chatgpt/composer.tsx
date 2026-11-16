import * as Haptics from 'expo-haptics';
import { useState, type Ref } from 'react';
import { Pressable, StyleSheet, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, {
  interpolate,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';

import { GlassPanel } from './glass/glass-panel';
import { GaugeIcon } from './icons';
import { gpt, metrics, type Effort } from './theme';

const C = metrics.composer;
/** Natural line height of 17pt SF Pro, which is what the input lays out with. */
const LINE = 20.5;
const MAX_INPUT = LINE * C.maxLines;

type Props = {
  inputRef: Ref<TextInputInstance>;
  /** 0 = keyboard down (pill), 1 = keyboard fully up (expanded). */
  progress: SharedValue<number>;
  keyboardHeight: SharedValue<number>;
  /** 1 while the effort slider is open: the composer melts away behind it. */
  veil: SharedValue<number>;
  value: string;
  onChangeText: (text: string) => void;
  busy: boolean;
  effort: Effort;
  onSend: () => void;
  onStop: () => void;
  onEffortPress: () => void;
};

function lightTap() {
  Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
}

/**
 * Collapsed it's a pill: + · Ask ChatGPT · mic · voice. As the keyboard rises
 * it widens and grows a second row, the text moves up to its own line, and
 * the thinking-effort gauge appears beside the mic. Every button is pinned to
 * an edge, so only the frame and the text move.
 */
export function Composer({
  inputRef,
  progress,
  keyboardHeight,
  veil,
  value,
  onChangeText,
  busy,
  effort,
  onSend,
  onStop,
  onEffortPress,
}: Props) {
  const insets = useSafeAreaInsets();
  const restBottom = insets.bottom + 1;
  const [focused, setFocused] = useState(false);
  /** Input height beyond one line (grows with wrapped text). */
  const extra = useSharedValue(0);

  const frame = useAnimatedStyle(() => {
    const p = progress.get();
    const inset = interpolate(p, [0, 1], [C.collapsedInset, C.expandedInset]);
    return {
      left: inset,
      right: inset,
      bottom: Math.max(restBottom, keyboardHeight.get() + C.keyboardGap),
      height: interpolate(p, [0, 1], [C.collapsedHeight, C.expandedHeight + extra.get()]),
      opacity: 1 - veil.get(),
      transform: [{ scale: 1 - veil.get() * 0.04 }],
    };
  });

  const input = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      left: interpolate(p, [0, 1], [49, 15]),
      right: interpolate(p, [0, 1], [100, 15]),
      top: interpolate(p, [0, 1], [(C.collapsedHeight - LINE) / 2, 16]),
      height: LINE + extra.get() * p,
    };
  });

  const gauge = useAnimatedStyle(() => {
    const p = progress.get();
    return {
      opacity: interpolate(p, [0.55, 1], [0, 1], 'clamp'),
      transform: [{ scale: interpolate(p, [0.55, 1], [0.6, 1], 'clamp') }],
    };
  });

  const hasText = value.trim().length > 0;
  const mode: 'voice' | 'send' | 'stop' = busy ? 'stop' : hasText ? 'send' : 'voice';

  return (
    <Animated.View style={[styles.root, frame]}>
      <GlassPanel style={styles.glass} interactive />

      <Animated.View style={[styles.input, input]}>
        <TextInput
          ref={inputRef}
          value={value}
          onChangeText={onChangeText}
          placeholder="Ask ChatGPT"
          placeholderTextColor={gpt.placeholder}
          selectionColor={gpt.blue}
          keyboardAppearance="dark"
          multiline
          scrollEnabled
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          onContentSizeChange={(e) => {
            const h = Math.min(MAX_INPUT, e.nativeEvent.contentSize.height);
            extra.set(withTiming(Math.max(0, h - LINE), { duration: 140 }));
          }}
          style={styles.text}
        />
      </Animated.View>

      <Pressable accessibilityLabel="Add photos and files" onPress={lightTap} hitSlop={6} style={styles.plus}>
        <Icon sf="plus" ion="add" size={23} color={gpt.icon} weight="regular" />
      </Pressable>

      <Animated.View style={[styles.gauge, gauge]} pointerEvents={focused ? 'auto' : 'none'}>
        <Pressable
          accessibilityLabel={`Thinking effort: ${effort}`}
          onPress={onEffortPress}
          hitSlop={6}
          style={styles.slot}>
          <GaugeIcon size={27} effort={effort} />
        </Pressable>
      </Animated.View>

      <Pressable accessibilityLabel="Dictate" onPress={lightTap} hitSlop={6} style={styles.mic}>
        <Icon sf="mic" ion="mic-outline" size={21} color={gpt.icon} />
      </Pressable>

      <Pressable
        accessibilityLabel={mode === 'send' ? 'Send' : mode === 'stop' ? 'Stop generating' : 'Voice mode'}
        onPress={mode === 'send' ? onSend : mode === 'stop' ? onStop : lightTap}
        hitSlop={6}
        style={styles.action}>
        {({ pressed }) => (
          <View style={[styles.actionDisc, pressed && styles.pressed]}>
            <ActionGlyph mode={mode} />
          </View>
        )}
      </Pressable>
    </Animated.View>
  );
}

function ActionGlyph({ mode }: { mode: 'voice' | 'send' | 'stop' }) {
  if (mode === 'stop') return <View style={styles.stop} />;
  if (mode === 'send') return <Icon sf="arrow.up" ion="arrow-up" size={17} color="#FFFFFF" weight="bold" />;
  return <Icon sf="waveform" ion="pulse" size={17} color="#FFFFFF" weight="medium" />;
}

const BTN = 36;
const ROW_CENTER = 24; // toolbar row centre, from the composer's bottom edge

const styles = StyleSheet.create({
  root: {
    position: 'absolute',
  },
  glass: {
    ...StyleSheet.absoluteFill,
    borderRadius: C.radius,
  },
  input: {
    position: 'absolute',
  },
  text: {
    flex: 1,
    color: gpt.text,
    fontSize: 17,
    padding: 0,
    paddingTop: 0,
    paddingBottom: 0,
    margin: 0,
  },
  slot: {
    width: BTN,
    height: BTN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  plus: {
    position: 'absolute',
    left: ROW_CENTER - BTN / 2,
    bottom: ROW_CENTER - BTN / 2,
    width: BTN,
    height: BTN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  gauge: {
    position: 'absolute',
    right: 119 - BTN / 2,
    bottom: ROW_CENTER - BTN / 2,
  },
  mic: {
    position: 'absolute',
    right: 72 - BTN / 2,
    bottom: ROW_CENTER - BTN / 2,
    width: BTN,
    height: BTN,
    alignItems: 'center',
    justifyContent: 'center',
  },
  action: {
    position: 'absolute',
    right: ROW_CENTER - C.button / 2,
    bottom: ROW_CENTER - C.button / 2,
  },
  actionDisc: {
    width: C.button,
    height: C.button,
    borderRadius: C.button / 2,
    backgroundColor: gpt.blue,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.75 },
  stop: {
    width: 11,
    height: 11,
    borderRadius: 2.5,
    backgroundColor: '#FFFFFF',
  },
});
