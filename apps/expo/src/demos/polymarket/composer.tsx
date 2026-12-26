import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import Animated, { FadeIn, FadeOut, ZoomIn, ZoomOut } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { REACTIONS } from './data';
import { colors, COMPOSER, type } from './theme';

type Props = {
  width: number;
  /** The send button takes your side's colour. */
  color: string;
  onReact: (emoji: string, x: number) => void;
  onSend: (text: string) => void;
};

/** The message field with three quick reactions, which make way for the send button once there is something to send. */
export function Composer({ width, color, onReact, onSend }: Props) {
  const [text, setText] = useState('');
  const [set, setSet] = useState(0);
  const writing = text.trim().length > 0;
  const send = () => {
    if (!writing) return;
    onSend(text.trim());
    setText('');
  };
  /** Centres of the three reactions on the screen. */
  const spots = [width - 147.3, width - 112.3, width - 77.3];
  return (
    <View style={styles.box}>
      <Pressable accessibilityRole="button" accessibilityLabel="Add" style={({ pressed }) => [styles.plus, pressed && styles.pressed]}>
        <Icon sf="plus" ion="add" size={17.5} color={colors.soft} />
      </Pressable>
      <TextInput
        value={text}
        onChangeText={setText}
        onSubmitEditing={send}
        submitBehavior="submit"
        returnKeyType="send"
        placeholder="Say something..."
        placeholderTextColor={colors.faint}
        keyboardAppearance="light"
        maxLength={120}
        accessibilityLabel="Message"
        style={[styles.input, { marginRight: writing ? 82 : 130 }]}
      />
      {writing ? null : (
        <Animated.View style={StyleSheet.absoluteFill} entering={FadeIn.duration(160)} exiting={FadeOut.duration(110)} pointerEvents="box-none">
          {REACTIONS[set].map((emoji, i) => (
            <Pressable
              key={i}
              onPress={() => onReact(emoji, spots[i])}
              accessibilityRole="button"
              accessibilityLabel={`React with ${emoji}`}
              style={({ pressed }) => [styles.reaction, { left: spots[i] - 16.6 - 17.5 }, pressed && styles.squeeze]}>
              <Text style={styles.emoji}>{emoji}</Text>
            </Pressable>
          ))}
        </Animated.View>
      )}
      <Pressable
        onPress={() => (writing ? setText((t) => t + REACTIONS[1][1]) : setSet((n) => (n + 1) % REACTIONS.length))}
        accessibilityRole="button"
        accessibilityLabel={writing ? 'Add an emoji' : 'Other reactions'}
        style={[styles.smile, { right: writing ? 48 : 6.5 }]}>
        <Icon sf="face.smiling.inverse" ion="happy-outline" size={18.5} color={colors.soft} />
      </Pressable>
      {writing ? (
        <Animated.View entering={ZoomIn.duration(180)} exiting={ZoomOut.duration(140)} style={styles.send}>
          <Pressable onPress={send} accessibilityRole="button" accessibilityLabel="Send" style={[styles.sendFace, { backgroundColor: color }]}>
            <View style={styles.plane}>
              <Icon sf="paperplane.fill" ion="send" size={17} color="#FFFFFF" />
            </View>
          </Pressable>
        </Animated.View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    height: COMPOSER,
    marginHorizontal: 16.6,
    borderRadius: 22,
    borderCurve: 'continuous',
    backgroundColor: colors.paper,
    flexDirection: 'row',
    alignItems: 'center',
    boxShadow: '0px 0px 1px rgba(20,24,32,0.14), 0px 2px 16px rgba(20,24,32,0.07)',
  },
  plus: { width: 36, height: 36, borderRadius: 18, marginLeft: 8.4, backgroundColor: colors.field, alignItems: 'center', justifyContent: 'center' },
  pressed: { backgroundColor: '#E6E6EB' },
  input: { flex: 1, height: COMPOSER, marginLeft: 8.7, padding: 0, fontFamily: type.medium, fontSize: 15.4, color: colors.ink },
  reaction: { position: 'absolute', top: 8, width: 35, height: 37, alignItems: 'center', justifyContent: 'center' },
  squeeze: { transform: [{ scale: 0.82 }] },
  emoji: { fontSize: 16.8, lineHeight: 26, textAlign: 'center', width: 34 },
  smile: { position: 'absolute', width: 36, height: 37, alignItems: 'center', justifyContent: 'center' },
  send: { position: 'absolute', right: 8.4, width: 36, height: 36 },
  sendFace: { flex: 1, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  plane: { transform: [{ rotate: process.env.EXPO_OS === 'ios' ? '45deg' : '0deg' }, { translateX: -1 }] },
});
