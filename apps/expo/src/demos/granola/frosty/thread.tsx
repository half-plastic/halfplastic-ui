import { useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, Text, View, type ScrollViewInstance } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';

import type { Turn } from './data';
import { colors, fonts, metrics } from './theme';

/** A question and its answer, over the frost. */
export function Thread({ turns }: { turns: Turn[] }) {
  const scroller = useRef<ScrollViewInstance>(null);
  return (
    <ScrollView
      ref={scroller}
      onContentSizeChange={() => scroller.current?.scrollToEnd({ animated: true })}
      style={StyleSheet.absoluteFill}
      contentContainerStyle={styles.inside}
      contentInsetAdjustmentBehavior="never"
      keyboardShouldPersistTaps="handled"
      indicatorStyle="black">
      {turns.map((t, i) =>
        t.from === 'me' ? (
          <Animated.View key={i} entering={t.old ? undefined : FadeInDown.duration(260)} style={styles.mine}>
            <Text style={styles.mineText}>{t.text}</Text>
          </Animated.View>
        ) : (
          <Answer key={i} text={t.text} old={t.old} />
        ),
      )}
    </ScrollView>
  );
}

function Answer({ text, old }: Pick<Turn, 'text' | 'old'>) {
  const words = text.split(' ');
  const [shown, setShown] = useState(old ? words.length : 0);
  const done = shown >= words.length;
  useEffect(() => {
    if (done) return;
    const id = setTimeout(() => setShown((n) => n + 1), shown === 0 ? 520 : 34);
    return () => clearTimeout(id);
  }, [shown, done]);
  return (
    <View accessible accessibilityLabel={text}>
      {shown === 0 ? (
        <Animated.Text entering={FadeIn.duration(240)} style={[styles.answer, styles.waiting]}>
          Looking through your notes…
        </Animated.Text>
      ) : (
        <Text style={styles.answer}>{words.slice(0, shown).join(' ')}</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  inside: { paddingHorizontal: metrics.margin + 8, paddingTop: 14, paddingBottom: 20, gap: 18 },
  mine: { alignSelf: 'flex-end', maxWidth: '86%', borderRadius: 18, borderCurve: 'continuous', backgroundColor: colors.chip, paddingHorizontal: 14, paddingVertical: 9 },
  mineText: { fontFamily: fonts.regular, fontSize: 15.6, lineHeight: 21, color: colors.ink },
  answer: { fontFamily: fonts.regular, fontSize: 16, lineHeight: 23.5, color: colors.ink },
  waiting: { color: colors.faint },
});
