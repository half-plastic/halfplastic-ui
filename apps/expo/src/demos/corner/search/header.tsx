import { useImperativeHandle, useRef, useState, type Ref } from 'react';
import { StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';
import Animated, { useAnimatedStyle } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';

import { IconButton } from '../bits';
import { Face } from '../faces';
import { cf, co } from '../theme';
import type { Shared } from './use-stage';

export type HeaderHandle = { focus: () => void };

type Props = {
  ref: Ref<HeaderHandle>;
  top: number;
  field: Shared;
  typing: boolean;
  query: string;
  onOpen: () => void;
  onClose: () => void;
  onClear: () => void;
  onSubmit: (words: string) => void;
};

/**
 * Two headers in one place: a button that says what you looked for, and the
 * field you type in. One fades over the other; neither changes shape.
 */
export function Header({ ref, top, field, typing, query, onOpen, onClose, onClear, onSubmit }: Props) {
  const input = useRef<TextInputInstance>(null);
  const [words, setWords] = useState('');
  useImperativeHandle(ref, () => ({
    focus: () => {
      setWords('');
      input.current?.focus();
    },
  }));
  const button = useAnimatedStyle(() => ({ opacity: 1 - field.get() }));
  const typed = useAnimatedStyle(() => ({ opacity: field.get() }));

  return (
    <View style={[styles.header, { top }]} pointerEvents="box-none">
      <Animated.View style={[styles.row, button]} pointerEvents={typing ? 'none' : 'box-none'} accessibilityElementsHidden={typing}>
        <IconButton sf="person.2" ion="people-outline" icon={31} label="Friends" weight="bold" style={styles.friends} />
        <View style={styles.pill}>
          <Pressable
            onPress={onOpen}
            accessibilityRole="search"
            accessibilityLabel={query ? `Search, ${query}` : 'Search'}
            style={styles.pillPress}>
            <Icon sf="magnifyingglass" ion="search" size={16} color={co.paper} />
            <Text style={styles.query} numberOfLines={1} maxFontSizeMultiplier={1.2}>
              {query || 'search'}
            </Text>
          </Pressable>
          {query ? (
            <Pressable onPress={onClear} accessibilityRole="button" accessibilityLabel="Clear the search" style={styles.clear}>
              <Icon sf="xmark" ion="close" size={10} color={co.paper} weight="bold" />
            </Pressable>
          ) : null}
        </View>
        <Pressable accessibilityRole="button" accessibilityLabel="Your profile" style={styles.me} hitSlop={6}>
          <Face name="me" width={30.5} height={40} outline />
        </Pressable>
      </Animated.View>

      <Animated.View style={[styles.row, typed]} pointerEvents={typing ? 'box-none' : 'none'} accessibilityElementsHidden={!typing}>
        <View style={styles.field}>
          <Icon sf="magnifyingglass" ion="search" size={22} color={co.paper} />
          <TextInput
            ref={input}
            value={words}
            onChangeText={setWords}
            onSubmitEditing={() => onSubmit(words)}
            submitBehavior="submit"
            placeholder="find friends and places"
            placeholderTextColor={co.hint}
            selectionColor={co.paper}
            cursorColor={co.paper}
            keyboardAppearance="light"
            returnKeyType="search"
            autoCapitalize="none"
            autoCorrect={false}
            maxFontSizeMultiplier={1.2}
            accessibilityLabel="Find friends and places"
            style={styles.input}
          />
        </View>
        <IconButton sf="xmark" ion="close" icon={21} label="Close the search" weight="semibold" onPress={onClose} style={styles.close} />
      </Animated.View>
    </View>
  );
}

const H = 44;

const styles = StyleSheet.create({
  header: { position: 'absolute', left: 0, right: 0, height: H },
  row: { ...StyleSheet.absoluteFill },
  friends: { position: 'absolute', left: 11.5, top: 0 },
  pill: { position: 'absolute', left: 74, right: 74, top: 0, height: H, borderRadius: H / 2, backgroundColor: co.ink, flexDirection: 'row' },
  pillPress: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingLeft: 12.5, gap: 12.5 },
  query: { flex: 1, fontFamily: cf.text, fontSize: 15, color: co.paper },
  clear: { width: 44, height: H, alignItems: 'center', justifyContent: 'center' },
  me: { position: 'absolute', right: 17.5, top: 2 },
  field: {
    position: 'absolute',
    left: 17,
    right: 54,
    top: 0,
    height: H,
    borderRadius: H / 2,
    backgroundColor: co.ink,
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 13.5,
  },
  input: { flex: 1, height: H, marginLeft: 12.5, marginRight: 16, paddingVertical: 0, fontFamily: cf.text, fontSize: 15, color: co.paper },
  close: { position: 'absolute', right: 6, top: 0 },
});
