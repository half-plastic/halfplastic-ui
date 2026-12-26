import { Image, type ImageSource } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { memo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, ZoomIn } from 'react-native-reanimated';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import { colors, SHEET, type } from './theme';

const PLAIN = { duration: 90 };

type Props = {
  id: string;
  name: string;
  /** What is under the name. Liked Songs has only the arrow. */
  note?: string;
  cover?: ImageSource;
  downloaded?: boolean;
  on: boolean;
  onToggle: (id: string) => void;
};

export const Row = memo(function Row({ id, name, note, cover, downloaded, on, onToggle }: Props) {
  return (
    <Pressable
      onPress={() => onToggle(id)}
      // A drag often starts on a row, which shouldn't light up for it.
      unstable_pressDelay={90}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: on }}
      accessibilityLabel={[name, note].filter(Boolean).join(', ')}>
      {cover ? <Image source={cover} style={styles.cover} contentFit="cover" /> : <LikedCover />}
      <View style={[styles.words, !note && styles.bare]}>
        <Text style={styles.name} numberOfLines={1}>
          {name}
        </Text>
        <View style={[styles.under, !note && styles.close]}>
          {downloaded ? <Icon sf="arrow.down.circle.fill" ion="arrow-down-circle" size={15.5} color={colors.green} weight="semibold" /> : null}
          {note ? (
            <Text style={styles.note} numberOfLines={1}>
              {note}
            </Text>
          ) : null}
        </View>
      </View>
      <Tick on={on} />
    </Pressable>
  );
});

function LikedCover() {
  return (
    <LinearGradient colors={['#4414F0', '#8F86EC', '#C6E2DC']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={[styles.cover, styles.liked]}>
      <Icon sf="heart.fill" ion="heart" size={19.5} color={colors.white} />
    </LinearGradient>
  );
}

function Tick({ on }: { on: boolean }) {
  return (
    <View style={styles.tick}>
      {on ? (
        <Animated.View key="on" entering={ZoomIn.springify().mass(1).stiffness(420).damping(24)} exiting={FadeOut.duration(PLAIN.duration)} style={styles.mark}>
          <Icon sf="checkmark.circle.fill" ion="checkmark-circle" size={26.5} color={colors.green} />
        </Animated.View>
      ) : (
        <Animated.View key="off" entering={FadeIn.duration(PLAIN.duration)} exiting={FadeOut.duration(PLAIN.duration)} style={styles.mark}>
          <Icon sf="plus.circle" ion="add-circle-outline" size={26.5} color="#B8B8B8" />
        </Animated.View>
      )}
    </View>
  );
}

export const shuffleRows = LinearTransition.duration(260);

const styles = StyleSheet.create({
  row: { height: SHEET.row, paddingHorizontal: SHEET.margin, flexDirection: 'row', alignItems: 'center' },
  pressed: { opacity: 0.6 },
  cover: { width: SHEET.cover, height: SHEET.cover, borderRadius: 4, backgroundColor: '#333' },
  liked: { alignItems: 'center', justifyContent: 'center' },
  words: { flex: 1, marginLeft: 12, marginRight: 12, paddingTop: 2, justifyContent: 'center' },
  name: { fontFamily: type.medium, fontSize: 16, lineHeight: 20, color: colors.white },
  under: { height: 17, marginTop: 5, flexDirection: 'row', alignItems: 'center', gap: 3.5 },
  // With nothing but the arrow under it, the name sits lower.
  bare: { paddingTop: 5 },
  close: { marginTop: 1.5 },
  note: { flexShrink: 1, fontFamily: type.regular, fontSize: 13, lineHeight: 17, color: colors.soft },
  tick: { width: 26.5, height: 26.5, marginRight: -2 },
  mark: { position: 'absolute' },
});
