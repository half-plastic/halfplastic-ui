import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, type TextInputInstance } from 'react-native';
import Animated, { FadeIn, useAnimatedStyle, useSharedValue, withRepeat, withSequence, withTiming } from 'react-native-reanimated';

import { Pressable } from '@/components/pressable';
import { am, metrics, thousands } from './theme';

export type Meal = { id: number; text: string; calories: number; /** Still being worked out. */ thinking: boolean };

function Thinking() {
  const dim = useSharedValue(1);
  useEffect(() => {
    dim.set(withRepeat(withSequence(withTiming(0.4, { duration: 420 }), withTiming(1, { duration: 420 })), -1));
  }, [dim]);
  const style = useAnimatedStyle(() => ({ opacity: dim.get() }));
  return <Animated.Text style={[styles.side, style]}>Thinking</Animated.Text>;
}

type JournalProps = { meals: Meal[]; onLog: (text: string) => void; onWrite: () => void; bottom: number };

/** The day as a page of notes: what was typed on the left, what it came to on the right. */
export function Journal({ meals, onLog, onWrite, bottom }: JournalProps) {
  const [typed, setTyped] = useState('');
  const input = useRef<TextInputInstance>(null);
  const submit = () => {
    const said = typed.trim();
    if (!said) {
      input.current?.blur();
      return;
    }
    setTyped('');
    onLog(said);
  };
  const touchPage = () => (input.current?.isFocused() ? input.current.blur() : input.current?.focus());

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[styles.page, { paddingBottom: bottom }]}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      alwaysBounceVertical={meals.length > 0}>
      {meals.map((meal) => (
        <Animated.View key={meal.id} entering={FadeIn.duration(160)} style={styles.row}>
          <Text style={styles.said}>{meal.text}</Text>
          {meal.thinking ? (
            <Thinking />
          ) : (
            <Animated.Text entering={FadeIn.duration(260)} style={styles.side}>
              <Text style={styles.number}>{thousands(meal.calories)}</Text> cal
            </Animated.Text>
          )}
        </Animated.View>
      ))}
      <TextInput
        ref={input}
        value={typed}
        onChangeText={setTyped}
        onSubmitEditing={submit}
        onFocus={onWrite}
        submitBehavior="submit"
        returnKeyType="done"
        placeholder={meals.length ? undefined : 'Start logging your meals...'}
        placeholderTextColor={am.hint}
        selectionColor="#5A1BFF"
        keyboardAppearance="light"
        accessibilityLabel="Log a meal"
        style={styles.input}
      />
      <Pressable haptic={false} accessible={false} onPress={touchPage} style={styles.rest} />
    </ScrollView>
  );
}

const line = { fontSize: 17, lineHeight: 23, letterSpacing: -0.1 } as const;

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  page: { flexGrow: 1, paddingHorizontal: metrics.side + 0.5 },
  row: { flexDirection: 'row', alignItems: 'flex-start', paddingBottom: 20 },
  said: { ...line, flex: 1, marginRight: 28, color: am.ink },
  side: { ...line, color: am.soft },
  number: { fontWeight: '500' },
  input: { fontSize: 17, letterSpacing: -0.1, color: am.ink, height: 24, padding: 0 },
  rest: { flex: 1, minHeight: 80 },
});
