import { ScrollView, StyleSheet, View } from 'react-native';

import { Pressable } from '@/components/pressable';
import { GlyphIcon, T } from './bits';
import { spanAndLength, SUGGESTIONS, type Suggestion } from './data';
import { st } from './theme';

/** Step one, under the name: things to fill it in with. */
export function StepIdeas({ width, foot, onPick }: { width: number; foot: number; onPick: (s: Suggestion) => void }) {
  return (
    <ScrollView
      style={styles.fill}
      contentContainerStyle={{ paddingBottom: foot + 24 }}
      alwaysBounceVertical
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      indicatorStyle="black">
      <T size={17} weight="semibold" color={st.label} style={styles.title}>
        Suggestions
      </T>
      <View style={[styles.card, { width: width - 32 }]}>
        {SUGGESTIONS.map((s, i) => (
          <Pressable
            key={s.title}
            onPress={() => onPick(s)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
            accessibilityRole="button"
            accessibilityLabel={`${s.title}, ${spanAndLength(s.start, s.length)}`}>
            <View style={styles.icon}>
              <GlyphIcon name={s.glyph} size={26} color={s.color} weight="semibold" />
            </View>
            <View style={styles.words}>
              <T size={13.4} color={st.label} line={18} style={styles.time}>
                {spanAndLength(s.start, s.length)}
              </T>
              <T size={17} weight="semibold" line={23}>
                {s.title}
              </T>
            </View>
            {i < SUGGESTIONS.length - 1 && <View style={styles.line} />}
          </Pressable>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1 },
  title: { marginLeft: 35.4, marginTop: 35.6, lineHeight: 22 },
  card: { marginLeft: 16, marginTop: 8.4, borderRadius: 27, borderCurve: 'continuous', backgroundColor: '#FFFFFF', overflow: 'hidden' },
  row: { height: 70, flexDirection: 'row', alignItems: 'center' },
  pressed: { backgroundColor: 'rgba(0,0,0,0.04)' },
  icon: { width: 64, alignItems: 'center' },
  words: { marginLeft: -3.8 },
  time: { letterSpacing: 0.1 },
  line: { position: 'absolute', left: 60.4, right: 20, bottom: 0, height: 1, backgroundColor: st.hair },
});
