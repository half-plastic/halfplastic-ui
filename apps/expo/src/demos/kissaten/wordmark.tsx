import { Image } from 'expo-image';
import { StyleSheet } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

/** "kissaten" over its name in dotted katakana, in the same spot on the night page and on paper. */
export function Wordmark({ color }: { color: string }) {
  const insets = useSafeAreaInsets();
  return (
    <Image
      source={require('@/assets/kissaten/wordmark.webp')}
      tintColor={color}
      contentFit="contain"
      accessibilityLabel="kissaten"
      style={[styles.mark, { top: insets.top + 27 }]}
    />
  );
}

const styles = StyleSheet.create({
  mark: { position: 'absolute', alignSelf: 'center', width: 114, height: 49 },
});
