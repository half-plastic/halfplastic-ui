import { useState, type RefObject } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View, type TextInputInstance } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { SUGGESTIONS } from './data';
import { Menu } from './menu';
import { colors, fonts, metrics } from './theme';

const SPEEDS = ['Auto', 'Fast', 'Deep'] as const;

type Props = {
  input: RefObject<TextInputInstance | null>;
  /** Only before the first question. */
  suggestions: boolean;
  onSend: (text: string) => void;
};

/** The suggestions and the box you type in. */
export function Composer({ input, suggestions, onSend }: Props) {
  const [draft, setDraft] = useState('');
  const [speed, setSpeed] = useState<(typeof SPEEDS)[number]>('Auto');
  const send = () => {
    const text = draft.trim();
    if (!text) return;
    setDraft('');
    onSend(text);
  };
  return (
    <View>
      {suggestions ? (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          style={styles.strip}
          contentContainerStyle={styles.chips}>
          {SUGGESTIONS.map((s) => (
            <Pressable key={s} accessibilityRole="button" onPress={() => onSend(s)} style={({ pressed }) => [styles.chip, pressed && styles.pressed]}>
              <Text style={styles.chipText}>{s}</Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      <View style={styles.box}>
        <TextInput
          ref={input}
          value={draft}
          onChangeText={setDraft}
          onSubmitEditing={send}
          submitBehavior="submit"
          multiline
          returnKeyType="send"
          keyboardAppearance="light"
          placeholder="Who did I meet with?"
          placeholderTextColor={colors.placeholder}
          selectionColor={colors.olive}
          cursorColor={colors.olive}
          accessibilityLabel="Ask anything"
          style={styles.input}
        />
        <View style={styles.tools}>
          <Pressable accessibilityRole="button" accessibilityLabel="Attach" style={({ pressed }) => [styles.round, pressed && styles.pressed]}>
            <View style={styles.clip}>
              <Icon sf="paperclip" ion="attach" size={21} color={colors.ink} />
            </View>
          </Pressable>
          <Menu
            label={`Thinking: ${speed}`}
            width={77}
            height={BUTTON}
            items={SPEEDS.map((s) => ({ label: s, on: s === speed, onPress: () => setSpeed(s) }))}>
            <View style={styles.speed}>
              <Text style={styles.speedText} numberOfLines={1}>
                {speed}
              </Text>
              <Icon sf="chevron.down" ion="chevron-down" size={14} weight="medium" color={colors.ink} />
            </View>
          </Menu>
          <View style={styles.space} />
          <Pressable
            onPress={send}
            accessibilityRole="button"
            accessibilityLabel={draft ? 'Send' : 'Dictate'}
            style={({ pressed }) => [styles.round, { backgroundColor: draft ? colors.lime : colors.limeSoft }, pressed && styles.pressed]}>
            <Icon sf={draft ? 'arrow.up' : 'microphone'} ion={draft ? 'arrow-up' : 'mic-outline'} size={draft ? 19 : 22} weight="medium" color={draft ? colors.ink : colors.olive} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const BUTTON = 38;

const styles = StyleSheet.create({
  strip: { marginBottom: 12 },
  chips: { paddingHorizontal: metrics.margin, gap: 8 },
  chip: { height: 38.5, borderRadius: 14, borderCurve: 'continuous', backgroundColor: colors.chip, paddingHorizontal: 12, justifyContent: 'center' },
  chipText: { fontFamily: fonts.regular, fontSize: 15, lineHeight: 19, color: colors.ink },
  pressed: { opacity: 0.45 },
  box: {
    marginHorizontal: metrics.margin,
    minHeight: 102,
    borderRadius: 24,
    borderCurve: 'continuous',
    backgroundColor: colors.page,
    boxShadow: '0 4px 24px rgba(60,60,40,0.07)',
  },
  input: {
    marginLeft: 17,
    marginRight: 16,
    marginTop: 18,
    minHeight: 24,
    maxHeight: 112,
    padding: 0,
    fontFamily: fonts.regular,
    fontSize: 16.2,
    color: colors.ink,
  },
  tools: { marginTop: 'auto', paddingTop: 11, paddingHorizontal: 8, paddingBottom: 8, flexDirection: 'row', gap: 5 },
  round: { width: BUTTON, height: BUTTON, borderRadius: BUTTON / 2, backgroundColor: colors.button, alignItems: 'center', justifyContent: 'center' },
  clip: { transform: [{ rotate: '-45deg' }] },
  speed: { width: 77, height: BUTTON, borderRadius: BUTTON / 2, backgroundColor: colors.button, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingHorizontal: 10 },
  speedText: { flexShrink: 1, fontFamily: fonts.medium, fontSize: 14.5, lineHeight: 19, color: colors.ink },
  space: { flex: 1 },
});
