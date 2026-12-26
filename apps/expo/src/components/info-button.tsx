import { router } from 'expo-router';
import { StyleSheet } from 'react-native';

import { Icon } from '@/components/icon';
import { Pressable } from '@/components/pressable';
import type { Demo } from '@/data/demos';
import { colors } from '@/theme';

const TARGET = 44;

/** The small "i" beside an animation: who made the original, and where to find it. */
export function InfoButton({ demo, size = 22 }: { demo: Demo; size?: number }) {
  return (
    <Pressable
      onPress={() => router.push({ pathname: '/info/[slug]', params: { slug: demo.slug } })}
      // The mark is small; what answers to a finger isn't.
      hitSlop={Math.ceil((TARGET - size) / 2)}
      accessibilityRole="button"
      accessibilityLabel={`About ${demo.app}, ${demo.title}`}
      style={styles.button}>
      <Icon sf="info.circle" ion="information-circle-outline" size={size} color={colors.textSecondary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
