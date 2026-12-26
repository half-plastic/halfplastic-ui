import { BottomSheet, RNHostView } from '@expo/ui';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import Animated, { useAnimatedStyle, withSpring } from 'react-native-reanimated';

import { GesturePressable as Pressable } from '@/components/pressable';
import { Icon } from '@/components/icon';
import type { Movie } from './data';
import { sheetModifiers } from './sheet-modifiers';
import { ds, font } from './theme';

type Props = {
  movie: Movie | null;
  onDismiss: () => void;
  onProceed: (movie: Movie, language: string) => void;
};

/**
 * "Choose preferred language", shown when you tap Book tickets. The sheet
 * itself is the system one (SwiftUI via @expo/ui, so it floats inset with
 * liquid glass on iOS 26); the rows inside are React Native.
 */
export function LanguageSheet({ movie, onDismiss, onProceed }: Props) {
  return (
    <BottomSheet
      isPresented={!!movie}
      onDismiss={onDismiss}
      showDragIndicator={false}
      contentPadding={0}
      modifiers={sheetModifiers}>
      <RNHostView matchContents={{ vertical: true }}>
        {/* RN's own touch handling doesn't reach views hosted inside a
            SwiftUI sheet; gesture-handler's native recognizers do. */}
        <GestureHandlerRootView>
          {movie ? <Content key={movie.id} movie={movie} onClose={onDismiss} onProceed={onProceed} /> : <View />}
        </GestureHandlerRootView>
      </RNHostView>
    </BottomSheet>
  );
}

function Content({ movie, onClose, onProceed }: { movie: Movie; onClose: () => void; onProceed: Props['onProceed'] }) {
  const languages = [movie.language, ...movie.dubs];
  const [picked, setPicked] = useState(movie.language);
  const [remember, setRemember] = useState(false);
  return (
    <View style={styles.root}>
      <View style={styles.head}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title} numberOfLines={1}>
            {movie.title}
          </Text>
          <Text style={styles.sub}>Choose preferred language</Text>
        </View>
        <Pressable onPress={onClose} style={styles.close} accessibilityLabel="Close" hitSlop={8}>
          <Icon sf="xmark" ion="close" size={14} color={ds.text} weight="semibold" />
        </Pressable>
      </View>

      {languages.map((l, i) => {
        const on = l === picked;
        return (
          <View key={l} style={[styles.option, i > 0 && styles.optionLine]}>
            <Pressable onPress={() => setPicked(l)} style={styles.optionRow}>
              <View style={[styles.radio, on && styles.radioOn]}>{on && <View style={styles.radioDot} />}</View>
              <Text style={styles.lang}>{l}</Text>
              {i === 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>Original language</Text>
                </View>
              )}
            </Pressable>
            {on && (
              <View style={styles.remember}>
                <Text style={styles.rememberText}>
                  Use this as my preferred language for {movie.language} movies
                </Text>
                <Toggle on={remember} onChange={setRemember} />
              </View>
            )}
          </View>
        );
      })}

      <Pressable onPress={() => onProceed(movie, picked)} style={styles.proceed}>
        <Text style={styles.proceedText}>Proceed</Text>
      </Pressable>
    </View>
  );
}

/**
 * A plain toggle: a native UISwitch inside a view hosted in SwiftUI measures
 * itself wrong and shoves the row off the edge of the sheet.
 */
function Toggle({ on, onChange }: { on: boolean; onChange: (v: boolean) => void }) {
  const knob = useAnimatedStyle(() => ({ transform: [{ translateX: withSpring(on ? 20 : 0, { duration: 260, dampingRatio: 0.8 }) }] }));
  return (
    <Pressable
      onPress={() => onChange(!on)}
      accessibilityRole="switch"
      accessibilityState={{ checked: on }}
      hitSlop={8}
      style={[styles.toggle, on && { backgroundColor: ds.purple }]}>
      <Animated.View style={[styles.knob, knob]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { paddingHorizontal: 22, paddingTop: 24, paddingBottom: 10 },
  head: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 18 },
  title: { color: ds.text, fontFamily: font.semibold, fontSize: 20 },
  sub: { color: ds.textSecondary, fontFamily: font.regular, fontSize: 14, marginTop: 3 },
  close: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.1)',
  },
  option: { paddingVertical: 16 },
  optionLine: { borderTopWidth: StyleSheet.hairlineWidth, borderColor: 'rgba(255,255,255,0.12)' },
  optionRow: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  radio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#76757C',
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioOn: { borderColor: ds.purple, backgroundColor: ds.purple },
  radioDot: { width: 9, height: 9, borderRadius: 5, backgroundColor: ds.white },
  lang: { color: ds.text, fontFamily: font.medium, fontSize: 17 },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: 6, backgroundColor: 'rgba(255,255,255,0.1)' },
  badgeText: { color: ds.text, fontFamily: font.regular, fontSize: 12.5 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 14, paddingLeft: 36 },
  toggle: { width: 50, height: 30, borderRadius: 15, padding: 3, backgroundColor: 'rgba(255,255,255,0.18)' },
  knob: { width: 24, height: 24, borderRadius: 12, backgroundColor: ds.white },
  rememberText: { flex: 1, flexShrink: 1, color: ds.textSecondary, fontFamily: font.regular, fontSize: 15, lineHeight: 20 },
  proceed: {
    height: 54,
    borderRadius: 27,
    backgroundColor: ds.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  proceedText: { color: '#111', fontFamily: font.semibold, fontSize: 17 },
});
