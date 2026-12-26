import { useEffect, useRef, useState } from 'react';
import { StyleSheet, Text, TextInput, View, type LayoutChangeEvent, type TextInputInstance } from 'react-native';
import { useReanimatedKeyboardAnimation } from 'react-native-keyboard-controller';
import Animated, { FadeIn, FadeOut, LinearTransition, useAnimatedStyle } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import * as Haptics from '@/utils/haptics';

import { people, type Message } from './data';
import { mr } from './theme';

type Props = {
  onSend: (text: string) => void;
  replyingTo?: Message | null;
  onCancelReply?: () => void;
  onHeight?: (h: number) => void;
};

/** Gap between the composer and the top of the keyboard. */
const KEYBOARD_GAP = 6;

/**
 * Moves something up with the keyboard, frame for frame (UI thread, no
 * layout). The composer and the message list above it both use it, so the
 * newest message stays glued to the composer.
 */
export function useKeyboardLift() {
  const insets = useSafeAreaInsets();
  const { height: kb, progress } = useReanimatedKeyboardAnimation();
  const restBottom = Math.max(insets.bottom - 8, 14);
  const style = useAnimatedStyle(() => ({
    transform: [{ translateY: kb.get() + progress.get() * (restBottom - KEYBOARD_GAP) }],
  }));
  return { style, restBottom };
}

/** Rides the keyboard; same bar in rooms and DMs. */
export function Composer({ onSend, replyingTo, onCancelReply, onHeight }: Props) {
  const { style: lift, restBottom } = useKeyboardLift();
  const [text, setText] = useState('');
  const input = useRef<TextInputInstance>(null);

  useEffect(() => {
    if (replyingTo) input.current?.focus();
  }, [replyingTo]);

  const canSend = text.trim().length > 0;
  const send = () => {
    if (!canSend) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    onSend(text.trim());
    setText('');
  };

  return (
    <Animated.View
      style={[styles.root, lift]}
      onLayout={(e: LayoutChangeEvent) => onHeight?.(e.nativeEvent.layout.height)}>
      {replyingTo && (
        <Animated.View entering={FadeIn.duration(160)} exiting={FadeOut.duration(120)} style={styles.reply}>
          <View style={styles.replyBar} />
          <View style={{ flex: 1 }}>
            <Text style={styles.replyName}>Replying to {people[replyingTo.author]?.firstName}</Text>
            <Text style={styles.replyText} numberOfLines={1}>
              {replyingTo.text || (replyingTo.image ? 'Photo' : '')}
            </Text>
          </View>
          <Pressable onPress={onCancelReply} hitSlop={10} style={styles.replyClose}>
            <Icon sf="xmark" ion="close" size={16} color="rgba(255,255,255,0.6)" weight="semibold" />
          </Pressable>
        </Animated.View>
      )}
      <Animated.View layout={LinearTransition.duration(180)} style={[styles.row, { paddingBottom: restBottom }]}>
        <Pressable style={styles.add} accessibilityLabel="Add photo">
          <Icon sf="plus" ion="add" size={20} color="#AEAEB2" weight="medium" />
        </Pressable>
        <View style={styles.field}>
          <TextInput
            ref={input}
            style={styles.input}
            placeholder="Type a message..."
            placeholderTextColor="#8E8E93"
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            submitBehavior="submit"
            returnKeyType="send"
            keyboardAppearance="dark"
            selectionColor={mr.pink}
          />
          <Pressable onPress={send} disabled={!canSend} style={styles.sendWrap} accessibilityLabel="Send">
            <View style={[styles.send, !canSend && styles.sendOff]}>
              <Icon sf="arrow.up" ion="arrow-up" size={17} color={canSend ? '#000' : '#666'} weight="bold" />
            </View>
          </Pressable>
        </View>
      </Animated.View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  root: { position: 'absolute', left: 0, right: 0, bottom: 0, backgroundColor: mr.bg },
  row: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, paddingTop: 10 },
  add: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: mr.surfaceHi,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 2,
  },
  field: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 24,
    marginLeft: 8,
    backgroundColor: mr.surfaceHi,
  },
  input: { flex: 1, height: 48, paddingHorizontal: 16, fontSize: 16, color: mr.text },
  sendWrap: { paddingRight: 6 },
  send: { width: 34, height: 34, borderRadius: 17, backgroundColor: mr.pink, alignItems: 'center', justifyContent: 'center' },
  sendOff: { backgroundColor: mr.surfaceTop },
  reply: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#252526', paddingHorizontal: 16, paddingVertical: 10 },
  replyBar: { width: 3, alignSelf: 'stretch', backgroundColor: mr.pink, borderRadius: 1.5, marginRight: 10 },
  replyName: { fontSize: 13, fontWeight: '600', color: mr.pink, marginBottom: 2 },
  replyText: { fontSize: 13, color: 'rgba(255,255,255,0.6)' },
  replyClose: { padding: 4, marginLeft: 8 },
});
